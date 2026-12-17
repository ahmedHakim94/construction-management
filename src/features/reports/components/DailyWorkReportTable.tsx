import { useMemo } from "react";
import { Box, Chip } from "@mui/material";
import { useTranslation } from "react-i18next";
import { AppCustomTable, type AppTableColDef } from "@/components/ui";
import type { DailyWorkReport } from "../types";
import { formatReportMoney } from "../utils/reportFormat";

export interface DailyWorkReportTableProps {
  rows: DailyWorkReport[];
  isLoading: boolean;
}

export function DailyWorkReportTable({
  rows,
  isLoading,
}: DailyWorkReportTableProps) {
  const { t } = useTranslation(["reports", "dailyWork"]);

  const columns = useMemo<AppTableColDef[]>(
    () => [
      {
        field: "date",
        headerName: t("dailyWork:date"),
        flex: 0.9,
        minWidth: 88,
        renderCell: ({ value }: { value?: string }) => (
          <Box component="span" sx={{ whiteSpace: "nowrap" }}>
            {value ?? ""}
          </Box>
        ),
      },
      {
        field: "projectName",
        headerName: t("dailyWork:project"),
        flex: 1.1,
        minWidth: 100,
      },
      {
        field: "contractorName",
        headerName: t("dailyWork:contractor"),
        flex: 1.2,
        minWidth: 118,
        renderCell: ({ row }: { row: DailyWorkReport }) => (
          <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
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
        field: "equipmentName",
        headerName: t("dailyWork:equipment"),
        flex: 1,
        minWidth: 92,
      },
      {
        field: "taskName",
        headerName: t("dailyWork:task"),
        flex: 0.9,
        minWidth: 78,
      },
      {
        field: "workingHours",
        headerName: t("dailyWork:workingHours"),
        flex: 0.65,
        minWidth: 56,
        type: "number",
        headerAlign: "right",
        align: "right",
        renderCell: ({ value }: { value?: number }) =>
          value?.toLocaleString() ?? "0",
      },
      {
        field: "hourRate",
        headerName: t("dailyWork:hourRate"),
        flex: 0.7,
        minWidth: 62,
        type: "number",
        headerAlign: "right",
        align: "right",
        renderCell: ({ value }: { value?: number }) => formatReportMoney(value),
      },
      {
        field: "fuelConsumption",
        headerName: t("dailyWork:fuelConsumption"),
        flex: 0.75,
        minWidth: 66,
        type: "number",
        headerAlign: "right",
        align: "right",
        renderCell: ({ value }: { value?: number }) => formatReportMoney(value),
      },
      {
        field: "cost",
        headerName: t("dailyWork:cost"),
        flex: 0.8,
        minWidth: 70,
        type: "number",
        headerAlign: "right",
        align: "right",
        renderCell: ({ value }: { value?: number }) => formatReportMoney(value),
      },
      {
        field: "deduction",
        headerName: t("dailyWork:deduction"),
        flex: 0.75,
        minWidth: 64,
        type: "number",
        headerAlign: "right",
        align: "right",
        renderCell: ({ value }: { value?: number }) => formatReportMoney(value),
      },
      {
        field: "netAmount",
        headerName: t("dailyWork:netAmount"),
        flex: 0.8,
        minWidth: 70,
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
      noRowsLabel={t("reports:noDailyWorkRecords")}
    />
  );
}
