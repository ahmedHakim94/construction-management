import { useState } from "react";
import type { Dayjs } from "dayjs";
import type { ReportSummary } from "../types";
import { useGetReportsQuery } from "../services/reportsApi";
import { useGetAllProjectsQuery } from "@/features/settings/projects/services/projects.api";

const emptySummary: ReportSummary = {
  totalWorkRecords: 0,
  totalWorkingHours: 0,
  totalWorkCost: 0,
  totalDeductions: 0,
  netWorkAmount: 0,
  totalPaidAmount: 0,
  remainingBalance: 0,
};

export function useReports() {
  const [projectId, setProjectId] = useState("");
  const [dateFrom, setDateFrom] = useState<Dayjs | null>(null);
  const [dateTo, setDateTo] = useState<Dayjs | null>(null);

  const validDateFrom = dateFrom && dateFrom.isValid() ? dateFrom : null;
  const validDateTo = dateTo && dateTo.isValid() ? dateTo : null;
  const isInvalidDateRange = Boolean(
    validDateFrom && validDateTo && validDateFrom.isAfter(validDateTo, "day"),
  );

  const { data, isLoading, isFetching } = useGetReportsQuery(
    {
      projectId,
      dateFrom: validDateFrom?.format("YYYY-MM-DD"),
      dateTo: validDateTo?.format("YYYY-MM-DD"),
    },
    {
      skip: isInvalidDateRange,
    },
  );

  // Independent projects list (not affected by report filters)
  const { data: projectsResponse } = useGetAllProjectsQuery();

  const reportData = isInvalidDateRange ? undefined : data?.data;

  return {
    reports: reportData?.reports ?? [],
    summary: reportData?.summary ?? emptySummary,
    projects: projectsResponse ?? [],
    dailyWorkReports: reportData?.dailyWorkReports ?? [],
    contractorReports: (reportData?.contractorReports ?? []).filter(
      (contractor) =>
        contractor.totalWorkingHours > 0 ||
        contractor.totalCost > 0 ||
        contractor.totalPaid > 0,
    ),
    isLoading: !isInvalidDateRange && (isLoading || isFetching),
    isInvalidDateRange,
    filters: { projectId, dateFrom, dateTo },
    setFilters: { setProjectId, setDateFrom, setDateTo },
  };
}
