import { Box, Chip, Rating, Stack, Typography } from '@mui/material'
import type { FieldConfig, FieldValue } from '../../types/citizen'
import { formatFieldValue, isEmptyValue } from '../../utils/format'

interface FieldViewProps {
  field: FieldConfig
  value: FieldValue | undefined
}

export default function FieldView({ field, value }: FieldViewProps) {
  let content

  if (field.type === 'switch' || field.type === 'checkbox') {
    content = (
      <Chip
        size="small"
        label={value ? 'Да' : 'Нет'}
        color={value ? 'success' : 'default'}
        variant={value ? 'filled' : 'outlined'}
        sx={{ minWidth: 48 }}
      />
    )
  } else if (field.type === 'rating') {
    content = <Rating value={typeof value === 'number' ? value : 0} max={field.max ?? 5} readOnly size="small" />
  } else if (Array.isArray(value) && value.length > 0) {
    content = (
      <Stack direction="row" spacing={0.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
        {value.map((item) => (
          <Chip key={item} label={item} size="small" color="primary" variant="outlined" />
        ))}
      </Stack>
    )
  } else {
    content = (
      <Typography
        variant="body2"
        sx={{ fontWeight: 500, color: isEmptyValue(value) ? 'text.disabled' : 'text.primary', wordBreak: 'break-word' }}
      >
        {formatFieldValue(field, value)}
      </Typography>
    )
  }

  return (
    <Box>
      <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 0.5 }}>
        {field.label}
      </Typography>
      {content}
    </Box>
  )
}
