import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Alert, Box, Button, Card, CardContent, Divider, Grid, Snackbar, Stack, Typography } from '@mui/material'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined'
import type { FieldValues, SectionConfig } from '../../types/citizen'
import FormField from '../form/FormField'
import FieldView from './FieldView'
import { useUpdateSection } from '../../hooks/useCitizens'
import { getFieldRules } from '../../utils/validation'
import { isEmptyValue } from '../../utils/format'

interface SectionFormProps {
  citizenId: number
  section: SectionConfig
  values: FieldValues
}

function pickSectionValues(section: SectionConfig, values: FieldValues): FieldValues {
  const result: FieldValues = {}
  for (const field of section.fields) {
    result[field.name] = values[field.name] ?? null
  }
  return result
}

export default function SectionForm({ citizenId, section, values }: SectionFormProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const updateSection = useUpdateSection(citizenId)

  const { control, handleSubmit, reset, watch, formState } = useForm<FieldValues>({
    defaultValues: pickSectionValues(section, values),
  })

  const currentValues = isEditing ? watch() : values
  const visibleFields = section.fields.filter((field) => !field.visibleIf || Boolean(currentValues[field.visibleIf]))
  const filledCount = section.fields.filter((field) => !isEmptyValue(values[field.name])).length

  function startEditing() {
    reset(pickSectionValues(section, values))
    setIsEditing(true)
  }

  function cancelEditing() {
    reset(pickSectionValues(section, values))
    setIsEditing(false)
  }

  async function onSubmit(formValues: FieldValues) {
    await updateSection.mutateAsync({ title: section.title, values: formValues })
    setIsEditing(false)
    setSaved(true)
  }

  return (
    <Card>
      <CardContent sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Box>
          <Typography variant="h6">{section.title}</Typography>
          <Typography variant="body2" color="text.secondary">
            {section.description} · заполнено {filledCount} из {section.fields.length}
          </Typography>
        </Box>
        {!isEditing && (
          <Button variant="outlined" startIcon={<EditOutlinedIcon />} onClick={startEditing}>
            Редактировать
          </Button>
        )}
      </CardContent>
      <Divider />

      <CardContent component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {updateSection.isError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Не удалось сохранить изменения
          </Alert>
        )}

        <Grid container spacing={isEditing ? 2.5 : 3}>
          {visibleFields.map((field) => (
            <Grid key={field.name} size={{ xs: 12, sm: field.size && field.size > 6 ? 12 : 6, md: field.size ?? 4 }}>
              {isEditing ? (
                <Controller
                  name={field.name}
                  control={control}
                  rules={getFieldRules(field)}
                  render={({ field: controllerField, fieldState }) => (
                    <FormField
                      field={field}
                      value={controllerField.value}
                      onChange={controllerField.onChange}
                      onBlur={controllerField.onBlur}
                      error={fieldState.error?.message}
                    />
                  )}
                />
              ) : (
                <FieldView field={field} value={values[field.name]} />
              )}
            </Grid>
          ))}
        </Grid>

        {isEditing && (
          <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'flex-end', mt: 3 }}>
            <Button color="inherit" onClick={cancelEditing} disabled={updateSection.isPending}>
              Отмена
            </Button>
            <Button
              type="submit"
              variant="contained"
              startIcon={<SaveOutlinedIcon />}
              loading={updateSection.isPending}
              disabled={!formState.isDirty}
            >
              Сохранить
            </Button>
          </Stack>
        )}
      </CardContent>

      <Snackbar open={saved} autoHideDuration={3000} onClose={() => setSaved(false)}>
        <Alert severity="success" variant="filled" onClose={() => setSaved(false)}>
          Раздел «{section.title}» сохранён
        </Alert>
      </Snackbar>
    </Card>
  )
}
