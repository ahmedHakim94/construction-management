import { memo, useMemo, useState } from "react";
import {
  Box,
  Chip,
  ClickAwayListener,
  Stack,
  Tooltip,
  Typography,
  type Theme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import { AppBadge, AppTable, type AppTableColDef } from "@/components/ui";
import { AppActions } from "@/components/ui/AppActions";
import type { TablePaginationProps } from "@/types";
import type { Employee, EmployeeProject } from "../types";

const MAX_VISIBLE_PROJECTS = 2;

const SALARY_FORMATTER = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const PROJECTS_WRAPPER_SX = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 0.75,
  py: 1,
  width: "100%",
} as const;

const SALARY_TEXT_SX = {
  fontVariantNumeric: "tabular-nums",
  whiteSpace: "nowrap",
} as const;

const LTR_INLINE_STYLE = {
  direction: "ltr",
  unicodeBidi: "isolate",
} as const;

const getProjectChipSx = (theme: Theme) => ({
  height: 24,
  fontSize: "0.75rem",
  fontWeight: 500,
  borderRadius: 1.5,
  bgcolor: alpha(theme.palette.primary.main, 0.08),
  color: theme.palette.primary.main,
  border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
  "& .MuiChip-label": {
    px: 1,
  },
});

const getMoreChipSx = (theme: Theme) => ({
  height: 24,
  fontSize: "0.75rem",
  fontWeight: 600,
  borderRadius: 1.5,
  cursor: "pointer",
  bgcolor: alpha(theme.palette.primary.main, 0.16),
  color: theme.palette.primary.dark,
  border: `1px solid ${alpha(theme.palette.primary.main, 0.35)}`,
  "&:hover": {
    bgcolor: alpha(theme.palette.primary.main, 0.24),
  },
  "& .MuiChip-label": {
    px: 0.9,
  },
});

interface EmployeeProjectsCellProps {
  projects: EmployeeProject[];
  emptyLabel: string;
}

const EmployeeProjectsCell = memo(function EmployeeProjectsCell({
  projects,
  emptyLabel,
}: EmployeeProjectsCellProps) {
  const [tooltipOpen, setTooltipOpen] = useState(false);

  if (projects.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {emptyLabel}
      </Typography>
    );
  }

  const visibleProjects = projects.slice(0, MAX_VISIBLE_PROJECTS);
  const remainingCount = projects.length - MAX_VISIBLE_PROJECTS;

  return (
    <Box sx={PROJECTS_WRAPPER_SX}>
      {visibleProjects.map((project) => (
        <Chip
          key={project.id}
          size="small"
          label={project.name}
          sx={getProjectChipSx}
        />
      ))}

      {remainingCount > 0 ? (
        <ClickAwayListener onClickAway={() => setTooltipOpen(false)}>
          <Box sx={{ display: "inline-flex" }}>
            <Tooltip
              open={tooltipOpen}
              onClose={() => setTooltipOpen(false)}
              disableFocusListener
              disableHoverListener
              disableTouchListener
              arrow
              placement="top"
              title={
                <Stack spacing={0.5} sx={{ py: 0.25 }}>
                  {projects.map((project) => (
                    <Typography
                      key={project.id}
                      variant="caption"
                      sx={{ display: "block", color: "inherit" }}
                    >
                      • {project.name}
                    </Typography>
                  ))}
                </Stack>
              }
            >
              <Chip
                size="small"
                label={
                  <Box component="bdi" dir="ltr" style={LTR_INLINE_STYLE}>
                    +{remainingCount}
                  </Box>
                }
                onClick={(event) => {
                  event.stopPropagation();
                  setTooltipOpen((prev) => !prev);
                }}
                sx={getMoreChipSx}
              />
            </Tooltip>
          </Box>
        </ClickAwayListener>
      ) : null}
    </Box>
  );
});

interface EmployeesTableProps {
  rows: Employee[];
  loading?: boolean;
  pagination?: TablePaginationProps;
  canView: boolean;
  canManage: boolean;
  onView?: (employee: Employee) => void;
  onEdit?: (employee: Employee) => void;
  onDelete?: (employee: Employee) => void;
}

