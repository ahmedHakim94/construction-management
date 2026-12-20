import { useRef, useState } from "react";
import PaymentIcon from "@mui/icons-material/Payment";
import {
  Box,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { AppButton } from "@/components/ui";
import { notify } from "@/shared/utils/notify";
import { ExportButtonMenu } from "@/features/reports/components/ExportButtonMenu";
import type { PaymentDetails, PaymentSummary } from "../types";
import { formatAmount } from "../utils";
import { usePermissions } from "@/features/auth/hooks/usePermissions";

interface Props {
  summary: PaymentSummary;
  statusLabel: string;
  dailyWorks: PaymentDetails["dailyWorks"];
  transactions: PaymentDetails["transactions"];
  loading?: boolean;
  onRecordPayment: (payment: PaymentSummary) => void;
}

export function PaymentHistorySection({
  summary,
  statusLabel,
  dailyWorks,
  transactions,
  loading,
  onRecordPayment,
}: Props) {
  const { t, i18n } = useTranslation([
    "payments",
    "reports",
    "dailyWork",
    "common",
  ]);
  const isRtl = i18n.language === "ar" || i18n.dir() === "rtl";

  const { hasPermission } = usePermissions();
  const canRecordPayment =
    hasPermission("payments.create") || hasPermission("payments.edit");

  const [isExporting, setIsExporting] = useState(false);
  const isExportingRef = useRef(false);
  const hasExportableData = dailyWorks.length > 0 || transactions.length > 0;

  const handleExportExcel = async () => {
    if (!hasExportableData || isExportingRef.current) return;
    isExportingRef.current = true;
    setIsExporting(true);
    try {
      const { exportPaymentStatementExcel } = await import(
        "../utils/exportPaymentStatement"
      );
      await exportPaymentStatementExcel({
        summary,
        dailyWorks,
        transactions,
        statusLabel,
        isRtl,
        t,
      });
    } catch (error) {
      console.error(error);
      notify.error(t("common:somethingWentWrong", t("payments:somethingWentWrong")));
    } finally {
      isExportingRef.current = false;
      setIsExporting(false);
    }
  };

  const handleExportPdf = async () => {
    if (!hasExportableData || isExportingRef.current) return;
    isExportingRef.current = true;
    setIsExporting(true);
    try {
      const { exportPaymentStatementPdf } = await import(
        "../utils/exportPaymentStatement"
      );
      await exportPaymentStatementPdf({
        summary,
        dailyWorks,
        transactions,
        statusLabel,
        isRtl,
        t,
      });
    } catch (error) {
      console.error(error);
      notify.error(t("common:somethingWentWrong", t("payments:somethingWentWrong")));
    } finally {
      isExportingRef.current = false;
      setIsExporting(false);
    }
  };

  return (
    <Box>
      {canRecordPayment && summary.status !== "PAID" && (
        <AppButton
          variant="contained"
          startIcon={<PaymentIcon />}
          onClick={() => onRecordPayment(summary)}
          disabled={loading}
          sx={{ mt: 1, mb: 2 }}
        >
          {t("payments:recordPayment")}
        </AppButton>
      )}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 1.5,
          mt: summary.status === "PAID" ? 0 : 1,
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            fontSize: "1rem",
          }}
        >
          {t("payments:paymentHistory")}
        </Typography>
        <ExportButtonMenu
          disabled={loading || !hasExportableData || isExporting}
          onExportExcel={handleExportExcel}
          onExportPdf={handleExportPdf}
        />
      </Box>
      <TableContainer>
        <Table size="small" sx={{ minWidth: 500 }}>
          <TableHead sx={{ bgcolor: "background.default" }}>
            <TableRow>
              {[
                "date",
                "paymentAmount",
                "paymentMethod",
                "transferReferenceNumber",
                "notes",
              ].map((key) => (
                <TableCell key={key} sx={{ fontWeight: 600 }}>
                  {t(`payments:${key}`)}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {transactions.map((transaction) => (
              <TableRow key={transaction.id}>
                <TableCell>{transaction.paymentDate}</TableCell>
                <TableCell>{formatAmount(transaction.amount)}</TableCell>
                <TableCell>
                  {t(
                    transaction.paymentMethod === "CASH"
                      ? "payments:cash"
                      : "payments:transfer",
                  )}
                </TableCell>
                <TableCell>{transaction.referenceNumber ?? "-"}</TableCell>
                <TableCell>{transaction.notes || "-"}</TableCell>
              </TableRow>
            ))}
            {transactions.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  {t("payments:noPaymentsRecorded")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
