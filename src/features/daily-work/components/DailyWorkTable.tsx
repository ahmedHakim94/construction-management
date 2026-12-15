import { useMemo } from "react";
import { Box, Chip } from "@mui/material";
import { useTranslation } from "react-i18next";
import { AppActions } from "@/components/ui/AppActions";
import { AppTable, type AppTableColDef } from "@/components/ui";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import type { TablePaginationProps } from "@/types";
import type { DailyWorkList } from "../types";

export type DailyWorkRow = DailyWorkList & {
  contractorName?: string;
  projectName?: string;
  equipmentLabel?: string;
  taskName?: string;
};

interface DailyWorkTableProps {
  rows: DailyWorkRow[];
  loading?: boolean;
  pagination?: TablePaginationProps;
  onEdit: (record: DailyWorkRow) => void;
  onDelete: (record: DailyWorkRow) => void;
}

export const formatWorkingDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${hours} ساعة ${remainingMinutes} دقيقة`;
};

export function DailyWorkTable({
  rows,
  loading = false,
  pagination,
  onEdit,
  onDelete,
}: DailyWorkTableProps) {
  const { t } = useTranslation();

  const { hasPermission } = usePermissions();
  const canEdit = hasPermission("dailyWork.edit");
  const canDelete = hasPermission("dailyWork.delete");
  const hasActions = canEdit || canDelete;

  const columns = useMemo<AppTableColDef[]>(
    () => [
      {
        field: "date",
        headerName: t("date"),
        flex: 0.9,
        minWidth: 105,
      },
      {
        field: "projectName",
        headerName: t("project"),
        flex: 1.2,
        minWidth: 130,
      },
      {
        field: "contractorName",
        headerName: t("contractor"),
        flex: 1.4,
        minWidth: 165,
        renderCell: ({ row }: { row: DailyWorkRow }) => (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.75,
              width: "100%",
              minWidth: 0,
            }}
          >
            <Box
              component="span"
              sx={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                minWidth: 0,
              }}
            >
              {row.contractorName}
            </Box>
            {Boolean(Number(row?.isExternal)) && (
              <Chip
                label={t("external")}
                size="small"
                variant="outlined"
                color="secondary"
                sx={{
                  flexShrink: 0,
                  height: 20,
                  fontSize: "0.7rem",
                  fontWeight: 500,
                  px: 0.25,
                  "& .MuiChip-label": { px: 0.6 },
                }}
              />
            )}
          </Box>
        ),
      },
      {
        field: `equipmentTypeName || temporaryEquipmentName`,
        headerName: t("equipment"),
        flex: 1.2,
        minWidth: 125,
        valueGetter: (_, row) =>
          row.equipmentTypeName || row.temporaryEquipmentName || "-",
      },
      {
        field: "taskName",
        headerName: t("task"),
        flex: 1,
        minWidth: 110,
      },
      {
        field: "workingHours",
        headerName: t("workingHours"),
        flex: 1,
        minWidth: 115,
        renderCell: ({ row }: { row: DailyWorkList }) =>
          formatWorkingDuration(row.workingMinutes),
      },
      {
        field: "fuelConsumption",
        headerName: t("fuelConsumption"),
        flex: 0.8,
        minWidth: 85,
      },
      {
        field: "hourRate",
        headerName: t("hourRate"),
        flex: 0.8,
        minWidth: 85,
      },
      {
        field: "cost",
        headerName: t("cost"),
        flex: 0.8,
        minWidth: 85,
      },
      {
        field: "deduction",
        headerName: t("deduction"),
        flex: 0.8,
        minWidth: 80,
      },
      {
        field: "netAmount",
        headerName: t("netAmount"),
        flex: 0.8,
        minWidth: 85,
        renderCell: ({ row }: { row: DailyWorkList }) =>
          Number((Number(row.cost ?? 0) - Number(row.deduction ?? 0)).toFixed(2)),
      },
      {
        field: "notes",
        headerName: t("notes"),
        flex: 1.2,
        minWidth: 120,
      },
      ...(hasActions
        ? [
            {
              field: "actions",
              headerName: t("actions"),
              sortable: false,
              filterable: false,
              flex: 0.75,
              minWidth: 92,
              renderCell: ({ row }: { row: DailyWorkRow }) => (
                <AppActions
                  onEdit={canEdit ? () => onEdit(row) : undefined}
                  onDelete={canDelete ? () => onDelete(row) : undefined}
                />
              ),
            },
          ]
        : []),
    ],
    [t, onEdit, onDelete, canEdit, canDelete, hasActions],
  );

  return (
    <AppTable
      rows={rows}
      columns={columns}
      loading={loading}
      pagination={pagination}
      showPagination={!!pagination}
    />
  );
}
