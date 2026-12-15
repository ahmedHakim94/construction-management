import { useEffect, useState } from "react";
import { Box } from "@mui/material";
import Today from "@mui/icons-material/Today";
import { useTranslation } from "react-i18next";
import type { Dayjs } from "dayjs";
import { PageContainer } from "@/components/layout/PageContainer";
import { AppButton, AppCard, AppPageHeader } from "@/components/ui";
import { AppSearchInput } from "@/components/ui/AppSearchInput";
import { AppFilters } from "@/components/ui/AppFilters";
import { AppDatePicker } from "@/components/ui/AppDatePicker";
import { AppConfirmDialog } from "@/components/ui/AppConfirmDialog";
import { useDialog } from "@/hooks/useDialog";

import {
  DailyWorkTable,
  type DailyWorkRow,
} from "../components/DailyWorkTable";
import { DailyWorkDialog } from "../components/DailyWorkDialog";
import {
  useCreateDailyWorkMutation,
  useDeleteDailyWorkMutation,
  useGetDailyWorkQuery,
  useUpdateDailyWorkMutation,
} from "../services/dailyWork.api";

import type { CreateDailyWorkPayload } from "../types";
import { usePermissions } from "@/features/auth/hooks/usePermissions";

export function DailyWorkPage() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";
  const { hasPermission } = usePermissions();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [queryDate, setQueryDate] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);

  const [mode, setMode] = useState<"create" | "edit">("create");
  const [selectedRecord, setSelectedRecord] = useState<DailyWorkRow>();
  const [deleteTarget, setDeleteTarget] = useState<DailyWorkRow>();

  const dialog = useDialog();
  const deleteDialog = useDialog();

  const limit = 10;

  useEffect(() => {
    const trimmed = search.trim();
    if (trimmed === debouncedSearch) return;

    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed);
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search, debouncedSearch]);

  useEffect(() => {
    if (selectedDate === null) {
      if (queryDate !== undefined) {
        setQueryDate(undefined);
        setPage(1);
      }
      return;
    }

    if (!selectedDate.isValid()) return;
    const year = selectedDate.year();
    if (year < 1900 || year > 2100) return;

    const formatted = selectedDate.format("YYYY-MM-DD");
    if (formatted === queryDate) return;

    const timer = setTimeout(() => {
      setQueryDate(formatted);
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [selectedDate, queryDate]);

  const {
    data: dailyWorkData,
    isLoading,
    isFetching,
  } = useGetDailyWorkQuery({
    page,
    limit,
    search: debouncedSearch,
    date: queryDate,
  });

  const [addWorkDaily] = useCreateDailyWorkMutation();
  const [updateWorkDaily] = useUpdateDailyWorkMutation();
  const [deleteWorkDaily, { isLoading: isDeleting }] =
    useDeleteDailyWorkMutation();

  const total = dailyWorkData?.pagination?.total ?? 0;

  const handleOpenCreate = () => {
    setMode("create");
    setSelectedRecord(undefined);
    dialog.openDialog();
  };

  const handleOpenEdit = (record: DailyWorkRow) => {
    setMode("edit");
    setSelectedRecord(record);
    dialog.openDialog();
  };

  const handleOpenDelete = (record: DailyWorkRow) => {
    setDeleteTarget(record);
    deleteDialog.openDialog();
  };

  const handleCloseDialog = () => {
    dialog.closeDialog();
    setSelectedRecord(undefined);
  };

  const handleCloseDelete = () => {
    deleteDialog.closeDialog();
  };

  const handleSubmit = async (
    values: CreateDailyWorkPayload,
  ): Promise<void> => {
    if (mode === "create") {
      await addWorkDaily(values).unwrap();
      handleCloseDialog();
    } else {
      if (!selectedRecord) return;
      await updateWorkDaily({
        id: selectedRecord.id,
        payload: values,
      }).unwrap();
      handleCloseDialog();
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteWorkDaily(deleteTarget.id).unwrap();
      if ((dailyWorkData?.data?.length ?? 0) === 1 && page > 1) {
        setPage((prev) => Math.max(prev - 1, 1));
      }
    } catch {
      // Error notification handled globally by baseApi
    } finally {
      handleCloseDelete();
    }
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
  };

  const handleDateChange = (value: Dayjs | null) => {
    setSelectedDate(value);
  };

  return (
    <PageContainer>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
        <AppPageHeader
          title={t("dailyWork")}
          description={t("dailyWorkDescription")}
          actions={
            hasPermission("dailyWork.create") ? (
              <AppButton
                variant="contained"
                startIcon={<Today />}
                onClick={handleOpenCreate}
              >
                {t("addDailyWork")}
              </AppButton>
            ) : null
          }
        />

        <AppFilters>
          <AppSearchInput
            value={search}
            onChange={handleSearchChange}
            placeholder={t("searchDailyWork")}
          />

          <AppDatePicker
            value={selectedDate}
            onChange={handleDateChange}
            label={t("date")}
            clearable
          />
        </AppFilters>

        <AppCard sx={{ p: { xs: 2, md: 2.5 } }}>
          <DailyWorkTable
            rows={dailyWorkData?.data ?? []}
            loading={isLoading || isFetching}
            pagination={{
              page,
              limit,
              total,
              totalPages: dailyWorkData?.pagination?.totalPages ?? 0,
              onPageChange: setPage,
            }}
            onEdit={handleOpenEdit}
            onDelete={handleOpenDelete}
          />
        </AppCard>
      </Box>

      <DailyWorkDialog
        open={dialog.open}
        mode={mode}
        dailyWork={selectedRecord as any}
        projects={[]}
        contractors={[]}
        equipment={[]}
        tasks={[]}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
      />

      <AppConfirmDialog
        open={deleteDialog.open}
        title={t("deleteDailyWork")}
        message={
          <>
            {t("confirmDeleteDailyWork")}
            {deleteTarget ? (
              <strong>
                {` ${[deleteTarget.contractorName, deleteTarget.date ?? deleteTarget.startDatetime?.slice(0, 10)].filter(Boolean).join(" - ")}`}
              </strong>
            ) : null}
            {isArabic ? "؟" : "?"}
          </>
        }
        confirmText={t("delete")}
        loading={isDeleting}
        onClose={handleCloseDelete}
        onConfirm={handleDelete}
      />
    </PageContainer>
  );
}
