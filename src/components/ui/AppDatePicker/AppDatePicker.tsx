import "dayjs/locale/ar-sa";
import type { SxProps, Theme } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import type { PickersLocaleText } from "@mui/x-date-pickers/locales";
import type { DateView } from "@mui/x-date-pickers/models";
import type { Dayjs } from "dayjs";
import { useTranslation } from "react-i18next";

const AR_PICKERS_LOCALE_TEXT: Partial<PickersLocaleText> = {
  previousMonth: "الشهر السابق",
  nextMonth: "الشهر التالي",
  openPreviousView: "فتح العرض السابق",
  openNextView: "فتح العرض التالي",
  cancelButtonLabel: "إلغاء",
  clearButtonLabel: "مسح",
  okButtonLabel: "موافق",
  todayButtonLabel: "اليوم",
  datePickerToolbarTitle: "اختر التاريخ",
  openDatePickerDialogue: (formattedDate) =>
    formattedDate
      ? `اختر التاريخ، التاريخ المحدد هو ${formattedDate}`
      : "اختر التاريخ",
  fieldYearPlaceholder: () => "سنة",
  fieldMonthPlaceholder: () => "شهر",
  fieldDayPlaceholder: () => "يوم",
  calendarWeekNumberHeaderLabel: "رقم الأسبوع",
  calendarWeekNumberAriaLabelText: (weekNumber) => `الأسبوع ${weekNumber}`,
};

interface AppDatePickerProps {
  label?: string;
  value: Dayjs | null;
  onChange: (value: Dayjs | null) => void;
  disabled?: boolean;
  format?: string;
  error?: boolean;
  helperText?: string;
  fullWidth?: boolean;
  clearable?: boolean;
  minDate?: Dayjs;
  maxDate?: Dayjs;
  views?: readonly DateView[];
  openTo?: DateView;
  required?: boolean;
  sx?: SxProps<Theme>;
}

export function AppDatePicker({
  label,
  value,
  onChange,
  disabled,
  format = "DD/MM/YYYY",
  error,
  helperText,
  fullWidth = false,
  clearable = false,
  minDate,
  maxDate,
  views,
  openTo,
  required = false,
  sx,
}: AppDatePickerProps) {
  const { i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  return (
    <LocalizationProvider
      dateAdapter={AdapterDayjs}
      adapterLocale={isArabic ? "ar-sa" : "en"}
      localeText={isArabic ? AR_PICKERS_LOCALE_TEXT : undefined}
    >
      <DatePicker
        label={label}
        value={value}
        onChange={onChange}
        disabled={disabled}
        format={format}
        minDate={minDate}
        maxDate={maxDate}
        views={views}
        openTo={openTo}
        slotProps={{
          field: {
            clearable,
          },
          textField: {
            size: "small",
            required,
            error,
            helperText,
            fullWidth: fullWidth ?? true,
            sx,
          },
        }}
      />
    </LocalizationProvider>
  );
}