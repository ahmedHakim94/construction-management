import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AppTable, type AppTableColDef } from "@/components/ui";
import type { Equipment } from "../types";
import { AppActions } from "@/components/ui/AppActions";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
interface EquipmentTableProps {
  rows: Equipment[];
  onEdit: (equipment: Equipment) => void;
  onDelete: (equipment: Equipment) => void;
  loading?: boolean;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    onPageChange: (page: number) => void;
  };
}

export function EquipmentTable({
  rows,
  onEdit,
  onDelete,
  loading,
  pagination,
}: EquipmentTableProps) {
  const { t } = useTranslation();

  const { hasPermission } = usePermissions();
  const canEdit = hasPermission("equipment.edit");
  const canDelete = hasPermission("equipment.delete");
  const hasActions = canEdit || canDelete;

  const columns = useMemo<AppTableColDef[]>(
    () => [
      // {
      //   field: "id",
      //   headerName: t("equipmentNumber"),
      //   flex: 1,
      //   minWidth: 140,
      // },
      {
        field: "contractorName",
        headerName: t("contractorName"),
        flex: 1.2,
        minWidth: 130,
      },
      {
        field: "equipmentTypeName",
        headerName: t("equipmentType"),
        flex: 1.1,
        minWidth: 115,
      },
      {
        field: "model",
        headerName: t("model"),
        flex: 0.9,
        minWidth: 95,
      },
      {
        field: "hourlyPrice",
        headerName: t("hourRate"),
        flex: 0.75,
        minWidth: 85,
      },

      {
        field: "plateNumber",
        headerName: t("plateNumber"),
        flex: 0.85,
        minWidth: 95,
      },

      {
        field: "createdAt",
        headerName: t("createdDate"),
        flex: 0.9,
        minWidth: 100,
      },
      {
        field: "notes",
        headerName: t("notes"),
        flex: 1.1,
        minWidth: 110,
      },
      ...(hasActions
        ? [
            {
              field: "actions",
              headerName: t("actions"),
              sortable: false,
              filterable: false,
              flex: 0.75,
              minWidth: 96,
              renderCell: ({ row }: { row: Equipment }) => {
                const isLinked = Boolean(row.projectId);
                return (
                  <AppActions
                    onEdit={canEdit ? () => onEdit(row) : undefined}
                    onUnlink={canDelete ? () => onDelete(row) : undefined}
                    unlinkDisabled={!isLinked}
                    unlinkTooltip={
                      isLinked ? undefined : t("equipmentNotLinked")
                    }
                  />
                );
              },
            },
          ]
        : []),
    ],
    [t, onEdit, onDelete, canEdit, canDelete, hasActions],
  );

  const rowsWithId = useMemo(
    () => rows.map((row) => ({ ...row, id: row.id })),
    [rows],
  );

  return (
    <AppTable
      rows={rowsWithId}
      columns={columns}
      loading={loading}
      pagination={pagination}
    />
  );
}
