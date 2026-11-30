import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Avatar, Badge, Box, IconButton, InputAdornment, TextField, Tooltip, Typography } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import SearchIcon from '@mui/icons-material/Search'
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined'

interface HeaderProps {
  showMenuButton: boolean
  onMenuClick: () => void
}

export default function Header({ showMenuButton, onMenuClick }: HeaderProps) {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (search.trim()) {
      navigate(`/citizens?search=${encodeURIComponent(search.trim())}`)
      setSearch('')
    }
  }

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        px: { xs: 2, md: 3 },
        py: 1.5,
        mb: 1,
        bgcolor: 'rgba(241, 244, 249, 0.85)',
        backdropFilter: 'blur(8px)',
      }}
    >
      {showMenuButton && (
        <IconButton onClick={onMenuClick}>
          <MenuIcon />
        </IconButton>
      )}

      <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%', maxWidth: 420 }}>
        <TextField
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Поиск по ФИО, СНИЛС или телефону"
          sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' } }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
        />
      </Box>

      <Box sx={{ flexGrow: 1 }} />

      <Tooltip title="Уведомления">
        <IconButton sx={{ bgcolor: 'background.paper' }}>
          <Badge color="error" variant="dot">
            <NotificationsNoneOutlinedIcon />
          </Badge>
        </IconButton>
      </Tooltip>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{ bgcolor: 'secondary.main', width: 38, height: 38 }}>ОП</Avatar>
        <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
          <Typography variant="subtitle2" sx={{ lineHeight: 1.2 }}>
            Оператор
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Специалист соцзащиты
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}
