import { useTranslation } from "react-i18next";
import { Box, Button, Typography } from "@mui/material";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { AppSelect } from "@/components/ui";
import { AppFilters } from "@/components/ui/AppFilters";
import { AppDatePicker } from "@/components/ui/AppDatePicker";
import type { Dayjs } from "dayjs";
import type { SelectOption } from "@/components/ui/AppSelect";

export interface ReportsFiltersProps {
  projectId: string;
  dateFrom: Dayjs | null;
  dateTo: Dayjs | null;
  isInvalidDateRange?: boolean;
  onProjectIdChange: (id: string) => void;
  onDateFromChange: (date: Dayjs | null) => void;
  onDateToChange: (date: Dayjs | null) => void;
  projectOptions: readonly SelectOption[];
}

export function ReportsFilters({
  projectId,
  dateFrom,
  dateTo,
  isInvalidDateRange = false,
  onProjectIdChange,
  onDateFromChange,
  onDateToChange,
  projectOptions,
}: ReportsFiltersProps) {
  const { t } = useTranslation(["reports"]);

  const handleReset = () => {
    onProjectIdChange("");
    onDateFromChange(null);
    onDateToChange(null);
  };

  const hasFilters = Boolean(projectId || dateFrom || dateTo);
  const maxDateFrom = dateTo && dateTo.isValid() ? dateTo : undefined;
  const minDateTo = dateFrom && dateFrom.isValid() ? dateFrom : undefined;

  return (
    <Box>
      <AppFilters>
        <AppSelect
          label={t("reports:projectFilter")}
          options={projectOptions}
          value={projectId}
          onChange={(val) => onProjectIdChange(String(val))}
          placeholder={t("reports:allProjects")}
          width={260}
        />

        <AppDatePicker
          label={t("reports:dateFrom")}
          value={dateFrom}
          onChange={onDateFromChange}
          maxDate={maxDateFrom}
          clearable
          error={isInvalidDateRange}
        />

        <AppDatePicker
          label={t("reports:dateTo")}
          value={dateTo}
          onChange={onDateToChange}
          minDate={minDateTo}
          clearable
          error={isInvalidDateRange}
        />

        <Button
          variant="outlined"
          color="inherit"
          startIcon={<RestartAltIcon />}
          onClick={handleReset}
          disabled={!hasFilters}
          sx={{ alignSelf: "flex-end", minHeight: 40 }}
        >
          {t("reports:resetFilters")}
        </Button>
      </AppFilters>

      {isInvalidDateRange && (
        <Typography
          role="alert"
          variant="caption"
          color="error"
          sx={{ display: "block", mt: -1, mb: 1.5, textAlign: "start" }}
        >
          {t("reports:invalidDateRange")}
        </Typography>
      )}
    </Box>
  );
}
