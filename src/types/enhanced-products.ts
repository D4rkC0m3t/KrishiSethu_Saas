import { Database } from './supabase';

// Enhanced Product Types
export type ProductCategory = Database['public']['Tables']['product_categories']['Row'];
export type ProductCategoryInsert = Database['public']['Tables']['product_categories']['Insert'];
export type ProductCategoryUpdate = Database['public']['Tables']['product_categories']['Update'];

export type Product = Database['public']['Tables']['products']['Row'];
export type ProductInsert = Database['public']['Tables']['products']['Insert'];
export type ProductUpdate = Database['public']['Tables']['products']['Update'];

export type ProductImage = Database['public']['Tables']['product_images']['Row'];
export type ProductImageInsert = Database['public']['Tables']['product_images']['Insert'];

export type Customer = Database['public']['Tables']['customers']['Row'];
export type CustomerInsert = Database['public']['Tables']['customers']['Insert'];
export type CustomerUpdate = Database['public']['Tables']['customers']['Update'];

export type InventoryTransaction = Database['public']['Tables']['inventory_transactions']['Row'];
export type InventoryTransactionInsert = Database['public']['Tables']['inventory_transactions']['Insert'];

export type PosTransaction = Database['public']['Tables']['pos_transactions']['Row'];
export type PosTransactionInsert = Database['public']['Tables']['pos_transactions']['Insert'];
export type PosTransactionUpdate = Database['public']['Tables']['pos_transactions']['Update'];

export type PosTransactionItem = Database['public']['Tables']['pos_transaction_items']['Row'];
export type PosTransactionItemInsert = Database['public']['Tables']['pos_transaction_items']['Insert'];

// Extended Types with Relationships
export interface ProductWithCategory extends Product {
  category?: ProductCategory | null;
  images?: ProductImage[];
  primary_image?: ProductImage | null;
}

export interface ProductWithStock extends ProductWithCategory {
  stock_status: 'in_stock' | 'low_stock' | 'out_of_stock';
  stock_percentage: number;
}

export interface PosTransactionWithItems extends PosTransaction {
  items: (PosTransactionItem & {
    product?: Product;
  })[];
  customer?: Customer | null;
}

// Cart Types for POS
export interface CartItem {
  product_id: string;
  product_name: string;
  product_sku?: string;
  unit_price: number;
  quantity: number;
  discount_percentage: number;
  discount_amount: number;
  gst_rate: number;
  gst_amount: number;
  line_total: number;
  stock_available: number;
}

export interface Cart {
  items: CartItem[];
  customer_id?: string;
  subtotal: number;
  total_discount: number;
  total_gst: number;
  total_amount: number;
}

// Inventory Management Types
export type InventoryTransactionType = 'purchase' | 'sale' | 'adjustment' | 'return' | 'transfer';
export type PaymentMethod = 'cash' | 'card' | 'upi' | 'bank_transfer' | 'credit';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';
export type TransactionStatus = 'draft' | 'completed' | 'cancelled' | 'refunded';
export type CustomerType = 'retail' | 'wholesale' | 'distributor';

// Filter and Search Types
export interface ProductFilters {
  category_id?: string;
  is_active?: boolean;
  is_featured?: boolean;
  stock_status?: 'all' | 'in_stock' | 'low_stock' | 'out_of_stock';
  price_range?: {
    min: number;
    max: number;
  };
  search?: string;
}

export interface CustomerFilters {
  customer_type?: CustomerType;
  is_active?: boolean;
  search?: string;
  city?: string;
  state?: string;
}

// Form Types
export interface ProductFormData {
  name: string;
  description?: string;
  sku?: string;
  barcode?: string;
  category_id?: string;
  
  // Pricing
  cost_price: number;
  selling_price: number;
  mrp?: number;
  discount_percentage: number;
  
  // Inventory
  current_stock: number;
  min_stock_level: number;
  max_stock_level: number;
  unit: string;
  
