import { Box, Typography, Skeleton } from "@mui/material";
import { useTranslation } from "react-i18next";
import { AppCard } from "@/components/ui";
import AccountBalanceWalletOutlined from "@mui/icons-material/AccountBalanceWalletOutlined";
import AssignmentOutlined from "@mui/icons-material/AssignmentOutlined";
import AccessTimeOutlined from "@mui/icons-material/AccessTimeOutlined";
import PaidOutlined from "@mui/icons-material/PaidOutlined";
import AccountBalanceOutlined from "@mui/icons-material/AccountBalanceOutlined";
import LocalOffer from "@mui/icons-material/LocalOffer";
import ReceiptLongOutlined from "@mui/icons-material/ReceiptLongOutlined";
import type { ReportSummary } from "../types";
import { formatReportMoney } from "../utils/reportFormat";

export interface ReportsSummaryProps {
  summary: ReportSummary;
  isLoading: boolean;
}

export function ReportsSummary({ summary, isLoading }: ReportsSummaryProps) {
  const { t } = useTranslation(["reports"]);

  const summaryItems = [
    {
      label: t("reports:totalWorkRecords"),
      displayValue: summary.totalWorkRecords.toLocaleString(),
      color: "primary.main",
      bg: "action.hover",
      Icon: AssignmentOutlined,
    },
    {
      label: t("reports:totalWorkingHours"),
      displayValue: summary.totalWorkingHours.toLocaleString(),
      color: "secondary.main",
      bg: "secondary.light",
      Icon: AccessTimeOutlined,
    },
    {
      label: t("reports:totalWorkCost"),
      displayValue: formatReportMoney(summary.totalWorkCost),
      color: "primary.light",
      bg: "action.hover",
      Icon: AccountBalanceWalletOutlined,
    },
    {
      label: t("reports:totalDeductions"),
      displayValue: formatReportMoney(summary.totalDeductions),
      color: "error.main",
      bg: "error.light",
      Icon: LocalOffer,
    },
    {
      label: t("reports:netWorkAmount"),
      displayValue: formatReportMoney(summary.netWorkAmount),
      color: "info.main",
      bg: "info.light",
      Icon: ReceiptLongOutlined,
    },
    {
      label: t("reports:totalPaidAmount"),
      displayValue: formatReportMoney(summary.totalPaidAmount),
      color: "success.main",
      bg: "success.light",
      Icon: PaidOutlined,
    },
    {
      label: t("reports:remainingBalance"),
      displayValue: formatReportMoney(summary.remainingBalance),
      color: "warning.main",
      bg: "warning.light",
      Icon: AccountBalanceOutlined,
    },
  ];

  return (
    <AppCard sx={{ p: { xs: 2.5, md: 3 } }}>
      <Typography
        variant="h6"
        sx={{ fontWeight: 700, mb: 3, textAlign: "start" }}
      >
        {t("reports:reportsSummary")}
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            md: "repeat(3, 1fr)",
            lg: "repeat(4, 1fr)",
          },
          gap: 2,
        }}
      >
        {summaryItems.map((item, index) => {
          const Icon = item.Icon;
          return (
            <Box
              key={index}
              sx={{
                display: "flex",
                gap: 1.5,
                minWidth: 0,
                alignItems: "center",
                p: 2,
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  width: 44,
                  height: 44,
                  borderRadius: 2,
                  bgcolor: item.bg,
                  color: item.color,
                }}
              >
                <Icon sx={{ fontSize: 22 }} />
              </Box>

              <Box sx={{ textAlign: "start", minWidth: 0 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontWeight: 500, display: "block" }}
                >
                  {item.label}
                </Typography>
                {isLoading ? (
                  <Skeleton width={90} height={28} />
                ) : (
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      color: "text.primary",
                      fontVariantNumeric: "tabular-nums",
                      lineHeight: 1.3,
                    }}
                  >
                    {item.displayValue}
                  </Typography>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>
    </AppCard>
  );
}
