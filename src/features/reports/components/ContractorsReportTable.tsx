import { useMemo } from "react";
import { Box, Chip } from "@mui/material";
import { useTranslation } from "react-i18next";
import { AppCustomTable, type AppTableColDef } from "@/components/ui";
import type { ContractorReport } from "../types";
import {
  formatReportMoney,
  getContractorDeductions,
  getContractorNetAmount,
} from "../utils/reportFormat";

export interface ContractorsReportTableProps {
  rows: ContractorReport[];
  isLoading: boolean;
}

export function ContractorsReportTable({
  rows,
  isLoading,
}: ContractorsReportTableProps) {
  const { t } = useTranslation(["reports", "dashboard", "dailyWork"]);

  const columns = useMemo<AppTableColDef[]>(
    () => [
      {
        field: "contractorName",
        headerName: t("dailyWork:contractor"),
        flex: 1.5,
        minWidth: 145,
        renderCell: ({ row }: { row: ContractorReport }) => (
          <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}>
            <span>{row.contractorName}</span>
            {Boolean(row.isExternal) && (
              <Chip
                label={t("dailyWork:external")}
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
        field: "totalWorkingHours",
        headerName: t("reports:totalWorkingHours"),
        flex: 1,
        minWidth: 95,
        type: "number",
        headerAlign: "right",
        align: "right",
        renderCell: ({ value }: { value?: number }) =>
          t("dashboard:workingHoursFormat", { hours: value ?? 0 }),
      },
      {
        field: "totalCost",
        headerName: t("reports:totalWorkCost"),
        flex: 1.1,
        minWidth: 105,
        type: "number",
        headerAlign: "right",
        align: "right",
        renderCell: ({ value }: { value?: number }) => formatReportMoney(value),
      },
      {
        field: "totalDeductions",
        headerName: t("reports:totalDeductions"),
        flex: 1,
        minWidth: 100,
        type: "number",
        headerAlign: "right",
        align: "right",
        renderCell: ({ row }: { row: ContractorReport }) =>
          formatReportMoney(getContractorDeductions(row)),
      },
      {
        field: "netAmount",
        headerName: t("reports:netWorkAmount"),
        flex: 1.1,
        minWidth: 105,
        type: "number",
        headerAlign: "right",
        align: "right",
        renderCell: ({ row }: { row: ContractorReport }) =>
          formatReportMoney(getContractorNetAmount(row)),
      },
      {
        field: "totalPaid",
        headerName: t("reports:totalPaid"),
        flex: 1,
        minWidth: 100,
        type: "number",
        headerAlign: "right",
        align: "right",
        renderCell: ({ value }: { value?: number }) => formatReportMoney(value),
      },
      {
        field: "remaining",
        headerName: t("reports:remaining"),
        flex: 1,
        minWidth: 95,
        type: "number",
        headerAlign: "right",
        align: "right",
        renderCell: ({ value }: { value?: number }) => formatReportMoney(value),
      },
    ],
    [t],
  );

  return (
    <AppCustomTable
      rows={rows}
      columns={columns}
      loading={isLoading}
      compact
      noRowsLabel={t("reports:noContractorsReport")}
    />
  );
}
