import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Box, Button } from "@mui/material";
import PersonAddAlt1Outlined from "@mui/icons-material/PersonAddAlt1Outlined";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { useTranslation } from "react-i18next";
import { PageContainer } from "@/components/layout/PageContainer";
import {
  AppButton,
  AppCard,
  AppPageHeader,
  AppSelect,
} from "@/components/ui";
import type { SelectOption } from "@/components/ui/AppSelect";
import { AppConfirmDialog } from "@/components/ui/AppConfirmDialog";
import { AppSearchInput } from "@/components/ui/AppSearchInput";
import { useAppSelector } from "@/app/store/hooks";
import { useDialog } from "@/hooks/useDialog";
import { useGetAllProjectsQuery } from "@/features/settings/projects/services/projects.api";
import { EmployeeDialog } from "../components/EmployeeDialog";
import { EmployeesTable } from "../components/EmployeesTable";
import {
  useCreateEmployeeMutation,
  useDeleteEmployeeMutation,
  useGetEmployeesQuery,
  useUpdateEmployeeMutation,
} from "../services/employees.api";
import type {
  Employee,
  EmployeeDialogMode,
  EmployeeFormValues,
  EmployeeMutationPayload,
  EmployeeStatus,
} from "../types";

const PAGE_LIMIT = 10;
const SEARCH_DEBOUNCE_MS = 300;
const EMPTY_EMPLOYEES: Employee[] = [];

const getApiErrorMessage = (error: unknown): string | undefined => {
  if (!error || typeof error !== "object") return undefined;
  const err = error as { status?: number; data?: { message?: unknown } };
  if (err.status === 409 && typeof err.data?.message === "string") {
    return err.data.message;
  }
  return undefined;
};

