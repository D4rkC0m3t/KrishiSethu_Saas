import { Outlet } from 'react-router-dom'
import {
  Box,
  AppBar,
  Toolbar,
  IconButton,
  Container,
  useTheme,
  useMediaQuery,
} from '@mui/material'
import {
  Menu as MenuIcon,
  DarkMode as DarkModeIcon,
  LightMode as LightModeIcon,
  Notifications as NotificationsIcon,
  AccountCircle as AccountCircleIcon,
} from '@mui/icons-material'

import { useAppStore } from '@/stores/useAppStore'
import Sidebar from './Sidebar'
import OrgSwitcher from './OrgSwitcher'
import QuickSaleButton from '@/components/pos/QuickSaleButton'
import DevelopmentBanner from './DevelopmentBanner'

const DRAWER_WIDTH = 280

export default function AppShell() {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'))
  const { themeMode, toggleTheme, sidebarOpen, setSidebarOpen } = useAppStore()
  

  const handleDrawerToggle = () => {
    setSidebarOpen(!sidebarOpen)
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <DevelopmentBanner />
      {/* App Bar */}
      <AppBar
        position="fixed"
        color="default"
        elevation={0}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          borderBottom: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.background.paper,
          top: import.meta.env.VITE_APP_ENV === 'development' ? '48px' : '0px',
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>

          <OrgSwitcher />

          <Box sx={{ flexGrow: 1 }} />

          <QuickSaleButton />
          
          <IconButton color="inherit" sx={{ ml: 1 }}>
            <NotificationsIcon />
          </IconButton>

          <IconButton
            color="inherit"
            onClick={toggleTheme}
            sx={{ ml: 1 }}
          >
            {themeMode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>

          <IconButton color="inherit" sx={{ ml: 1 }}>
            <AccountCircleIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        width={DRAWER_WIDTH}
        isMobile={isMobile}
      />

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          backgroundColor: theme.palette.background.default,
          transition: theme.transitions.create(['margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
          marginLeft: isMobile ? 0 : sidebarOpen ? `${DRAWER_WIDTH}px` : '0px',
          ...(isMobile && {
            marginLeft: 0,
          }),
        }}
      >
        <Toolbar /> {/* Spacer for fixed AppBar */}
        
        <Container 
          maxWidth={false} 
          sx={{ 
            py: 3,
            px: { xs: 2, sm: 3 },
            maxWidth: '1600px'
          }}
        >
          <Outlet />
        </Container>
      </Box>
    </Box>
  )
}
