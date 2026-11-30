import type { ReactNode } from 'react'
import { Box, Card, CardContent, Skeleton, Typography } from '@mui/material'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import TrendingDownIcon from '@mui/icons-material/TrendingDown'

interface StatCardProps {
  title: string
  value: string
  icon: ReactNode
  color: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info'
  caption?: string
  trend?: number
  loading?: boolean
}

export default function StatCard({ title, value, icon, color, caption, trend, loading }: StatCardProps) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            flexShrink: 0,
            borderRadius: 3,
            display: 'grid',
            placeItems: 'center',
            bgcolor: `${color}.light`,
            color: `${color}.main`,
          }}
        >
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" color="text.secondary">
            {title}
          </Typography>
          {loading ? (
            <Skeleton width={100} height={40} />
          ) : (
            <Typography variant="h4" sx={{ my: 0.5 }}>
              {value}
            </Typography>
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
            {trend !== undefined && !loading && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.25,
                  color: trend >= 0 ? 'success.main' : 'error.main',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                {trend >= 0 ? <TrendingUpIcon fontSize="small" /> : <TrendingDownIcon fontSize="small" />}
                {trend > 0 ? '+' : ''}
                {trend}%
              </Box>
            )}
            {caption && (
              <Typography variant="caption" color="text.secondary">
                {caption}
              </Typography>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  )
}
