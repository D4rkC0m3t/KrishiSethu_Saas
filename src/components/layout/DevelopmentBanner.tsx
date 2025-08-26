import { Alert, Box, Chip } from '@mui/material'
import { Code as CodeIcon } from '@mui/icons-material'

export default function DevelopmentBanner() {
  const isDevelopment = import.meta.env.VITE_APP_ENV === 'development'

  if (!isDevelopment) return null

  return (
    <Box sx={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999 }}>
      <Alert 
        severity="info" 
        icon={<CodeIcon />}
        sx={{ 
          borderRadius: 0,
          justifyContent: 'center',
          backgroundColor: '#1976d2',
          color: 'white',
          '& .MuiAlert-icon': {
            color: 'white'
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <strong>DEVELOPMENT MODE</strong>
          <Chip 
            label="Auto-Login Active" 
            size="small" 
            sx={{ 
              backgroundColor: 'rgba(255,255,255,0.2)',
              color: 'white',
              height: 20,
              fontSize: '0.7rem'
            }}
          />
        </Box>
      </Alert>
    </Box>
  )
}
