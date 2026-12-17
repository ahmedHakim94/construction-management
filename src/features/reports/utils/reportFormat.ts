import type { ContractorReport } from "../types";

export const formatReportMoney = (value: number | string | null | undefined) =>
  Number(value ?? 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const getContractorDeductions = (row: ContractorReport): number =>
  row.totalDeductions ??
  Math.round(
    (Number(row.totalCost ?? 0) -
      Number(row.totalPaid ?? 0) -
      Number(row.remaining ?? 0)) *
      100,
  ) / 100;

export const getContractorNetAmount = (row: ContractorReport): number =>
  row.netAmount ??
  Math.round((Number(row.totalCost ?? 0) - getContractorDeductions(row)) * 100) /
    100;
