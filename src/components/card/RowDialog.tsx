import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid } from '@mui/material'
import type { FieldValues, RelatedRow, RelatedTableConfig } from '../../types/citizen'
import FormField from '../form/FormField'
import { getFieldRules } from '../../utils/validation'

interface RowDialogProps {
  open: boolean
  table: RelatedTableConfig
  row: RelatedRow | null
  saving: boolean
  onClose: () => void
  onSave: (values: FieldValues) => void
}

function getEmptyValues(table: RelatedTableConfig): FieldValues {
  const values: FieldValues = {}
  for (const column of table.columns) {
    values[column.name] = column.type === 'switch' ? false : null
  }
  return values
}

export default function RowDialog({ open, table, row, saving, onClose, onSave }: RowDialogProps) {
  const { control, handleSubmit, reset } = useForm<FieldValues>({ defaultValues: getEmptyValues(table) })

  useEffect(() => {
    if (open) {
      reset(row ? { ...getEmptyValues(table), ...row } : getEmptyValues(table))
    }
  }, [open, row, table, reset])

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <form onSubmit={handleSubmit(onSave)} noValidate>
        <DialogTitle>
          {row ? 'Редактирование' : 'Новая запись'} — {table.title}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2.5} sx={{ pt: 1 }}>
            {table.columns.map((column) => (
              <Grid key={column.name} size={{ xs: 12, sm: column.size && column.size > 6 ? 12 : 6, md: column.size ?? 4 }}>
                <Controller
                  name={column.name}
                  control={control}
                  rules={getFieldRules(column)}
                  render={({ field, fieldState }) => (
                    <FormField
                      field={column}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      error={fieldState.error?.message}
                    />
                  )}
                />
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button color="inherit" onClick={onClose}>
            Отмена
          </Button>
          <Button type="submit" variant="contained" loading={saving}>
            Сохранить
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