  // GST & Tax
  gst_rate: number;
  hsn_code?: string;
  
  // Product Details
  brand?: string;
  model?: string;
  weight?: number;
  dimensions?: string;
  
  // Status & Flags
  is_active: boolean;
  is_featured: boolean;
  track_inventory: boolean;
  allow_negative_stock: boolean;
  
  // Images
  images?: File[];
  existing_images?: ProductImage[];
}

export interface CategoryFormData {
  name: string;
  description?: string;
  color: string;
  icon?: string;
  is_active: boolean;
}

export interface CustomerFormData {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  gstin?: string;
  customer_type: CustomerType;
  credit_limit: number;
  is_active: boolean;
}

// Bulk Operations
export interface BulkProductOperation {
  operation: 'activate' | 'deactivate' | 'delete' | 'update_category' | 'update_stock' | 'update_prices';
  product_ids: string[];
  data?: {
    category_id?: string;
    stock_adjustment?: number;
    price_multiplier?: number;
    new_gst_rate?: number;
  };
}

// Stock Alert Types
export interface StockAlert {
  product_id: string;
  product_name: string;
  current_stock: number;
  min_stock_level: number;
  category_name?: string;
  alert_type: 'low_stock' | 'out_of_stock' | 'overstock';
  severity: 'info' | 'warning' | 'error';
}

// Analytics Types
export interface ProductAnalytics {
  total_products: number;
  active_products: number;
  low_stock_products: number;
  out_of_stock_products: number;
  total_inventory_value: number;
  top_selling_products: Array<{
    product_id: string;
    product_name: string;
    total_sold: number;
    revenue: number;
  }>;
  category_distribution: Array<{
    category_id: string;
    category_name: string;
    product_count: number;
    percentage: number;
  }>;
}

export interface SalesAnalytics {
  today_sales: number;
  yesterday_sales: number;
  this_month_sales: number;
  last_month_sales: number;
  total_transactions: number;
  average_transaction_value: number;
  payment_method_distribution: Array<{
    payment_method: PaymentMethod;
    count: number;
    total_amount: number;
    percentage: number;
  }>;
  hourly_sales: Array<{
    hour: number;
    transactions: number;
    revenue: number;
  }>;
}

// Barcode Scanner Types
export interface BarcodeResult {
  text: string;
  format: string;
  rawBytes?: Uint8Array;
}

// Receipt Types
export interface ReceiptData {
  transaction: PosTransactionWithItems;
  company_name: string;
  company_address?: string;
  company_phone?: string;
  company_gstin?: string;
  generated_at: string;
}

// Validation Error Types
export interface ValidationError {
  field: string;
  message: string;
  code?: string;
}

export interface ApiError {
  message: string;
  errors?: ValidationError[];
  code?: string;
  status?: number;
}

// Real-time Subscription Types
export interface RealtimePayload<T = any> {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
  new?: T;
  old?: T;
  table: string;
  schema: string;
}

// Export Configuration Types
export interface ExportConfig {
  format: 'csv' | 'xlsx' | 'pdf';
  data_type: 'products' | 'transactions' | 'customers' | 'inventory';
  filters?: ProductFilters | CustomerFilters;
  date_range?: {
    start: string;
    end: string;
  };
  columns?: string[];
}

// Notification Types
export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  duration?: number;
  action?: {
    label: string;
    handler: () => void;
  };
  timestamp: Date;
  read: boolean;
}

// Common Response Types
export interface ApiResponse<T = any> {
  data?: T;
  error?: ApiError;
  success: boolean;
  message?: string;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  count: number;
  page: number;
  per_page: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

// Search and Autocomplete Types
export interface ProductSearchResult {
  id: string;
  name: string;
  sku?: string;
  barcode?: string;
  selling_price: number;
  current_stock: number;
  category_name?: string;
  primary_image?: string;
}

export interface CustomerSearchResult {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  outstanding_balance: number;
  customer_type: CustomerType;
}
