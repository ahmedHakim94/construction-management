import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  CircularProgress,
  InputAdornment,
  Stack,
  Typography,
} from "@mui/material";
import AdminPanelSettingsOutlined from "@mui/icons-material/AdminPanelSettingsOutlined";
import LockOutlined from "@mui/icons-material/LockOutlined";
import MailOutlineRounded from "@mui/icons-material/MailOutlineRounded";
import ManageAccountsOutlined from "@mui/icons-material/ManageAccountsOutlined";
import PersonOutlineOutlined from "@mui/icons-material/PersonOutlineOutlined";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AppInput, AppPasswordInput } from "@/components/ui";
import { useAppDispatch } from "@/app/store/hooks";
import { baseApi } from "@/core/api/baseApi";
import { setCredentials } from "@/features/auth/store/authSlice";
import { loginSchema } from "../schemas/login.schema";
import type { LoginFormData } from "../schemas/login.schema";
import { useLoginMutation } from "../services/authApi";
import { ROUTE_PATHS } from "@/app/router";

const DEMO_ACCOUNTS =
  import.meta.env.VITE_ENABLE_DEMO_ACCOUNTS === "true"
    ? ([
        {
          id: "super_admin",
          labelKey: "demoProjectsManager",
          email: "superAdmin@gmail.com",
          password: "superAdmin123",
          icon: AdminPanelSettingsOutlined,
        },
        {
          id: "admin",
          labelKey: "demoProjectManager",
          email: "admin@gmail.com",
          password: "admin123",
          icon: ManageAccountsOutlined,
        },
        {
          id: "user",
          labelKey: "demoUser",
          email: "user@gmail.com",
          password: "user123",
          icon: PersonOutlineOutlined,
        },
      ] as const)
    : [];

const INPUT_ICON_SX = {
  color: "text.secondary",
  fontSize: 20,
} as const;

const EMAIL_INPUT_SLOT_PROPS = {
  inputLabel: { shrink: true },
  input: {
    startAdornment: (
      <InputAdornment position="start">
        <MailOutlineRounded sx={INPUT_ICON_SX} />
      </InputAdornment>
    ),
  },
};

const PASSWORD_INPUT_SLOT_PROPS = {
  inputLabel: { shrink: true },
  input: {
    startAdornment: (
      <InputAdornment position="start">
        <LockOutlined sx={INPUT_ICON_SX} />
      </InputAdornment>
    ),
  },
};

export function LoginForm() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation("auth");

  const { control, handleSubmit, setValue } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const [login, { isLoading }] = useLoginMutation();

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await login(data).unwrap();

      dispatch(baseApi.util.resetApiState());
      dispatch(
        setCredentials({
          user: response.user,
          token: response.token,
        }),
      );

      const defaultRoute =
        response.user.role === "super_admin" || response.user.role === "admin"
          ? ROUTE_PATHS.dashboard
          : ROUTE_PATHS.equipment;

      navigate(defaultRoute, { replace: true });
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleDemoLogin = (account: (typeof DEMO_ACCOUNTS)[number]) => {
    if (isLoading) return;
    setValue("email", account.email, { shouldValidate: true });
    setValue("password", account.password, { shouldValidate: true });
    void onSubmit({
      email: account.email,
      password: account.password,
    });
  };

  return (
    <Box className="login-form">
      {/* Compact Brand Header for Mobile / Tablet */}
      <Stack className="login-form__mobile-brand">
        <Box className="login-form__mobile-logo-wrap">
          <img
            src="/favicon.svg?v=3"
            alt={t("loginTitle")}
            className="login-form__mobile-logo"
          />
        </Box>
        <Typography className="login-form__mobile-title">
          {t("loginTitle")}
        </Typography>
      </Stack>

      {/* Header */}
      <Stack className="login-form__header">
        <Typography className="login-form__title">
          {t("loginFormTitle")}
        </Typography>

        <Typography className="login-form__subtitle">
          {t("loginFormSubtitle")}
        </Typography>
      </Stack>

      {/* Form */}
      <Box
        component="form"
        className="login-form__body"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <Stack spacing={2}>
          <Controller
            name="email"
            control={control}
            render={({ field, fieldState }) => (
              <AppInput
                {...field}
                size="small"
                type="email"
                autoComplete="email"
                label={t("email")}
                placeholder={t("emailPlaceholder")}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                slotProps={EMAIL_INPUT_SLOT_PROPS}
              />
            )}
          />

          <Controller
            name="password"
            control={control}
            render={({ field, fieldState }) => (
              <AppPasswordInput
                {...field}
                size="small"
                autoComplete="current-password"
                label={t("password")}
                placeholder={t("passwordPlaceholder")}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                slotProps={PASSWORD_INPUT_SLOT_PROPS}
              />
            )}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={isLoading}
            className="login-form__submit"
          >
            {isLoading ? (
              <Box className="login-form__submit-loading">
                <CircularProgress size={18} color="inherit" />
                <span>{t("loggingIn")}</span>
              </Box>
            ) : (
              t("signIn")
            )}
          </Button>

          <Typography className="login-form__hint">
            {t("forgotPasswordHint")}
          </Typography>
        </Stack>
      </Box>

      {DEMO_ACCOUNTS.length > 0 && (
        <Box className="login-form__demo">
          <Box className="login-form__demo-header">
            <Typography className="login-form__demo-title">
              {t("demoAccountsTitle")}
            </Typography>
            <span className="login-form__demo-badge">{t("demoBadge")}</span>
          </Box>

          <Box className="login-form__demo-grid">
            {DEMO_ACCOUNTS.map((account) => {
              const RoleIcon = account.icon;
              return (
                <Button
                  key={account.id}
                  type="button"
                  variant="outlined"
                  disabled={isLoading}
                  className="login-form__demo-button"
                  onClick={() => handleDemoLogin(account)}
                >
                  <RoleIcon className="login-form__demo-icon" />
                  <span>{t(account.labelKey)}</span>
                </Button>
              );
            })}
          </Box>
        </Box>
      )}
    </Box>
  );
}
