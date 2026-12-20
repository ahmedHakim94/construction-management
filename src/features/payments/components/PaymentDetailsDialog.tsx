import {
  Box,
  Chip,
  CircularProgress,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { AppButton, AppDialog } from "@/components/ui";
import { useGetPaymentDetailsQuery } from "../services/payment.api";
import type { PaymentSummary } from "../types";
import { PaymentSummarySection } from "./PaymentSummarySection";
import { PaymentDailyWorksSection } from "./PaymentDailyWorksSection";
import { PaymentHistorySection } from "./PaymentHistorySection";

interface PaymentDetailsDialogProps {
  open: boolean;
  payment: PaymentSummary | null;
  onClose: () => void;
  onRecordPayment: (payment: PaymentSummary) => void;
}

const statusColorMap = {
  PAID: { label: "statusPaid", color: "success" },
  PARTIALLY_PAID: { label: "statusPartiallyPaid", color: "warning" },
  UNPAID: { label: "statusUnpaid", color: "error" },
} as const;

export function PaymentDetailsDialog({
  open,
  payment,
  onClose,
  onRecordPayment,
}: PaymentDetailsDialogProps) {
  const { t } = useTranslation(["payments", "common"]);
  const { currentData, isLoading, isFetching, isError } =
    useGetPaymentDetailsQuery(
      {
        contractorId: payment?.contractorId ?? 0,
        projectId: payment?.projectId ?? 0,
        year: payment?.year ?? 0,
        month: payment?.month ?? 0,
      },
      { skip: !open || !payment },
    );

  if (!payment) return null;

  const isDetailsLoading = isLoading || isFetching || (!currentData && !isError);
  const summary = isDetailsLoading ? payment : (currentData?.summary ?? payment);
  const statusMeta = statusColorMap[summary.status] ?? statusColorMap.UNPAID;
  const statusLabel = t(`payments:${statusMeta.label}`);

  return (
    <AppDialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography component="span" variant="h6" sx={{ fontWeight: 600 }}>
            {t("payments:paymentDetails")}
          </Typography>
          <Chip
            size="small"
            label={statusLabel}
            color={statusMeta.color}
            sx={{ fontWeight: 600 }}
          />
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        {isDetailsLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress />
          </Box>
        ) : isError ? (
          <Typography color="error" sx={{ py: 3 }}>
            {t("payments:errorLoadingData")}
          </Typography>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <PaymentSummarySection summary={summary} />
            <Divider />
            <PaymentDailyWorksSection
              records={currentData?.dailyWorks ?? []}
              projectName={summary.projectName}
            />
            <Divider />
            <PaymentHistorySection
              summary={summary}
              statusLabel={statusLabel}
              dailyWorks={currentData?.dailyWorks ?? []}
              transactions={currentData?.transactions ?? []}
              loading={isFetching}
              onRecordPayment={onRecordPayment}
            />
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <AppButton onClick={onClose}>{t("payments:close")}</AppButton>
      </DialogActions>
    </AppDialog>
  );
}
