import { useCallback, useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { PaymentSchemaValues } from "../schemas/payment.schema";

const DEFAULT_FILTERS: PaymentSchemaValues = {
  search: "",
  projectId: "",
  year: "",
  month: "",
};

const SEARCH_DEBOUNCE_MS = 350;

export function usePaymentFilters(onFiltersChange?: () => void) {
  const { control, reset } = useForm<PaymentSchemaValues>({
    defaultValues: DEFAULT_FILTERS,
  });

  const [search, projectId, year, month] = useWatch({
    control,
    name: ["search", "projectId", "year", "month"],
  });

  const [debouncedSearch, setDebouncedSearch] = useState("");
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevImmediateRef = useRef({
    projectId: projectId ?? "",
    year: year ?? "",
    month: month ?? "",
  });

  useEffect(() => {
    const trimmed = (search ?? "").trim();

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    if (trimmed === debouncedSearch) return;

    debounceTimerRef.current = setTimeout(() => {
      setDebouncedSearch(trimmed);
      onFiltersChange?.();
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, [search, debouncedSearch, onFiltersChange]);

  useEffect(() => {
    const nextProjectId = projectId ?? "";
    const nextYear = year ?? "";
    const nextMonth = month ?? "";
    const prev = prevImmediateRef.current;

    if (
      prev.projectId !== nextProjectId ||
      prev.year !== nextYear ||
      prev.month !== nextMonth
    ) {
      prevImmediateRef.current = {
        projectId: nextProjectId,
        year: nextYear,
        month: nextMonth,
      };
      onFiltersChange?.();
    }
  }, [projectId, year, month, onFiltersChange]);

  const filters = {
    search: debouncedSearch,
    projectId: projectId ?? "",
    year: year ?? "",
    month: month ?? "",
  };

  const resetFilters = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    reset(DEFAULT_FILTERS);
    setDebouncedSearch("");
    prevImmediateRef.current = {
      projectId: "",
      year: "",
      month: "",
    };
    onFiltersChange?.();
  }, [reset, onFiltersChange]);

  return {
    control,
    filters,
    resetFilters,
  };
}
