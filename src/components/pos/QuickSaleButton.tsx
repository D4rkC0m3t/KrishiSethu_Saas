import { Button } from '@mui/material'
import { PointOfSale as PosIcon } from '@mui/icons-material'
import { useNavigate, useParams } from 'react-router-dom'

export default function QuickSaleButton() {
  const navigate = useNavigate()
  const { orgId } = useParams<{ orgId: string }>()

  const handleQuickSale = () => {
    navigate(`/app/${orgId}/pos`)
  }

  return (
    <Button
      variant="contained"
      startIcon={<PosIcon />}
      onClick={handleQuickSale}
      sx={{ 
        mr: 2,
        backgroundColor: 'success.main',
        '&:hover': {
          backgroundColor: 'success.dark'
        }
      }}
    >
      Quick Sale
    </Button>
  )
}
