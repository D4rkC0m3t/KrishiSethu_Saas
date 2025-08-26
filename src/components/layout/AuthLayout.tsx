import { Outlet } from 'react-router-dom'
import { 
  Box, 
  Container, 
  Paper, 
  Typography, 
  useTheme 
} from '@mui/material'

export default function AuthLayout() {
  const theme = useTheme()

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.palette.background.default,
        backgroundImage: theme.palette.mode === 'light'
          ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
          : 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 3,
            border: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography variant="h4" fontWeight={700} color="primary" gutterBottom>
              🌱 Fertilizer SaaS
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Multi-tenant fertilizer retail management
            </Typography>
          </Box>
          
          <Outlet />
        </Paper>
      </Container>
    </Box>
  )
}
