import { Link as RouterLink } from 'react-router-dom'
import { Box, Button, Typography } from '@mui/material'

export default function NotFoundPage() {
  return (
    <Box sx={{ textAlign: 'center', py: 10 }}>
      <Typography variant="h4" sx={{ mb: 1 }}>
        Страница не найдена
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Проверьте адрес или вернитесь на главную
      </Typography>
      <Button variant="contained" component={RouterLink} to="/">
        На главную
      </Button>
    </Box>
  )
}
