import { Typography, Box } from '@mui/material'

export default function CustomersPage() {
  return (
    <Box>
      <Typography variant="h4" fontWeight={600} gutterBottom>
        Customers
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Customer management will be implemented here.
      </Typography>
    </Box>
  )
}