export function EmployeesPage() {
  const { t } = useTranslation(["hr", "common"]);
  const userRole = useAppSelector((state) => state.auth.user?.role);

  const isSuperAdmin = userRole === "super_admin";
  const isAdmin = userRole === "admin";
  const canView = isSuperAdmin || isAdmin;

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedProjectFilter, setSelectedProjectFilter] = useState<
    number | ""
  >("");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<
    EmployeeStatus | ""
  >("");
  const [dialogMode, setDialogMode] = useState<EmployeeDialogMode>("view");
  const [selectedEmployee, setSelectedEmployee] = useState<
    Employee | undefined
  >();
  const [serverPhoneError, setServerPhoneError] = useState("");

  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const formDialog = useDialog();
  const deleteDialog = useDialog();
  const { setOpen: setFormDialogOpen } = formDialog;
  const { setOpen: setDeleteDialogOpen } = deleteDialog;

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value);

    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }

    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(value.trim());
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
  }, []);

  const handleProjectFilterChange = useCallback((value: string | number) => {
    setSelectedProjectFilter(value === "" ? "" : Number(value));
    setPage(1);
  }, []);

  const handleStatusFilterChange = useCallback((value: string | number) => {
    setSelectedStatusFilter(value === "" ? "" : (value as EmployeeStatus));
    setPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    setSearchInput("");
    setDebouncedSearch("");
    setSelectedProjectFilter("");
    setSelectedStatusFilter("");
    setPage(1);
  }, []);

  const hasFilters = Boolean(
    searchInput.trim() || selectedProjectFilter !== "" || selectedStatusFilter !== "",
  );

  const { data: rawProjects, isFetching: projectsLoading } =
    useGetAllProjectsQuery(undefined, {
      skip: !isSuperAdmin,
    });

  const projectFilterOptions = useMemo<SelectOption[]>(
    () => [
      { value: "", label: t("hr:allProjects") },
      ...(rawProjects ?? []).map((project) => ({
        value: Number(project.id),
        label: project.name,
      })),
    ],
    [rawProjects, t],
  );

  const statusFilterOptions = useMemo<SelectOption[]>(
    () => [
      { value: "", label: t("hr:allStatuses") },
      { value: "ACTIVE", label: t("common:active") },
      { value: "INACTIVE", label: t("common:inactive") },
    ],
    [t],
  );

  const { data, isLoading, isFetching } = useGetEmployeesQuery(
    {
      page,
      limit: PAGE_LIMIT,
      search: debouncedSearch || undefined,
      project_id:
        isSuperAdmin && selectedProjectFilter !== ""
          ? Number(selectedProjectFilter)
          : undefined,
      status: selectedStatusFilter || undefined,
    },
    {
      skip: !canView,
    },
  );

  const [createEmployee, { isLoading: isCreating }] =
    useCreateEmployeeMutation();
  const [updateEmployee, { isLoading: isUpdating }] =
    useUpdateEmployeeMutation();
  const [deleteEmployee, { isLoading: isDeleting }] =
    useDeleteEmployeeMutation();

  const employees = data?.data ?? EMPTY_EMPLOYEES;
  const paginationMeta = data?.pagination;

  const pagination = useMemo(
    () =>
      paginationMeta
        ? {
            page: paginationMeta.page,
            limit: paginationMeta.limit,
            total: paginationMeta.total,
            totalPages: paginationMeta.totalPages,
            onPageChange: setPage,
          }
        : undefined,
    [paginationMeta],
  );

  const handleOpenCreate = useCallback(() => {
    if (!isSuperAdmin) return;
    setServerPhoneError("");
    setDialogMode("create");
    setSelectedEmployee(undefined);
    setFormDialogOpen(true);
  }, [isSuperAdmin, setFormDialogOpen]);

  const handleOpenView = useCallback(
    (employee: Employee) => {
      if (!canView) return;
      setServerPhoneError("");
      setDialogMode("view");
      setSelectedEmployee(employee);
      setFormDialogOpen(true);
    },
    [canView, setFormDialogOpen],
  );

  const handleOpenEdit = useCallback(
    (employee: Employee) => {
      if (!isSuperAdmin) return;
      setServerPhoneError("");
      setDialogMode("edit");
      setSelectedEmployee(employee);
      setFormDialogOpen(true);
    },
    [isSuperAdmin, setFormDialogOpen],
  );

  const handleOpenDelete = useCallback(
    (employee: Employee) => {
      if (!isSuperAdmin) return;
      setSelectedEmployee(employee);
      setDeleteDialogOpen(true);
    },
    [isSuperAdmin, setDeleteDialogOpen],
  );

  const handleCloseFormDialog = useCallback(() => {
    setFormDialogOpen(false);
    setServerPhoneError("");
  }, [setFormDialogOpen]);

  const handleCloseDeleteDialog = useCallback(() => {
    setDeleteDialogOpen(false);
  }, [setDeleteDialogOpen]);

  const clearServerPhoneError = useCallback(() => {
    setServerPhoneError("");
  }, []);

  const handleSubmit = useCallback(
    async (values: EmployeeFormValues) => {
      if (!isSuperAdmin) return;

      setServerPhoneError("");

      const payload: EmployeeMutationPayload = {
        name: values.name,
        phone: values.phone,
        address: values.address || null,
        salary: values.basicSalary,
        status: values.status,
        job_title: values.jobTitle || null,
        hire_date: values.hireDate || null,
        project_ids: Array.from(new Set(values.projectIds)),
      };

      try {
        if (dialogMode === "edit" && selectedEmployee) {
          await updateEmployee({
            id: selectedEmployee.id,
            data: payload,
          }).unwrap();
        } else if (dialogMode === "create") {
          await createEmployee(payload).unwrap();
        }
        handleCloseFormDialog();
      } catch (err) {
        const conflictMsg = getApiErrorMessage(err);
        if (conflictMsg) {
          setServerPhoneError(conflictMsg);
        }
      }
    },
    [
      isSuperAdmin,
      dialogMode,
      selectedEmployee,
      updateEmployee,
      createEmployee,
      handleCloseFormDialog,
    ],
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!isSuperAdmin || !selectedEmployee) return;

    try {
      await deleteEmployee(selectedEmployee.id).unwrap();
      if (employees.length === 1 && page > 1) {
        setPage((prev) => Math.max(prev - 1, 1));
      }
      handleCloseDeleteDialog();
    } catch {
      handleCloseDeleteDialog();
    }
  }, [
    isSuperAdmin,
    selectedEmployee,
    deleteEmployee,
    employees.length,
    page,
    handleCloseDeleteDialog,
  ]);

  return (
    <PageContainer>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
        <AppPageHeader
          title={t("hr:employees")}
          description={t("hr:employeesDescription")}
          actions={
            isSuperAdmin ? (
              <AppButton
                variant="contained"
                startIcon={<PersonAddAlt1Outlined />}
                onClick={handleOpenCreate}
              >
                {t("hr:addEmployee")}
              </AppButton>
            ) : undefined
          }
        />

        <AppCard sx={{ p: { xs: 2, md: 2.5 } }}>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 2,
              mb: 2,
            }}
          >
            <Box sx={{ flex: { xs: "1 1 100%", sm: "1 1 260px" }, minWidth: 220 }}>
              <AppSearchInput
                value={searchInput}
                onChange={handleSearchChange}
                placeholder={t("hr:searchEmployees")}
              />
            </Box>

            {isSuperAdmin ? (
              <Box sx={{ minWidth: { xs: "100%", sm: 200 } }}>
                <AppSelect
                  options={projectFilterOptions}
                  value={selectedProjectFilter}
                  onChange={handleProjectFilterChange}
                  loading={projectsLoading}
                  placeholder={t("hr:allProjects")}
                />
              </Box>
            ) : null}

            <Box sx={{ minWidth: { xs: "100%", sm: 160 } }}>
              <AppSelect
                options={statusFilterOptions}
                value={selectedStatusFilter}
                onChange={handleStatusFilterChange}
                placeholder={t("hr:allStatuses")}
              />
            </Box>

            <Button
              variant="outlined"
              color="inherit"
              startIcon={<RestartAltIcon />}
              onClick={handleResetFilters}
              disabled={!hasFilters}
              sx={{ minHeight: 40 }}
            >
              {t("hr:resetFilters")}
            </Button>
          </Box>

          <EmployeesTable
            rows={employees}
            loading={isLoading || isFetching}
            pagination={pagination}
            canView={canView}
            canManage={isSuperAdmin}
            onView={handleOpenView}
            onEdit={isSuperAdmin ? handleOpenEdit : undefined}
            onDelete={isSuperAdmin ? handleOpenDelete : undefined}
          />
        </AppCard>

        <EmployeeDialog
          open={formDialog.open}
          mode={dialogMode}
          employee={selectedEmployee}
          isSuperAdmin={isSuperAdmin}
          submitting={isCreating || isUpdating}
          serverPhoneError={serverPhoneError}
          onClearServerPhoneError={clearServerPhoneError}
          onClose={handleCloseFormDialog}
          onSubmit={handleSubmit}
        />

        {isSuperAdmin ? (
          <AppConfirmDialog
            open={deleteDialog.open}
            title={t("hr:deleteEmployee")}
            message={t("hr:deleteEmployeeConfirm", {
              name: selectedEmployee?.name ?? "",
            })}
            loading={isDeleting}
            confirmText={t("common:delete")}
            cancelText={t("common:cancel")}
            onClose={handleCloseDeleteDialog}
            onConfirm={handleConfirmDelete}
          />
        ) : null}
      </Box>
    </PageContainer>
  );
}
