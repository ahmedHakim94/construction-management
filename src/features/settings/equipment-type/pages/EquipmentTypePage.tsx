import { useState } from "react";
import { Box } from "@mui/material";
import Category from "@mui/icons-material/Category";
import { useTranslation } from "react-i18next";
import { PageContainer } from "@/components/layout/PageContainer";
import { AppButton, AppCard, AppPageHeader } from "@/components/ui";
import { AppConfirmDialog } from "@/components/ui/AppConfirmDialog";
import { useDialog } from "@/hooks/useDialog";
import { EquipmentTypeTable } from "../components/EquipmentTypeTable";
import { EquipmentTypeDialog } from "../components/EquipmentTypeDialog";
import type { EquipmentType, EquipmentTypeFormValues } from "../types";
import {
  useCreateEquipmentTypeMutation,
  useDeleteEquipmentTypeMutation,
  useGetEquipmentTypesQuery,
  useUpdateEquipmentTypeMutation,
} from "../services/equipmentType.api";
import { usePermissions } from "@/features/auth/hooks/usePermissions";

const LIMIT = 10;

export function EquipmentTypePage() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";
  const { hasPermission } = usePermissions();
  const [page, setPage] = useState(1);
  const [selectedEquipmentType, setSelectedEquipmentType] = useState<
    EquipmentType | undefined
  >();
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [deleteLoading, setDeleteLoading] = useState(false);

  const dialog = useDialog();
  const deleteDialog = useDialog();

  const { data, isLoading, isFetching } = useGetEquipmentTypesQuery({
    page,
    limit: LIMIT,
  });
  const [addEquipmentType] = useCreateEquipmentTypeMutation();
  const [updateEquipmentType] = useUpdateEquipmentTypeMutation();
  const [deleteEquipmentType] = useDeleteEquipmentTypeMutation();

  const equipmentTypes = data?.data ?? [];
  const paginationMeta = data?.pagination;

  const handleOpenCreate = () => {
    setMode("create");
    setSelectedEquipmentType(undefined);
    dialog.openDialog();
  };

  const handleOpenEdit = (equipmentType: EquipmentType) => {
    setMode("edit");
    setSelectedEquipmentType(equipmentType);
    dialog.openDialog();
  };

  const handleCloseDialog = () => {
    dialog.closeDialog();
    setSelectedEquipmentType(undefined);
  };

  const handleSubmit = async (values: EquipmentTypeFormValues) => {
    try {
      if (mode === "edit" && selectedEquipmentType) {
        await updateEquipmentType({
          id: selectedEquipmentType.id,
          data: values,
        }).unwrap();
      } else {
        await addEquipmentType(values).unwrap();
      }

      handleCloseDialog();
    } catch {
      // error handled globally
    }
  };

  const handleDelete = async () => {
    if (!selectedEquipmentType) {
      deleteDialog.closeDialog();
      return;
    }

    setDeleteLoading(true);
    try {
      await deleteEquipmentType(selectedEquipmentType.id).unwrap();
      if (equipmentTypes.length === 1 && page > 1) {
        setPage((prev) => Math.max(prev - 1, 1));
      }
    } catch {
      // error handled globally
    } finally {
      deleteDialog.closeDialog();
      setDeleteLoading(false);
    }
  };

  return (
    <PageContainer>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
        <AppPageHeader
          title={t("equipmentTypes")}
          description={t("equipmentTypesDescription")}
          actions={
            <>
              {hasPermission("equipmentTypes.create") && (
                <AppButton
                  variant="contained"
                  startIcon={<Category />}
                  onClick={handleOpenCreate}
                >
                  {t("addEquipmentType")}
                </AppButton>
              )}
            </>
          }
        />

        <AppCard sx={{ p: { xs: 2, md: 2.5 } }}>
          <EquipmentTypeTable
            rows={equipmentTypes}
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
            onDelete={(equipmentType) => {
              setSelectedEquipmentType(equipmentType);
              deleteDialog.openDialog();
            }}
          />
        </AppCard>
      </Box>

      <EquipmentTypeDialog
        open={dialog.open}
        mode={mode}
        equipmentType={selectedEquipmentType}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
      />

      <AppConfirmDialog
        open={deleteDialog.open}
        title={t("deleteEquipmentType")}
        message={
          <>
            {t("deleteEquipmentType")}
            {selectedEquipmentType?.name ? (
              <strong>{` ${selectedEquipmentType.name}`}</strong>
            ) : null}
            {isArabic ? "؟" : "?"}
          </>
        }
        confirmText={t("delete")}
        onClose={deleteDialog.closeDialog}
        onConfirm={handleDelete}
        loading={deleteLoading}
      />
    </PageContainer>
  );
}
