import { NavLink } from 'react-router-dom'
import {
  Box,
  Button,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Typography,
} from '@mui/material'
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined'
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined'
import HubOutlinedIcon from '@mui/icons-material/HubOutlined'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import { resetChanges } from '../../api/citizensApi'

export const SIDEBAR_WIDTH = 260

const MENU = [
  {
    title: 'Аналитика',
    items: [{ label: 'Дашборд', path: '/', icon: <DashboardOutlinedIcon /> }],
  },
  {
    title: 'Картотека',
    items: [
      { label: 'Граждане', path: '/citizens', icon: <PeopleAltOutlinedIcon /> },
      { label: 'Новая карточка', path: '/citizens/new', icon: <PersonAddAltOutlinedIcon /> },
    ],
  },
]

interface SidebarProps {
  variant: 'permanent' | 'temporary'
  open: boolean
  onClose: () => void
}

export default function Sidebar({ variant, open, onClose }: SidebarProps) {
  return (
    <Drawer
      variant={variant}
      open={open}
      onClose={onClose}
      sx={{
        '& .MuiDrawer-paper': {
          width: SIDEBAR_WIDTH,
          borderRight: '1px solid',
          borderColor: 'divider',
          borderRadius: 0,
          px: 2,
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 2.5, px: 1 }}>
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: 2.5,
            bgcolor: 'primary.main',
            color: '#fff',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <HubOutlinedIcon fontSize="small" />
        </Box>
        <Box>
          <Typography variant="subtitle1" sx={{ lineHeight: 1.2 }}>
            Соцреестр
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Картотека граждан
          </Typography>
        </Box>
      </Box>

      {MENU.map((group) => (
        <List
          key={group.title}
          subheader={
            <ListSubheader disableSticky sx={{ bgcolor: 'transparent', lineHeight: '32px', fontWeight: 600 }}>
              {group.title}
            </ListSubheader>
          }
        >
          {group.items.map((item) => (
            <ListItemButton
              key={item.path}
              component={NavLink}
              to={item.path}
              end
              onClick={variant === 'temporary' ? onClose : undefined}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                color: 'text.secondary',
                '&.active': {
                  bgcolor: 'primary.light',
                  color: 'primary.main',
                  '& .MuiListItemIcon-root': { color: 'primary.main' },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 38 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} slotProps={{ primary: { sx: { fontWeight: 500 } } }} />
            </ListItemButton>
          ))}
        </List>
      ))}

      <Box sx={{ mt: 'auto', mb: 2, p: 2, borderRadius: 3, bgcolor: 'grey.50' }}>
        <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
          Демо-данные
        </Typography>
        <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 1.5 }}>
          100 000 сгенерированных граждан. Изменения сохраняются в браузере.
        </Typography>
        <Button size="small" variant="outlined" fullWidth startIcon={<RestartAltIcon />} onClick={resetChanges}>
          Сбросить изменения
        </Button>
      </Box>
    </Drawer>
  )
}