const EMPTY_PROJECTS: EmployeeProject[] = [];
const getAutoRowHeight = () => "auto" as const;

export const EmployeesTable = memo(function EmployeesTable({
  rows,
  loading = false,
  pagination,
  canView,
  canManage,
  onView,
  onEdit,
  onDelete,
}: EmployeesTableProps) {
  const { t } = useTranslation(["hr", "common"]);

  const columns = useMemo<AppTableColDef[]>(
    () => [
      {
        field: "id",
        headerName: t("hr:employeeCode"),
        width: 68,
        renderCell: ({ row }: { row: Employee }) => (
          <Typography variant="body2" fontWeight={600} sx={SALARY_TEXT_SX}>
            {row.id}
          </Typography>
        ),
      },
      {
        field: "name",
        headerName: t("hr:employeeName"),
        flex: 1.15,
        minWidth: 120,
      },
      {
        field: "phone",
        headerName: t("hr:employeePhone"),
        flex: 0.95,
        minWidth: 132,
        renderCell: ({ row }: { row: Employee }) => (
          <Box
            component="bdi"
            dir="ltr"
            style={LTR_INLINE_STYLE}
            sx={SALARY_TEXT_SX}
          >
            {row.phone}
          </Box>
        ),
      },
      {
        field: "jobTitle",
        headerName: t("hr:jobTitle"),
        flex: 0.85,
        minWidth: 96,
        renderCell: ({ row }: { row: Employee }) => (
          <Typography
            variant="body2"
            color={row.jobTitle ? "text.primary" : "text.secondary"}
          >
            {row.jobTitle || "—"}
          </Typography>
        ),
      },
      {
        field: "projectIds",
        headerName: t("hr:assignedProjects"),
        flex: 1.55,
        minWidth: 155,
        sortable: false,
        renderCell: ({ row }: { row: Employee }) => (
          <EmployeeProjectsCell
            projects={row.projects ?? EMPTY_PROJECTS}
            emptyLabel={t("hr:noProjectsAssigned")}
          />
        ),
      },
      {
        field: "basicSalary",
        headerName: t("hr:basicSalary"),
        flex: 0.75,
        minWidth: 88,
        renderCell: ({ row }: { row: Employee }) => (
          <Typography variant="body2" fontWeight={600} sx={SALARY_TEXT_SX}>
            {SALARY_FORMATTER.format(row.basicSalary)}
          </Typography>
        ),
      },
      {
        field: "status",
        headerName: t("common:status"),
        flex: 0.7,
        minWidth: 78,
        renderCell: ({ row }: { row: Employee }) => (
          <AppBadge
            label={t(
              row.status === "ACTIVE" ? "common:active" : "common:inactive",
            )}
            color={row.status === "ACTIVE" ? "success" : "default"}
            size="small"
          />
        ),
      },
      {
        field: "actions",
        headerName: t("common:actions"),
        sortable: false,
        filterable: false,
        width: 110,
        renderCell: ({ row }: { row: Employee }) => (
          <AppActions
            onView={canView && onView ? () => onView(row) : undefined}
            onEdit={canManage && onEdit ? () => onEdit(row) : undefined}
            onDelete={canManage && onDelete ? () => onDelete(row) : undefined}
            viewTooltip={t("hr:viewEmployee")}
            editTooltip={t("hr:editEmployee")}
            deleteTooltip={t("hr:deleteEmployee")}
          />
        ),
      },
    ],
    [t, canView, canManage, onView, onEdit, onDelete],
  );

  return (
    <AppTable
      rows={rows}
      columns={columns}
      loading={loading}
      pagination={pagination}
      getRowHeight={getAutoRowHeight}
      emptyMessage={t("hr:noEmployeesFound")}
      sx={{
        "& .MuiDataGrid-columnHeader .MuiDataGrid-columnHeaderTitle": {
          whiteSpace: "normal",
          lineHeight: 1.25,
          overflow: "visible",
          textOverflow: "clip",
          marginInlineStart: 0,
        },
        "& .MuiDataGrid-columnHeader .MuiDataGrid-columnHeaderTitleContainer": {
          padding: 0,
        },
      }}
    />
  );
});
