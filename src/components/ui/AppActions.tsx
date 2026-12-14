import { Stack, IconButton, Tooltip } from "@mui/material";
import EditOutlined from "@mui/icons-material/EditOutlined";
import DeleteOutlined from "@mui/icons-material/DeleteOutlined";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import LinkOffOutlined from "@mui/icons-material/LinkOffOutlined";
import CheckCircleOutline from "@mui/icons-material/CheckCircleOutline";
import BlockOutlined from "@mui/icons-material/BlockOutlined";
import { useTranslation } from "react-i18next";

interface AppActionsProps {
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  viewTooltip?: string;
  editTooltip?: string;
  deleteTooltip?: string;
  onUnlink?: () => void;
  unlinkDisabled?: boolean;
  unlinkTooltip?: string;
  onActivate?: () => void;
  onDeactivate?: () => void;
  activateTooltip?: string;
  deactivateTooltip?: string;
}

export function AppActions({
  onView,
  onEdit,
  onDelete,
  onUnlink,
  unlinkDisabled = false,
  onActivate,
  onDeactivate,
  viewTooltip,
  editTooltip,
  deleteTooltip,
  unlinkTooltip,
  activateTooltip,
  deactivateTooltip,
}: AppActionsProps) {
  const { t } = useTranslation();

  return (
    <Stack
      direction="row"
      spacing={0.5}
      justifyContent="center"
      alignItems="center"
    >
      {onView && (
        <Tooltip title={viewTooltip ?? t("view")}>
          <IconButton
            size="small"
            onClick={onView}
            sx={{
              color: "text.secondary",
              p: 0.75,
              "&:hover": {
                color: "primary.main",
                bgcolor: "action.hover",
              },
            }}
          >
            <VisibilityOutlined sx={{ fontSize: 18 }} />
          </IconButton>
        </Tooltip>
      )}

      {onEdit && (
        <Tooltip title={editTooltip ?? t("edit")}>
          <IconButton
            size="small"
            onClick={onEdit}
            sx={{
              color: "text.secondary",
              p: 0.75,
              "&:hover": {
                color: "secondary.main",
                bgcolor: "action.hover",
              },
            }}
          >
            <EditOutlined sx={{ fontSize: 18 }} />
          </IconButton>
        </Tooltip>
      )}

      {onDelete && (
        <Tooltip title={deleteTooltip ?? t("delete")}>
          <IconButton
            size="small"
            onClick={onDelete}
            sx={{
              color: "error.main",
              p: 0.75,
              "&:hover": {
                bgcolor: "error.light",
              },
            }}
          >
            <DeleteOutlined sx={{ fontSize: 18 }} />
          </IconButton>
        </Tooltip>
      )}

      {onUnlink && (
        <Tooltip title={unlinkTooltip ?? t("unlink")}>
          <span style={{ display: "inline-flex" }}>
            <IconButton
              size="small"
              disabled={unlinkDisabled}
              onClick={unlinkDisabled ? undefined : onUnlink}
              sx={{
                color: "warning.main",
                p: 0.75,
                "&:hover": {
                  bgcolor: "action.hover",
                },
              }}
            >
              <LinkOffOutlined sx={{ fontSize: 18 }} />
            </IconButton>
          </span>
        </Tooltip>
      )}

      {onActivate && (
        <Tooltip title={activateTooltip ?? t("activate")}>
          <IconButton
            size="small"
            onClick={onActivate}
            sx={{ color: "success.main", p: 0.75 }}
          >
            <CheckCircleOutline sx={{ fontSize: 18 }} />
          </IconButton>
        </Tooltip>
      )}

      {onDeactivate && (
        <Tooltip title={deactivateTooltip ?? t("deactivate")}>
          <IconButton
            size="small"
            onClick={onDeactivate}
            sx={{ color: "error.main", p: 0.75 }}
          >
            <BlockOutlined sx={{ fontSize: 18 }} />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
  );
}
