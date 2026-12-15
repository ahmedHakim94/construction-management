import { useState } from "react";
import { Box } from "@mui/material";
import AddBusiness from "@mui/icons-material/AddBusiness";
import { useTranslation } from "react-i18next";
import { PageContainer } from "@/components/layout/PageContainer";
import { AppButton, AppCard, AppPageHeader } from "@/components/ui";
import { AppConfirmDialog } from "@/components/ui/AppConfirmDialog";
import { useDialog } from "@/hooks/useDialog";
import { ProjectTable } from "../components/ProjectTable";
import { ProjectDialog } from "../components/ProjectDialog";
import type { Project, ProjectFormValues } from "../types";
import {
  useCreateProjectMutation,
  useDeleteProjectMutation,
  useGetProjectsQuery,
  useUpdateProjectMutation,
} from "../services/projects.api";
import { usePermissions } from "@/features/auth/hooks/usePermissions";

const LIMIT = 3;

export function ProjectPage() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";
  const [page, setPage] = useState(1);
  const [selectedProject, setSelectedProject] = useState<Project | undefined>();
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [deleteLoading, setDeleteLoading] = useState(false);

  const dialog = useDialog();
  const deleteDialog = useDialog();

  const { data, isLoading, isFetching } = useGetProjectsQuery({
    page,
    limit: LIMIT,
  });
  const [addProject] = useCreateProjectMutation();
  const [updateProject] = useUpdateProjectMutation();
  const [deleteProject] = useDeleteProjectMutation();

  const projects = data?.data ?? [];
  const paginationMeta = data?.pagination;

  const handleOpenCreate = () => {
    setMode("create");
    setSelectedProject(undefined);
    dialog.openDialog();
  };

  const handleOpenEdit = (project: Project) => {
    setMode("edit");
    setSelectedProject(project);
    dialog.openDialog();
  };

  const handleCloseDialog = () => {
    dialog.closeDialog();
    setSelectedProject(undefined);
  };

  const handleSubmit = async (values: ProjectFormValues) => {
    try {
      if (mode === "edit" && selectedProject) {
        await updateProject({ id: selectedProject.id, data: values }).unwrap();
      } else {
        await addProject(values).unwrap();
      }

      handleCloseDialog();
    } catch {
      // error handled globally
    }
  };

  const handleDelete = async () => {
    if (!selectedProject) {
      deleteDialog.closeDialog();
      return;
    }

    setDeleteLoading(true);

    try {
      await deleteProject(selectedProject.id).unwrap();
      if (projects.length === 1 && page > 1) {
        setPage((prev) => Math.max(prev - 1, 1));
      }
    } catch {
      // error handled globally
    } finally {
      deleteDialog.closeDialog();
      setDeleteLoading(false);
    }
  };

  const { hasPermission } = usePermissions();

  return (
    <PageContainer>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
        <AppPageHeader
          title={t("projects")}
          description={t("projectsDescription")}
          actions={
            <>
              {hasPermission("projects.create") && (
                <AppButton
                  variant="contained"
                  startIcon={<AddBusiness />}
                  onClick={handleOpenCreate}
                >
                  {t("addProject")}
                </AppButton>
              )}
            </>
          }
        />

        <AppCard sx={{ p: { xs: 2, md: 2.5 } }}>
          <ProjectTable
            rows={projects}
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
            onDelete={(project) => {
              setSelectedProject(project);
              deleteDialog.openDialog();
            }}
          />
        </AppCard>
      </Box>

      <ProjectDialog
        open={dialog.open}
        mode={mode}
        project={selectedProject}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
      />

      <AppConfirmDialog
        open={deleteDialog.open}
        title={t("deleteProject")}
        message={
          <>
            {t("deleteProject")}
            {selectedProject?.name ? (
              <strong>{` ${selectedProject.name}`}</strong>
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
