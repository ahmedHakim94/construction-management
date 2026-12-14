import { useEffect, useState } from "react";
import { Box } from "@mui/material";
import Construction from "@mui/icons-material/Construction";
import { useTranslation } from "react-i18next";
import { PageContainer } from "@/components/layout/PageContainer";
import { AppButton, AppCard, AppPageHeader } from "@/components/ui";
import { AppSearchInput } from "@/components/ui/AppSearchInput";
import { AppConfirmDialog } from "@/components/ui/AppConfirmDialog";
import { useDialog } from "@/hooks/useDialog";
import { EquipmentTable } from "../components/EquipmentTable";
import { EquipmentDialog } from "../components/EquipmentDialog";
import type {
  Equipment,
  EquipmentFormValues,
  EquipmentUpdateValues,
} from "../types";
import {
  useCreateEquipmentMutation,
  useDeleteEquipmentMutation,
  useGetEquipmentQuery,
  useUpdateEquipmentMutation,
} from "../services/equipment.api";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import { useAppSelector } from "@/app/store/hooks";

const LIMIT = 10;

export function EquipmentPage() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";
  const { hasPermission } = usePermissions();
  const role = useAppSelector((state) => state.auth.user?.role);
  const isSuperAdmin = role === "super_admin";
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedEquipment, setSelectedEquipment] = useState<
    Equipment | undefined
  >();
  const [unlinkTarget, setUnlinkTarget] = useState<Equipment | undefined>();
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [deleteLoading, setDeleteLoading] = useState(false);

  const dialog = useDialog();
  const deleteDialog = useDialog();

  useEffect(() => {
    const trimmed = search.trim();
    if (trimmed === debouncedSearch) return;

    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed);
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search, debouncedSearch]);

  const { data, isLoading, isFetching } = useGetEquipmentQuery({
    page,
    limit: LIMIT,
    search: debouncedSearch || undefined,
  });
  const [addEquipment] = useCreateEquipmentMutation();
  const [editEquipment] = useUpdateEquipmentMutation();
  const [deleteEquipment] = useDeleteEquipmentMutation();

  const equipment = data?.data ?? [];
  const paginationMeta = data?.pagination;

  const handleSearchChange = (value: string) => {
    setSearch(value);
  };

  const handleOpenCreate = () => {
    setMode("create");
    setSelectedEquipment(undefined);
    dialog.openDialog();
  };

  const handleOpenEdit = (equipmentItem: Equipment) => {
    setMode("edit");
    setSelectedEquipment(equipmentItem);
    dialog.openDialog();
  };

  const handleCloseDialog = () => {
    dialog.closeDialog();
    setSelectedEquipment(undefined);
  };

  const handleSubmit = async (
    values: EquipmentFormValues | EquipmentUpdateValues,
  ) => {
    if (mode === "edit" && selectedEquipment) {
      await editEquipment({
        id: selectedEquipment.id,
        data: values as EquipmentUpdateValues,
      }).unwrap();
    } else {
      await addEquipment(values as EquipmentFormValues).unwrap();
    }

    handleCloseDialog();
  };

  const handleDelete = async () => {
    if (!unlinkTarget || (isSuperAdmin && !unlinkTarget.projectId)) {
      deleteDialog.closeDialog();
      return;
    }

    setDeleteLoading(true);

    try {
      await deleteEquipment({
        id: unlinkTarget.id,
        ...(unlinkTarget.projectId
          ? { project_id: unlinkTarget.projectId }
          : {}),
      }).unwrap();

      if (equipment.length === 1 && page > 1) {
        setPage((prev) => Math.max(prev - 1, 1));
      }
    } catch {
      // Error handled globally
    } finally {
      deleteDialog.closeDialog();
      setDeleteLoading(false);
    }
  };

  return (
    <PageContainer>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
        <AppPageHeader
          title={t("equipment")}
          description={t("equipmentDescription")}
          actions={
            <>
              <AppSearchInput
                value={search}
                onChange={handleSearchChange}
                placeholder={t("searchEquipment")}
              />
              {hasPermission("equipment.create") && (
                <AppButton
                  variant="contained"
                  startIcon={<Construction />}
                  onClick={handleOpenCreate}
                >
                  {t("addEquipment")}
                </AppButton>
              )}
            </>
          }
        />

        <AppCard sx={{ p: { xs: 2, md: 2.5 } }}>
          <EquipmentTable
            rows={equipment}
            loading={isLoading || isFetching}
            pagination={
              paginationMeta
                ? {
                    page,
                    limit: LIMIT,
                    total: paginationMeta.total,
                    totalPages: paginationMeta.totalPages,
                    onPageChange: setPage,
                  }
                : undefined
            }
            onEdit={handleOpenEdit}
            onDelete={(item) => {
              setUnlinkTarget(item);
              deleteDialog.openDialog();
            }}
          />
        </AppCard>
      </Box>

      <EquipmentDialog
        open={dialog.open}
        mode={mode}
        equipment={selectedEquipment}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
      />

      <AppConfirmDialog
        open={deleteDialog.open}
        title={t("unlinkEquipment")}
        message={
          <>
            {t("confirmUnlinkEquipment")}
            {unlinkTarget ? (
              <strong>{` ${unlinkTarget.model || `#${unlinkTarget.id}`}`}</strong>
            ) : null}
            {isArabic ? "؟" : "?"}
          </>
        }
        confirmText={t("unlink")}
        onClose={deleteDialog.closeDialog}
        onConfirm={handleDelete}
        loading={deleteLoading}
      />
    </PageContainer>
  );
}
