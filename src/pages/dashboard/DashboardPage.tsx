import { Typography, Box, Grid, Card, CardContent, Chip, LinearProgress } from '@mui/material'
import {
  TrendingUp as TrendingUpIcon,
  Inventory as InventoryIcon,
  Warning as WarningIcon,
  People as PeopleIcon,
  ShoppingCart as CartIcon,
  AccountBalance as RevenueIcon
} from '@mui/icons-material'

// Dummy data for development
const DUMMY_STATS = {
  totalSales: 234567.89,
  todaySales: 12456.50,
  totalProducts: 1247,
  lowStockItems: 23,
  totalCustomers: 456,
  pendingOrders: 8
}

interface StatCardProps {
  title: string
  value: string | number
  icon: React.ReactNode
  color?: 'primary' | 'error' | 'warning' | 'success'
  subtitle?: string
  progress?: number
}

function StatCard({ title, value, icon, color = 'primary', subtitle, progress }: StatCardProps) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Box sx={{ color: `${color}.main`, mr: 1 }}>
            {icon}
          </Box>
          <Typography variant="h6" color={color} fontWeight={600}>
            {title}
          </Typography>
        </Box>
        
        <Typography variant="h4" fontWeight={700} gutterBottom>
          {typeof value === 'number' && title.toLowerCase().includes('sales') 
            ? `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
            : value.toLocaleString()}
        </Typography>
        
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
        
        {progress !== undefined && (
          <Box sx={{ mt: 1 }}>
            <LinearProgress 
              variant="determinate" 
              value={progress} 
              color={color}
              sx={{ height: 6, borderRadius: 3 }}
            />
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const isDevelopment = import.meta.env.VITE_APP_ENV === 'development'

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={600} sx={{ flexGrow: 1 }}>
          Dashboard
        </Typography>
        {isDevelopment && (
          <Chip 
            label="Demo Data" 
            color="info" 
            size="small" 
            sx={{ ml: 2 }}
          />
        )}
      </Box>
      
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Today's Sales"
            value={isDevelopment ? DUMMY_STATS.todaySales : 0}
            icon={<RevenueIcon />}
            color="success"
            subtitle="+12% from yesterday"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Products"
            value={isDevelopment ? DUMMY_STATS.totalProducts : 0}
            icon={<InventoryIcon />}
            color="primary"
            subtitle="Across all categories"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Low Stock Items"
            value={isDevelopment ? DUMMY_STATS.lowStockItems : 0}
            icon={<WarningIcon />}
            color="error"
            subtitle="Need reorder"
            progress={isDevelopment ? 75 : 0}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Customers"
            value={isDevelopment ? DUMMY_STATS.totalCustomers : 0}
            icon={<PeopleIcon />}
            color="primary"
            subtitle="Active customers"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Monthly Sales"
            value={isDevelopment ? DUMMY_STATS.totalSales : 0}
            icon={<TrendingUpIcon />}
            color="success"
            subtitle="This month"
            progress={isDevelopment ? 68 : 0}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Pending Orders"
            value={isDevelopment ? DUMMY_STATS.pendingOrders : 0}
            icon={<CartIcon />}
            color="warning"
            subtitle="Awaiting fulfillment"
          />
        </Grid>
      </Grid>
      
      {isDevelopment && (
        <Box sx={{ mt: 4, p: 2, backgroundColor: 'background.neutral', borderRadius: 2 }}>
          <Typography variant="body2" color="text.secondary">
            💡 <strong>Development Tip:</strong> You're viewing dummy data. 
            Switch to production mode by changing VITE_APP_ENV in .env to see real data.
          </Typography>
        </Box>
      )}
    </Box>
  )
}
