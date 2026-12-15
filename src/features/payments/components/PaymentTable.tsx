import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AppTable, type AppTableColDef } from "@/components/ui";
import type { PaymentSummary } from "../types";
import type { TablePaginationProps } from "@/types";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import PaymentIcon from "@mui/icons-material/Payment";
import { Box, IconButton, Tooltip } from "@mui/material";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import { formatAmount } from "../utils";

interface PaymentTableProps {
  rows: PaymentSummary[];
  loading?: boolean;
  onEdit: (task: PaymentSummary) => void;
  onView: (payment: PaymentSummary) => void;
  pagination?: TablePaginationProps;
}

export function PaymentTable({
  rows,
  loading = false,
  pagination,
  onEdit,
  onView,
}: PaymentTableProps) {
  const { t } = useTranslation();

  const { hasPermission } = usePermissions();
  const canView = hasPermission("payments.view");
  const canRecordPayment = hasPermission("payments.create");
  const hasActions = canView || canRecordPayment;

  const columns = useMemo<AppTableColDef[]>(
    () => [
      {
        field: "projectName",
        headerName: t("project"),
        flex: 1.2,
        minWidth: 115,
      },
      {
        field: "contractorName",
        headerName: t("contractor"),
        flex: 1.2,
        minWidth: 115,
      },
      {
        field: "period",
        headerName: t("period"),
        flex: 0.75,
        minWidth: 72,
        valueGetter: (_value, row) =>
          `${String(row.month).padStart(2, "0")}/${row.year}`,
      },
      {
        field: "grossAmount",
        headerName: t("grossAmount"),
        flex: 0.85,
        minWidth: 82,
        valueFormatter: (value) => formatAmount(value ?? 0),
      },
      {
        field: "totalDeductions",
        headerName: t("totalDeductions"),
        flex: 0.85,
        minWidth: 82,
        valueFormatter: (value) => formatAmount(value ?? 0),
      },
      {
        field: "netAmount",
        headerName: t("netAmount"),
        flex: 0.85,
        minWidth: 82,
        valueFormatter: (value) => formatAmount(value ?? 0),
      },
      {
        field: "paidAmount",
        headerName: t("paidAmount"),
        flex: 0.85,
        minWidth: 82,
        valueFormatter: (value) => formatAmount(value ?? 0),
      },
      {
        field: "remainingAmount",
        headerName: t("remainingAmount"),
        flex: 0.85,
        minWidth: 80,
        valueFormatter: (value) => formatAmount(value ?? 0),
      },
      {
        field: "status",
        headerName: t("status"),
        flex: 0.9,
        minWidth: 92,
        valueGetter: (_value, row) => {
          switch (row.status) {
            case "PAID":
              return t("paid");

            case "PARTIALLY_PAID":
              return t("partiallyPaid");

            default:
              return t("unpaid");
          }
        },
      },
      ...(hasActions
        ? [
            {
              field: "actions",
              headerName: t("actions"),
              sortable: false,
              filterable: false,
              flex: 0.7,
              minWidth: 84,
              renderCell: ({ row }: { row: PaymentSummary }) => {
                const isPayable =
                  canRecordPayment &&
                  row.status !== "PAID" &&
                  Number(row.remainingAmount) > 0;

                return (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    {canView && (
                      <Tooltip title={t("viewDetails")}>
                        <IconButton
                          size="small"
                          color="primary"
                          aria-label={t("viewDetails")}
                          onClick={() => onView(row)}
                        >
                          <VisibilityOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}

                    {isPayable && (
                      <Tooltip title={t("recordPayment")}>
                        <IconButton
                          size="small"
                          color="success"
                          aria-label={t("recordPayment")}
                          onClick={() => onEdit(row)}
                        >
                          <PaymentIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>
                );
              },
            },
          ]
        : []),
    ],
    [t, onView, onEdit, canView, canRecordPayment, hasActions],
  );

  return (
    <AppTable
      rows={rows}
      columns={columns}
      loading={loading}
      pagination={pagination}
      getRowId={(row) =>
        `${row.contractorId}-${row.projectId}-${row.year}-${row.month}`
      }
      getRowClassName={({ row }) => {
        if (row.status === "PAID") return "row-paid";
        if (row.status === "PARTIALLY_PAID") {
          return "row-partially-paid";
        }

        return "row-unpaid";
      }}
      sx={{
        "& .MuiDataGrid-columnHeader .MuiDataGrid-columnHeaderTitle": {
          whiteSpace: "normal",
          lineHeight: 1.25,
          overflow: "visible",
          textOverflow: "clip",
          marginInlineStart: 0,
        },
        "& .MuiDataGrid-columnHeader .MuiDataGrid-columnHeaderTitleContainer": {
          padding: 0,
        },
        "& .row-paid": {
          bgcolor: "success.light",
        },
        "& .row-paid:hover": {
          bgcolor: "success.light",
          filter: "brightness(0.97)",
        },
        "& .row-partially-paid": {
          bgcolor: "warning.light",
        },
        "& .row-partially-paid:hover": {
          bgcolor: "warning.light",
          filter: "brightness(0.97)",
        },
        "& .row-unpaid": {
          bgcolor: "error.light",
        },
        "& .row-unpaid:hover": {
          bgcolor: "error.light",
          filter: "brightness(0.97)",
        },
      }}
    />
  );
}
