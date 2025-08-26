import { Typography, Box } from '@mui/material'

export default function SettingsPage() {
  return (
    <Box>
      <Typography variant="h4" fontWeight={600} gutterBottom>
        Settings
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Organization settings will be implemented here.
      </Typography>
    </Box>
  )
}
