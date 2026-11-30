import { useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined'
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined'
import type { FieldValues, RelatedRow, RelatedTableConfig } from '../../types/citizen'
import { useUpdateRelated } from '../../hooks/useCitizens'
import { formatFieldValue } from '../../utils/format'
import StatusChip from '../StatusChip'
import RowDialog from './RowDialog'

interface RelatedTableProps {
  citizenId: number
  table: RelatedTableConfig
  rows: RelatedRow[]
}

export default function RelatedTable({ citizenId, table, rows }: RelatedTableProps) {
  const updateRelated = useUpdateRelated(citizenId)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingRow, setEditingRow] = useState<RelatedRow | null>(null)
  const [rowToDelete, setRowToDelete] = useState<RelatedRow | null>(null)
  const isReadOnly = table.id === 'history'

  function openCreate() {
    setEditingRow(null)
    setDialogOpen(true)
  }

  function openEdit(row: RelatedRow) {
    setEditingRow(row)
    setDialogOpen(true)
  }

  async function handleSave(values: FieldValues) {
    let newRows: RelatedRow[]
    if (editingRow) {
      newRows = rows.map((row) => (row.id === editingRow.id ? { ...row, ...values } : row))
    } else {
      newRows = [{ ...values, id: `${table.id}-${citizenId}-${Date.now()}` }, ...rows]
    }
    await updateRelated.mutateAsync({ tableId: table.id, rows: newRows })
    setDialogOpen(false)
  }

  async function handleDelete() {
    if (!rowToDelete) return
    await updateRelated.mutateAsync({ tableId: table.id, rows: rows.filter((row) => row.id !== rowToDelete.id) })
    setRowToDelete(null)
  }

  return (
    <Card>
      <CardContent sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Box>
          <Typography variant="h6">{table.title}</Typography>
          <Typography variant="body2" color="text.secondary">
            Записей: {rows.length}
          </Typography>
        </Box>
        {!isReadOnly && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
            Добавить
          </Button>
        )}
      </CardContent>
      <Divider />

      {rows.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
          <InboxOutlinedIcon sx={{ fontSize: 44, mb: 1 }} />
          <Typography>Записей пока нет</Typography>
        </Box>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                {table.columns.map((column) => (
                  <TableCell key={column.name} sx={{ fontWeight: 600, color: 'text.secondary', whiteSpace: 'nowrap' }}>
                    {column.label}
                  </TableCell>
                ))}
                {!isReadOnly && <TableCell align="right" />}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} hover>
                  {table.columns.map((column) => (
                    <TableCell key={column.name} sx={{ py: 1.25, whiteSpace: 'nowrap' }}>
                      {column.name === 'status' ? (
                        <StatusChip status={String(row.status ?? '')} />
                      ) : (
                        formatFieldValue(column, row[column.name])
                      )}
                    </TableCell>
                  ))}
                  {!isReadOnly && (
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Tooltip title="Изменить">
                        <IconButton size="small" onClick={() => openEdit(row)}>
                          <EditOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Удалить">
                        <IconButton size="small" color="error" onClick={() => setRowToDelete(row)}>
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <RowDialog
        open={dialogOpen}
        table={table}
        row={editingRow}
        saving={updateRelated.isPending}
        onClose={() => setDialogOpen(false)}
        onSave={handleSave}
      />

      <Dialog open={rowToDelete !== null} onClose={() => setRowToDelete(null)}>
        <DialogTitle>Удалить запись?</DialogTitle>
        <DialogContent>
          <DialogContentText>Запись будет удалена из раздела «{table.title}».</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={() => setRowToDelete(null)}>
            Отмена
          </Button>
          <Button color="error" variant="contained" onClick={handleDelete} loading={updateRelated.isPending}>
            Удалить
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  )
}
