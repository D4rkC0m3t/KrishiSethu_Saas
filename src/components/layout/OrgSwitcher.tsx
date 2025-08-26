import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Button,
  Menu,
  MenuItem,
  Typography,
  Box,
  Chip,
} from '@mui/material'
import { KeyboardArrowDown as ArrowDownIcon } from '@mui/icons-material'
import { useAppStore } from '@/stores/useAppStore'

export default function OrgSwitcher() {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const navigate = useNavigate()
  const { 
    currentOrgId, 
    organizations, 
    setCurrentOrg 
  } = useAppStore()

  const currentOrg = organizations.find(org => org.id === currentOrgId)

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const handleOrgSwitch = (orgId: string) => {
    setCurrentOrg(orgId)
    navigate(`/app/${orgId}/dashboard`)
    handleClose()
  }

  if (!currentOrg) {
    // In development mode, show dummy company info
    const isDevelopment = import.meta.env.VITE_APP_ENV === 'development'
    if (isDevelopment) {
      return (
        <Box>
          <Typography variant="body2" fontWeight={600}>
            Green Valley Fertilizers
          </Typography>
          <Chip 
            label="PRO" 
            size="small" 
            color="primary"
            sx={{ height: 16, fontSize: '0.6rem' }}
          />
        </Box>
      )
    }
    return (
      <Typography variant="body2" color="text.secondary">
        No organization selected
      </Typography>
    )
  }

  return (
    <Box>
      <Button
        onClick={handleClick}
        endIcon={<ArrowDownIcon />}
        color="inherit"
        sx={{ textTransform: 'none' }}
      >
        <Box sx={{ textAlign: 'left' }}>
          <Typography variant="body2" fontWeight={600}>
            {currentOrg.name}
          </Typography>
          <Chip 
            label={(currentOrg.plan_type || 'FREE').toUpperCase()} 
            size="small" 
            color={currentOrg.plan_type === 'trial' ? 'warning' : 'primary'}
            sx={{ height: 16, fontSize: '0.6rem' }}
          />
        </Box>
      </Button>
      
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
      >
        {organizations.map((org) => (
          <MenuItem 
            key={org.id} 
            onClick={() => handleOrgSwitch(org.id)}
            selected={org.id === currentOrgId}
          >
            <Box>
              <Typography variant="body2" fontWeight={600}>
                {org.name}
              </Typography>
              <Chip 
                label={(org.plan_type || 'FREE').toUpperCase()} 
                size="small" 
                color={org.plan_type === 'trial' ? 'warning' : 'primary'}
                sx={{ height: 16, fontSize: '0.6rem', mt: 0.5 }}
              />
            </Box>
          </MenuItem>
        ))}
      </Menu>
    </Box>
  )
}
