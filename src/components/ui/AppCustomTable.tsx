import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Skeleton,
} from "@mui/material";
import type { AppTableColDef } from "./AppTable";

export interface AppCustomTableProps {
  rows: any[];
  columns: AppTableColDef[];
  loading?: boolean;
  noRowsLabel?: string;
  compact?: boolean;
}

export function AppCustomTable({
  rows,
  columns,
  loading = false,
  noRowsLabel = "No rows",
  compact = false,
}: AppCustomTableProps) {
  const compactCellSx = compact
    ? { px: 1, py: 1.25 }
    : undefined;

  return (
    <TableContainer
      component={Paper}
      elevation={0}
      sx={{
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        overflowX: "auto",
      }}
    >
      <Table size={compact ? "small" : "medium"} sx={{ minWidth: compact ? 0 : 650 }}>
        <TableHead sx={{ bgcolor: "background.default" }}>
          <TableRow>
            {columns.map((col) => (
              <TableCell
                key={col.field}
                align={col.headerAlign || col.align || "left"}
                sx={{
                  fontWeight: 600,
                  fontSize: compact ? "0.75rem" : "0.8125rem",
                  color: "text.secondary",
                  minWidth: col.minWidth,
                  ...compactCellSx,
                }}
              >
                {col.headerName ?? ""}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {loading ? (
            Array.from({ length: 3 }).map((_, rowIndex) => (
              <TableRow key={rowIndex}>
                {columns.map((col) => (
                  <TableCell key={col.field} align={col.align || "left"} sx={compactCellSx}>
                    <Skeleton
                      width={col.align === "right" || col.align === "center" ? "50px" : "80px"}
                      sx={{ display: "inline-block" }}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} align="center" sx={{ py: 6 }}>
                <Typography color="text.secondary">{noRowsLabel}</Typography>
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row, rowIndex) => (
              <TableRow
                key={row.id || rowIndex}
                sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
              >
                {columns.map((col) => {
                  const val = row[col.field];
                  return (
                    <TableCell
                      key={col.field}
                      align={col.align || "left"}
                      sx={{
                        fontVariantNumeric: "tabular-nums",
                        fontSize: compact ? "0.8125rem" : "0.875rem",
                        ...compactCellSx,
                      }}
                    >
                      {col.renderCell ? (col.renderCell as any)({ value: val, row, field: col.field }) : (val?.toLocaleString() ?? "")}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
