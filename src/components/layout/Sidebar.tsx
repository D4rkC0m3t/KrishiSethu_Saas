import { useNavigate, useLocation, useParams } from 'react-router-dom'
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  useTheme,
} from '@mui/material'
import {
  Dashboard as DashboardIcon,
  Inventory as InventoryIcon,
  PointOfSale as PosIcon,
  Receipt as SalesIcon,
  ShoppingCart as PurchasesIcon,
  People as CustomersIcon,
  Business as SuppliersIcon,
  Assessment as ReportsIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material'

interface SidebarProps {
  open: boolean
  onClose: () => void
  width: number
  isMobile: boolean
}

const menuItems = [
  { path: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
  { path: 'inventory/products', label: 'Products', icon: InventoryIcon },
  { path: 'pos', label: 'POS', icon: PosIcon },
  { path: 'sales', label: 'Sales', icon: SalesIcon },
  { path: 'purchases', label: 'Purchases', icon: PurchasesIcon },
  { path: 'customers', label: 'Customers', icon: CustomersIcon },
  { path: 'suppliers', label: 'Suppliers', icon: SuppliersIcon },
  { path: 'reports', label: 'Reports', icon: ReportsIcon },
  { path: 'settings', label: 'Settings', icon: SettingsIcon },
]

export default function Sidebar({ open, onClose, width, isMobile }: SidebarProps) {
  const theme = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const { orgId } = useParams<{ orgId: string }>()

  const handleNavigation = (path: string) => {
    navigate(`/app/${orgId}/${path}`)
    if (isMobile) {
      onClose()
    }
  }

  const isActive = (path: string) => {
    const currentPath = location.pathname.split('/').slice(3).join('/')
    return currentPath === path
  }

  const drawerContent = (
    <Box>
      <Box
        sx={{
          p: 2,
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Typography variant="h6" color="primary" fontWeight={700}>
          🌱 Fertilizer SaaS
        </Typography>
      </Box>

      <List sx={{ pt: 1 }}>
        {menuItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item.path)

          return (
            <ListItem key={item.path} disablePadding sx={{ px: 1 }}>
              <ListItemButton
                onClick={() => handleNavigation(item.path)}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  backgroundColor: active ? theme.palette.primary.main : 'transparent',
                  color: active ? theme.palette.primary.contrastText : theme.palette.text.primary,
                  '&:hover': {
                    backgroundColor: active 
                      ? theme.palette.primary.dark 
                      : theme.palette.action.hover,
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: active ? theme.palette.primary.contrastText : theme.palette.text.secondary,
                    minWidth: 40,
                  }}
                >
                  <Icon />
                </ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          )
        })}
      </List>
    </Box>
  )

  return (
    <Drawer
      variant={isMobile ? 'temporary' : 'persistent'}
      anchor="left"
      open={open}
      onClose={onClose}
      ModalProps={{
        keepMounted: true, // Better open performance on mobile
      }}
      sx={{
        width: width,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: width,
          boxSizing: 'border-box',
          borderRight: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.background.paper,
        },
      }}
    >
      {drawerContent}
    </Drawer>
  )
}
