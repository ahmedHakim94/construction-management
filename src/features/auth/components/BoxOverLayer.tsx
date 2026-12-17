import { Box, Stack, Typography } from "@mui/material";
import AssessmentOutlined from "@mui/icons-material/AssessmentOutlined";
import BadgeOutlined from "@mui/icons-material/BadgeOutlined";
import ConstructionOutlined from "@mui/icons-material/ConstructionOutlined";
import ReceiptLongOutlined from "@mui/icons-material/ReceiptLongOutlined";
import { useTranslation } from "react-i18next";

const FEATURE_ITEMS = [
  { key: "featureContractors", icon: ConstructionOutlined },
  { key: "featureDailyWork", icon: ReceiptLongOutlined },
  { key: "featureHR", icon: BadgeOutlined },
  { key: "featureReports", icon: AssessmentOutlined },
] as const;

function BoxOverLayer() {
  const { t } = useTranslation("auth");

  return (
    <>
      <Box className="login-page__branding-overlay" aria-hidden="true" />
      <Box className="login-page__branding-grid" aria-hidden="true" />

      <Stack className="login-page__branding-content">
        <Stack className="login-page__brand">
          <Box className="login-page__brand-badge">
            <img
              src="/favicon.svg?v=3"
              alt={t("loginTitle")}
              className="login-page__brand-logo"
            />
          </Box>

          <Typography className="login-page__brand-title">
            {t("loginTitle")}
          </Typography>

          <Typography className="login-page__brand-subtitle">
            {t("loginSubtitle")}
          </Typography>

          <Box className="login-page__brand-divider" />
        </Stack>

        <Box className="login-page__features">
          {FEATURE_ITEMS.map(({ key, icon: Icon }) => (
            <Box key={key} className="login-page__feature">
              <Box className="login-page__feature-icon">
                <Icon />
              </Box>
              <Typography className="login-page__feature-title">
                {t(key)}
              </Typography>
            </Box>
          ))}
        </Box>
      </Stack>
    </>
  );
}

export default BoxOverLayer;
