import { Box } from "@mui/material";
import { useTranslation } from "react-i18next";
import { LoginForm } from "../components/LoginForm";
import BoxOverLayer from "../components/BoxOverLayer";
import "../styles/login.scss";

export function LoginPage() {
  const { i18n } = useTranslation("auth");
  const isArabic = i18n.language === "ar";

  return (
    <Box
      className={`login-page ${isArabic ? "login-page--rtl" : "login-page--ltr"}`}
    >
      <Box className="login-page__shell">
        <Box className="login-page__content">
          <LoginForm />
        </Box>

        <Box className="login-page__branding">
          <BoxOverLayer />
        </Box>
      </Box>
    </Box>
  );
}
