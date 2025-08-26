import { useMemo } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import { CssBaseline } from '@mui/material'
import { getTheme } from '@/theme/theme'
import { useAppStore } from '@/stores/useAppStore'
import { useAuth } from '@/hooks/useAuth'
import { useDummyAuth } from '@/hooks/useDummyAuth'

// Layout Components
import AppShell from '@/components/layout/AppShell'
import AuthLayout from '@/components/layout/AuthLayout'

// Pages
import LoginPage from '@/pages/auth/LoginPage'
import SignupPage from '@/pages/auth/SignupPage'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import ProductsPage from '@/pages/inventory/ProductsPage'
import PosPage from '@/pages/pos/PosPage'
import SalesPage from '@/pages/sales/SalesPage'
import PurchasesPage from '@/pages/purchases/PurchasesPage'
import CustomersPage from '@/pages/customers/CustomersPage'
import SuppliersPage from '@/pages/suppliers/SuppliersPage'
import ReportsPage from '@/pages/reports/ReportsPage'
import SettingsPage from '@/pages/settings/SettingsPage'

function App() {
  const { themeMode } = useAppStore()
  
  // Toggle between real auth and dummy auth for development
  const isDevelopment = import.meta.env.VITE_APP_ENV === 'development'
  const realAuth = useAuth()
  const dummyAuth = useDummyAuth()
  
  // Use dummy auth in development, real auth in production
  const { user, loading, currentOrgId } = isDevelopment ? dummyAuth : realAuth

  const theme = useMemo(() => getTheme(themeMode), [themeMode])

  // Redirect logic
  if (loading) {
    return <div>Loading...</div> // You can replace with a proper loading component
  }

  if (!user) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Routes>
          <Route path="/auth" element={<AuthLayout />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="signup" element={<SignupPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/auth/login" replace />} />
        </Routes>
      </ThemeProvider>
    )
  }

  if (!currentOrgId) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <div>No organization selected</div> {/* Organization selector will go here */}
      </ThemeProvider>
    )
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Routes>
        <Route path="/app/:orgId" element={<AppShell />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="inventory/products" element={<ProductsPage />} />
          <Route path="pos" element={<PosPage />} />
          <Route path="sales" element={<SalesPage />} />
          <Route path="purchases" element={<PurchasesPage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="suppliers" element={<SuppliersPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="/auth" element={<AuthLayout />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="signup" element={<SignupPage />} />
        </Route>
        <Route 
          path="*" 
          element={<Navigate to={`/app/${currentOrgId}/dashboard`} replace />} 
        />
      </Routes>
    </ThemeProvider>
  )
}

export default App
