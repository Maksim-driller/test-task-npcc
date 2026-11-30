import { Chip } from '@mui/material'

type ChipColor = 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info' | 'secondary'

const STATUS_COLORS: Record<string, ChipColor> = {
  'Активен': 'success',
  'На проверке': 'warning',
  'В архиве': 'default',
  'Выбыл': 'error',
  'Новое': 'info',
  'В работе': 'primary',
  'Ожидает документы': 'warning',
  'Решено': 'success',
  'Отказано': 'error',
}

interface StatusChipProps {
  status: string | null | undefined
  size?: 'small' | 'medium'
}

export default function StatusChip({ status, size = 'small' }: StatusChipProps) {
  if (!status) return null
  const color = STATUS_COLORS[status] ?? 'default'

  return (
    <Chip
      label={status}
      size={size}
      color={color}
      variant="outlined"
      sx={{ borderRadius: 1.5, bgcolor: color === 'default' ? 'grey.100' : `${color}.light`, borderColor: 'transparent' }}
    />
  )
}
