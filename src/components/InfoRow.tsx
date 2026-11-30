import type { ReactNode } from 'react'
import { Box, Typography } from '@mui/material'

interface InfoRowProps {
  label: string
  children: ReactNode
}

export default function InfoRow({ label, children }: InfoRowProps) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: 2, py: 0.75 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Box sx={{ fontSize: 14, fontWeight: 500, minWidth: 0, wordBreak: 'break-word' }}>{children}</Box>
    </Box>
  )
}
