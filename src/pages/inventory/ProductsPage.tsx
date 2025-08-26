import { useState, useMemo } from 'react'
import {
  Typography,
  Box,
  Button,
  Card,
  Chip,
  TextField,
  InputAdornment,
  Alert
} from '@mui/material'
import {
  Add as AddIcon,
  Search as SearchIcon,
  FileDownload as ExportIcon,
  Upload as ImportIcon
} from '@mui/icons-material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'

// Dummy products data for development
const DUMMY_PRODUCTS = [
  {
    id: '1',
    sku: 'NPK001',
    name: 'NPK 19-19-19 Fertilizer',
    brand: 'Tata Chemicals',
    category: 'Fertilizers',
    pack_size: '50kg',
    mrp: 2500,
    selling_price: 2350,
    cost_price: 2000,
    gst_rate: 18,
    stock: 150,
    reorder_level: 50,
    hsn_code: '31051000',
    expiry_date: '2025-12-31',
    status: 'Active'
  },
  {
    id: '2',
    sku: 'UREA001',
    name: 'Urea 46% Nitrogen',
    brand: 'IFFCO',
    category: 'Fertilizers',
    pack_size: '45kg',
    mrp: 1800,
    selling_price: 1750,
    cost_price: 1600,
    gst_rate: 5,
    stock: 25,
    reorder_level: 100,
    hsn_code: '31021000',
    expiry_date: null,
    status: 'Low Stock'
  },
  {
    id: '3',
    sku: 'PEST001',
    name: 'Chlorpyrifos 20% EC',
    brand: 'UPL',
    category: 'Pesticides',
    pack_size: '1L',
    mrp: 650,
    selling_price: 620,
    cost_price: 500,
    gst_rate: 18,
    stock: 80,
    reorder_level: 20,
    hsn_code: '38089390',
    expiry_date: '2026-03-15',
    status: 'Active'
  },
  {
    id: '4',
    sku: 'SEED001',
    name: 'Hybrid Tomato Seeds',
    brand: 'Mahyco',
    category: 'Seeds',
    pack_size: '100g',
    mrp: 450,
    selling_price: 425,
    cost_price: 350,
    gst_rate: 5,
    stock: 200,
    reorder_level: 50,
    hsn_code: '12099990',
    expiry_date: '2025-06-30',
    status: 'Active'
  },
  {
    id: '5',
    sku: 'DAP001',
    name: 'DAP (Di-Ammonium Phosphate)',
    brand: 'Coromandel',
    category: 'Fertilizers',
    pack_size: '50kg',
    mrp: 3200,
    selling_price: 3150,
    cost_price: 2900,
    gst_rate: 5,
    stock: 75,
    reorder_level: 30,
    hsn_code: '31054000',
    expiry_date: null,
    status: 'Active'
  }
]

export default function ProductsPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const isDevelopment = import.meta.env.VITE_APP_ENV === 'development'

  const columns: GridColDef[] = [
    {
      field: 'sku',
      headerName: 'SKU',
      width: 100,
      renderHeader: () => (
        <Typography fontWeight={600}>SKU</Typography>
      )
    },
    {
      field: 'name',
      headerName: 'Product Name',
      width: 250,
      flex: 1
    },
    {
      field: 'brand',
      headerName: 'Brand',
      width: 120
    },
    {
      field: 'category',
      headerName: 'Category',
      width: 120
    },
    {
      field: 'pack_size',
      headerName: 'Pack Size',
      width: 100
    },
    {
      field: 'selling_price',
      headerName: 'Price',
      width: 100,
      type: 'number',
      valueFormatter: (params) => `₹${params.toLocaleString()}`
    },
    {
      field: 'stock',
      headerName: 'Stock',
      width: 80,
      type: 'number',
      renderCell: (params) => {
        const isLowStock = params.value <= params.row.reorder_level
        return (
          <Chip
            label={params.value}
            size="small"
            color={isLowStock ? 'error' : 'success'}
            variant={isLowStock ? 'filled' : 'outlined'}
          />
        )
      }
    },
    {
      field: 'gst_rate',
      headerName: 'GST%',
      width: 80,
      valueFormatter: (params) => `${params}%`
    },
    {
      field: 'hsn_code',
      headerName: 'HSN Code',
      width: 120
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => {
        const isLowStock = params.value === 'Low Stock'
        return (
          <Chip
            label={params.value}
            size="small"
            color={isLowStock ? 'warning' : 'success'}
            variant="outlined"
          />
        )
      }
    }
  ]

  const filteredRows = useMemo(() => {
    if (!isDevelopment) return []
    
    return DUMMY_PRODUCTS.filter(product =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.brand.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [searchTerm, isDevelopment])

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={600} sx={{ flexGrow: 1 }}>
          Products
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

      {/* Action Bar */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Search products, SKU, or brand..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{ minWidth: 300, flexGrow: 1 }}
        />
        
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => alert('Add Product - To be implemented')}
        >
          Add Product
        </Button>
        
        <Button
          variant="outlined"
          startIcon={<ImportIcon />}
          onClick={() => alert('Import CSV - To be implemented')}
        >
          Import CSV
        </Button>
        
        <Button
          variant="outlined"
          startIcon={<ExportIcon />}
          onClick={() => alert('Export Data - To be implemented')}
        >
          Export
        </Button>
      </Box>

      {/* Development Notice */}
      {isDevelopment && (
        <Alert severity="info" sx={{ mb: 2 }}>
          📦 <strong>Demo Inventory:</strong> Showing sample fertilizer products. 
          In production, this will connect to your Supabase database.
        </Alert>
      )}

      {/* Products DataGrid */}
      <Card>
        <DataGrid
          rows={filteredRows}
          columns={columns}
          initialState={{
            pagination: {
              paginationModel: { page: 0, pageSize: 25 },
            },
          }}
          pageSizeOptions={[10, 25, 50, 100]}
          checkboxSelection
          disableRowSelectionOnClick
          autoHeight
          sx={{
            border: 'none',
            '& .MuiDataGrid-cell:focus': {
              outline: 'none',
            },
            '& .MuiDataGrid-row:hover': {
              backgroundColor: 'action.hover',
            },
          }}
          getRowClassName={(params) => {
            const isLowStock = params.row.stock <= params.row.reorder_level
            return isLowStock ? 'low-stock-row' : ''
          }}
        />
      </Card>

      {/* Summary Stats */}
      {isDevelopment && (
        <Box sx={{ mt: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Chip
            label={`Total Products: ${filteredRows.length}`}
            color="primary"
            variant="outlined"
          />
          <Chip
            label={`Low Stock: ${filteredRows.filter(p => p.stock <= p.reorder_level).length}`}
            color="error"
            variant="outlined"
          />
          <Chip
            label={`Total Value: ₹${filteredRows.reduce((sum, p) => sum + (p.stock * p.cost_price), 0).toLocaleString()}`}
            color="success"
            variant="outlined"
          />
        </Box>
      )}
    </Box>
  )
}
