import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AppCustomTable, type AppTableColDef } from "@/components/ui";
import type { ProjectReportSummary } from "../types";
import { formatReportMoney } from "../utils/reportFormat";

export interface ReportsTableProps {
  rows: ProjectReportSummary[];
  isLoading: boolean;
}

export function ReportsTable({ rows, isLoading }: ReportsTableProps) {
  const { t } = useTranslation(["reports", "dashboard", "dailyWork"]);

  const columns = useMemo<AppTableColDef[]>(
    () => [
      {
        field: "projectName",
        headerName: t("dailyWork:project"),
        flex: 1.5,
        minWidth: 130,
      },
      {
        field: "totalWorkingHours",
        headerName: t("dailyWork:workingHours"),
        flex: 1,
        minWidth: 95,
        type: "number",
        headerAlign: "right",
        align: "right",
        renderCell: ({ value }: { value?: number }) =>
          t("dashboard:workingHoursFormat", { hours: value ?? 0 }),
      },
      {
        field: "totalWorkCost",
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
        renderCell: ({ value }: { value?: number }) => formatReportMoney(value),
      },
      {
        field: "netWorkAmount",
        headerName: t("reports:netWorkAmount"),
        flex: 1.1,
        minWidth: 105,
        type: "number",
        headerAlign: "right",
        align: "right",
        renderCell: ({ value }: { value?: number }) => formatReportMoney(value),
      },
      {
        field: "totalPaidAmount",
        headerName: t("reports:totalPaidAmount"),
        flex: 1.1,
        minWidth: 105,
        type: "number",
        headerAlign: "right",
        align: "right",
        renderCell: ({ value }: { value?: number }) => formatReportMoney(value),
      },
      {
        field: "remainingBalance",
        headerName: t("reports:remainingBalance"),
        flex: 1,
        minWidth: 100,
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
      noRowsLabel={t("reports:noReportsFound")}
    />
  );
}
