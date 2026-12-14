import { Chip } from "@mui/material";
import { useTranslation } from "react-i18next";

import { AppTable, type AppTableColDef } from "@/components/ui";
import type { TablePaginationProps } from "@/types";
import type { Contractor } from "../types";
import { useMemo } from "react";
import { AppActions } from "@/components/ui/AppActions";
import { usePermissions } from "@/features/auth/hooks/usePermissions";

interface ContractorsTableProps {
  rows: Contractor[];
  loading?: boolean;
  pagination?: TablePaginationProps;
  onEdit: (contractor: Contractor) => void;
  onDelete: (contractor: Contractor) => void;
  onChangeStatus?: (contractor: Contractor) => void;
  isSuperAdmin?: boolean;
}

export function ContractorsTable({
  rows,
  loading = false,
  pagination,
  onEdit,
  onDelete,
  onChangeStatus,
  isSuperAdmin = false,
}: ContractorsTableProps) {
  const { t } = useTranslation();

  const { hasPermission } = usePermissions();
  const canEdit = hasPermission("contractors.edit");
  const canDelete = hasPermission("contractors.delete");
  const hasActions = canEdit || canDelete;

  const columns = useMemo<AppTableColDef[]>(
    () => [
      // {
      //   field: "id",
      //   headerName: t("#"),
      //   flex: 1,
      //   minWidth: 120,
      // },
      {
        field: "name",
        headerName: t("name"),
        flex: 1.2,
        minWidth: 180,
      },
      {
        field: "phone",
        headerName: t("phone"),
        flex: 1,
        minWidth: 140,
      },
      {
        field: "status",
        headerName: t("status"),
        flex: 0.8,
        minWidth: 120,
        renderCell: ({ row }: { row: Contractor }) => (
          <Chip
            label={t(String(row.status).toLowerCase())}
            color={row.status === "ACTIVE" ? "success" : "default"}
            size="small"
          />
        ),
      },
      {
        field: "createdAt",
        headerName: t("createdDate"),
        flex: 1,
        minWidth: 140,
      },
      ...(hasActions
        ? [
            {
              field: "actions",
              headerName: t("actions"),
              sortable: false,
              filterable: false,
              flex: 0.8,
              minWidth: 110,
              renderCell: ({ row }: { row: Contractor }) => (
                <AppActions
                  onEdit={canEdit ? () => onEdit(row) : undefined}
                  // onDelete={canDelete ? () => onDelete(row) : undefined}
                  onUnlink={canDelete ? () => onDelete(row) : undefined}
                  unlinkTooltip={t("unlinkContractor")}

                  onActivate={
                    isSuperAdmin && row.status === "INACTIVE" && onChangeStatus
                      ? () => onChangeStatus(row)
                      : undefined
                  }
                  onDeactivate={
                    isSuperAdmin && row.status === "ACTIVE" && onChangeStatus
                      ? () => onChangeStatus(row)
                      : undefined
                  }
                  activateTooltip={t("activateContractor")}
                  deactivateTooltip={t("deactivateContractor")}
                />
              ),
            },
          ]
        : []),
    ],
    [t, onEdit, onDelete, canEdit, canDelete, hasActions, isSuperAdmin, onChangeStatus],
  );

  return (
    <AppTable
      rows={rows}
      columns={columns}
      loading={loading}
      pagination={pagination}
    />
  );
}
