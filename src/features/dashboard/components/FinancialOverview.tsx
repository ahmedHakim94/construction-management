import { Box, Typography, Skeleton } from "@mui/material";
import { useTranslation } from "react-i18next";
import { AppCard } from "@/components/ui";
import AccountBalanceWalletOutlined from "@mui/icons-material/AccountBalanceWalletOutlined";
import LocalOfferOutlined from "@mui/icons-material/LocalOfferOutlined";
import ReceiptLongOutlined from "@mui/icons-material/ReceiptLongOutlined";
import PaidOutlined from "@mui/icons-material/PaidOutlined";
import TrendingDownOutlined from "@mui/icons-material/TrendingDownOutlined";

interface FinancialOverviewProps {
  totalCost: number;
  totalDeductions?: number;
  totalDues?: number;
  totalPaid: number;
  remainingAmount: number;
  isLoading: boolean;
}

export function FinancialOverview({
  totalCost,
  totalDeductions = 0,
  totalDues,
  totalPaid,
  remainingAmount,
  isLoading,
}: FinancialOverviewProps) {
  const { t } = useTranslation("dashboard");

  const resolvedDues =
    totalDues ?? Math.round((totalCost - totalDeductions) * 100) / 100;

  const formatNumber = (num: number) =>
    Number(num ?? 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const financialItems = [
    {
      label: t("totalCost"),
      value: totalCost,
      color: "primary.main",
      bg: "action.hover",
      Icon: AccountBalanceWalletOutlined,
    },
    {
      label: t("totalDeductions"),
      value: totalDeductions,
      color: "error.main",
      bg: "error.light",
      Icon: LocalOfferOutlined,
    },
    {
      label: t("totalDues"),
      value: resolvedDues,
      color: "info.main",
      bg: "info.light",
      Icon: ReceiptLongOutlined,
    },
    {
      label: t("totalPaid"),
      value: totalPaid,
      color: "success.main",
      bg: "success.light",
      Icon: PaidOutlined,
    },
    {
      label: t("remainingAmount"),
      value: remainingAmount,
      color: "warning.main",
      bg: "warning.light",
      Icon: TrendingDownOutlined,
    },
  ];

  return (
    <AppCard sx={{ p: { xs: 2.5, md: 3 } }}>
      <Typography
        variant="h6"
        sx={{ fontWeight: 700, mb: 3, textAlign: "start" }}
      >
        {t("financialOverview")}
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            md: "repeat(3, 1fr)",
            lg: "repeat(5, 1fr)",
          },
          gap: 2,
        }}
      >
        {financialItems.map((item, index) => {
          const Icon = item.Icon;
          return (
            <Box
              key={index}
              sx={{
                minWidth: 0,
                display: "flex",
                alignItems: "center",
                gap: 1.5,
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
                      fontVariantNumeric: "tabular-nums",
                      color: "text.primary",
                      lineHeight: 1.3,
                    }}
                  >
                    {formatNumber(item.value)}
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
