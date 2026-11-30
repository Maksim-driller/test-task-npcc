import { Suspense, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Box, CircularProgress, useMediaQuery, useTheme } from '@mui/material'
import Sidebar, { SIDEBAR_WIDTH } from './Sidebar'
import Header from './Header'

export default function MainLayout() {
  const theme = useTheme()
  const isDesktop = useMediaQuery(theme.breakpoints.up('lg'))
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar
        variant={isDesktop ? 'permanent' : 'temporary'}
        open={isDesktop || mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <Box sx={{ flexGrow: 1, minWidth: 0, ml: isDesktop ? `${SIDEBAR_WIDTH}px` : 0 }}>
        <Header showMenuButton={!isDesktop} onMenuClick={() => setMobileOpen(true)} />
        <Box component="main" sx={{ px: { xs: 2, md: 3 }, pb: 4 }}>
          <Suspense
            fallback={
              <Box sx={{ display: 'grid', placeItems: 'center', py: 12 }}>
                <CircularProgress />
              </Box>
            }
          >
            <Outlet />
          </Suspense>
        </Box>
      </Box>
    </Box>
  )
}
