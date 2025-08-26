import { useState, useMemo } from 'react'
import {
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  InputAdornment,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Divider,
  Chip,
  Alert
} from '@mui/material'
import {
  Search as SearchIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Delete as DeleteIcon,
  ShoppingCart as CartIcon,
  Payment as PaymentIcon
} from '@mui/icons-material'

// Use the same dummy products from Products page
const DUMMY_PRODUCTS = [
  {
    id: '1',
    sku: 'NPK001',
    name: 'NPK 19-19-19 Fertilizer',
    brand: 'Tata Chemicals',
    category: 'Fertilizers',
    pack_size: '50kg',
    selling_price: 2350,
    gst_rate: 18,
    stock: 150
  },
  {
    id: '2',
    sku: 'UREA001',
    name: 'Urea 46% Nitrogen',
    brand: 'IFFCO',
    category: 'Fertilizers',
    pack_size: '45kg',
    selling_price: 1750,
    gst_rate: 5,
    stock: 25
  },
  {
    id: '3',
    sku: 'PEST001',
    name: 'Chlorpyrifos 20% EC',
    brand: 'UPL',
    category: 'Pesticides',
    pack_size: '1L',
    selling_price: 620,
    gst_rate: 18,
    stock: 80
  },
  {
    id: '4',
    sku: 'SEED001',
    name: 'Hybrid Tomato Seeds',
    brand: 'Mahyco',
    category: 'Seeds',
    pack_size: '100g',
    selling_price: 425,
    gst_rate: 5,
    stock: 200
  }
]

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  gst_rate: number
}

export default function PosPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [cart, setCart] = useState<CartItem[]>([])
  const isDevelopment = import.meta.env.VITE_APP_ENV === 'development'

  const filteredProducts = useMemo(() => {
    if (!isDevelopment) return []
    
    return DUMMY_PRODUCTS.filter(product =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [searchTerm, isDevelopment])

  const addToCart = (product: any) => {
    const existingItem = cart.find(item => item.id === product.id)
    
    if (existingItem) {
      setCart(cart.map(item => 
        item.id === product.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setCart([...cart, {
        id: product.id,
        name: product.name,
        price: product.selling_price,
        quantity: 1,
        gst_rate: product.gst_rate
      }])
    }
  }

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.id !== productId))
  }

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId)
    } else {
      setCart(cart.map(item => 
        item.id === productId ? { ...item, quantity } : item
      ))
    }
  }

  const calculateTotals = () => {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    const tax = cart.reduce((sum, item) => sum + (item.price * item.quantity * item.gst_rate / 100), 0)
    const total = subtotal + tax
    return { subtotal, tax, total }
  }

  const { subtotal, tax, total } = calculateTotals()

  const handleCheckout = () => {
    if (cart.length === 0) return
    alert(`Checkout: ₹${total.toFixed(2)}\n\nItems: ${cart.length}\nSubtotal: ₹${subtotal.toFixed(2)}\nTax: ₹${tax.toFixed(2)}\nTotal: ₹${total.toFixed(2)}`)
    setCart([])
  }

  return (
    <Box>
      <Typography variant="h4" fontWeight={600} gutterBottom>
        Point of Sale
      </Typography>

      {isDevelopment && (
        <Alert severity="info" sx={{ mb: 3 }}>
          🛒 <strong>Demo POS:</strong> Add products to cart and test checkout functionality.
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Product Search & Selection */}
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Product Search
              </Typography>
              
              <TextField
                fullWidth
                placeholder="Search products or scan barcode..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2 }}
              />

              <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
                <Grid container spacing={2}>
                  {filteredProducts.map((product) => (
                    <Grid item xs={12} sm={6} key={product.id}>
                      <Card 
                        variant="outlined" 
                        sx={{ 
                          cursor: 'pointer',
                          '&:hover': {
                            borderColor: 'primary.main',
                            backgroundColor: 'action.hover'
                          }
                        }}
                        onClick={() => addToCart(product)}
                      >
                        <CardContent sx={{ p: 2 }}>
                          <Typography variant="subtitle2" fontWeight={600}>
                            {product.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {product.brand} • {product.pack_size}
                          </Typography>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                            <Typography variant="h6" color="primary">
                              ₹{product.selling_price}
                            </Typography>
                            <Chip 
                              label={`Stock: ${product.stock}`}
                              size="small"
                              color={product.stock < 50 ? 'warning' : 'success'}
                              variant="outlined"
                            />
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Shopping Cart */}
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <CartIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Shopping Cart ({cart.length})
              </Typography>

              {cart.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                  Cart is empty. Add products to get started.
                </Typography>
              ) : (
                <>
                  <List sx={{ maxHeight: 300, overflow: 'auto' }}>
                    {cart.map((item, index) => (
                      <Box key={item.id}>
                        <ListItem 
                          sx={{ px: 0 }}
                          secondaryAction={
                            <IconButton 
                              edge="end" 
                              onClick={() => removeFromCart(item.id)}
                              size="small"
                            >
                              <DeleteIcon />
                            </IconButton>
                          }
                        >
                          <ListItemText
                            primary={item.name}
                            secondary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                                <IconButton 
                                  size="small" 
                                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                >
                                  <RemoveIcon />
                                </IconButton>
                                <Typography variant="body2" sx={{ minWidth: 20, textAlign: 'center' }}>
                                  {item.quantity}
                                </Typography>
                                <IconButton 
                                  size="small" 
                                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                >
                                  <AddIcon />
                                </IconButton>
                                <Typography variant="body2" sx={{ ml: 'auto' }}>
                                  ₹{(item.price * item.quantity).toFixed(2)}
                                </Typography>
                              </Box>
                            }
                          />
                        </ListItem>
                        {index < cart.length - 1 && <Divider />}
                      </Box>
                    ))}
                  </List>

                  {/* Totals */}
                  <Box sx={{ mt: 2, p: 2, backgroundColor: 'background.neutral', borderRadius: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Subtotal:</Typography>
                      <Typography variant="body2">₹{subtotal.toFixed(2)}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Tax (GST):</Typography>
                      <Typography variant="body2">₹{tax.toFixed(2)}</Typography>
                    </Box>
                    <Divider sx={{ my: 1 }} />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="h6" fontWeight={600}>Total:</Typography>
                      <Typography variant="h6" fontWeight={600} color="primary">
                        ₹{total.toFixed(2)}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Checkout Button */}
                  <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    startIcon={<PaymentIcon />}
                    onClick={handleCheckout}
                    sx={{ mt: 2 }}
                  >
                    Complete Sale - ₹{total.toFixed(2)}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
