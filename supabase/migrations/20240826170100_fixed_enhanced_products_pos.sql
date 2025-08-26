-- Clean Enhanced Products and POS System Schema
-- This migration drops existing conflicting tables and creates our new enhanced structure

-- Drop all existing product/inventory related tables first to avoid conflicts
DROP TABLE IF EXISTS public.categories CASCADE;
DROP TABLE IF EXISTS public.inventory CASCADE;
DROP TABLE IF EXISTS public.sales CASCADE;
DROP TABLE IF EXISTS public.stock_movements CASCADE;
DROP TABLE IF EXISTS public.sale_items CASCADE;
DROP TABLE IF EXISTS public.transactions CASCADE;
DROP TABLE IF EXISTS public.pos_transactions CASCADE;
DROP TABLE IF EXISTS public.pos_transaction_items CASCADE;
DROP TABLE IF EXISTS public.inventory_transactions CASCADE;
DROP TABLE IF EXISTS public.product_images CASCADE;
DROP TABLE IF EXISTS public.products CASCADE;
DROP TABLE IF EXISTS public.product_categories CASCADE;
DROP TABLE IF EXISTS public.customers CASCADE;

-- Also drop any functions that might conflict
DROP FUNCTION IF EXISTS update_product_stock() CASCADE;
DROP FUNCTION IF EXISTS generate_transaction_number(UUID) CASCADE;
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;
DROP FUNCTION IF EXISTS bulk_update_product_prices(UUID[], DECIMAL) CASCADE;

-- Product Categories Table
CREATE TABLE public.product_categories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    color TEXT DEFAULT '#1976d2',
    icon TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Products Table (Enhanced)
CREATE TABLE public.products (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    category_id UUID REFERENCES public.product_categories(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    description TEXT,
    sku TEXT,
    barcode TEXT,
    
    -- Pricing
    cost_price DECIMAL(10,2) DEFAULT 0,
    selling_price DECIMAL(10,2) NOT NULL,
    mrp DECIMAL(10,2),
    discount_percentage DECIMAL(5,2) DEFAULT 0,
    
    -- Inventory
    current_stock INTEGER DEFAULT 0,
    min_stock_level INTEGER DEFAULT 5,
    max_stock_level INTEGER DEFAULT 1000,
    unit TEXT DEFAULT 'pcs',
    
    -- GST & Tax
    gst_rate DECIMAL(5,2) DEFAULT 18.00,
    hsn_code TEXT,
    
    -- Product Details
    brand TEXT,
    model TEXT,
    weight DECIMAL(8,2),
    dimensions TEXT,
    
    -- Status & Flags
    is_active BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,
    track_inventory BOOLEAN DEFAULT true,
    allow_negative_stock BOOLEAN DEFAULT false,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    -- Constraints
    CONSTRAINT products_sku_company_unique UNIQUE(sku, company_id),
    CONSTRAINT products_barcode_company_unique UNIQUE(barcode, company_id),
    CONSTRAINT products_selling_price_positive CHECK (selling_price > 0),
    CONSTRAINT products_stock_non_negative CHECK (current_stock >= 0 OR allow_negative_stock = true)
);

-- Product Images Table
CREATE TABLE public.product_images (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    alt_text TEXT,
    is_primary BOOLEAN DEFAULT false,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Customers Table (Enhanced)
CREATE TABLE public.customers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    address TEXT,
    city TEXT,
    state TEXT,
    pincode TEXT,
    gstin TEXT,
    customer_type TEXT DEFAULT 'retail' CHECK (customer_type IN ('retail', 'wholesale', 'distributor')),
    credit_limit DECIMAL(12,2) DEFAULT 0,
    outstanding_balance DECIMAL(12,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Inventory Transactions Table
CREATE TABLE public.inventory_transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('purchase', 'sale', 'adjustment', 'return', 'transfer')),
    quantity INTEGER NOT NULL,
    previous_stock INTEGER NOT NULL,
    new_stock INTEGER NOT NULL,
    unit_cost DECIMAL(10,2),
    total_value DECIMAL(12,2),
    reference_type TEXT, -- 'pos_transaction', 'purchase_order', 'manual_adjustment'
    reference_id UUID,
    notes TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- POS Transactions Table
CREATE TABLE public.pos_transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES public.customers(id),
    transaction_number TEXT NOT NULL,
    
    -- Amounts
    subtotal DECIMAL(12,2) NOT NULL,
    discount_amount DECIMAL(12,2) DEFAULT 0,
    tax_amount DECIMAL(12,2) NOT NULL,
    total_amount DECIMAL(12,2) NOT NULL,
    paid_amount DECIMAL(12,2) NOT NULL,
    change_amount DECIMAL(12,2) DEFAULT 0,
    
    -- Payment & Status
    payment_method TEXT NOT NULL CHECK (payment_method IN ('cash', 'card', 'upi', 'bank_transfer', 'credit')),
    payment_status TEXT DEFAULT 'completed' CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded')),
    transaction_status TEXT DEFAULT 'completed' CHECK (transaction_status IN ('draft', 'completed', 'cancelled', 'refunded')),
    
    -- References
    cashier_id UUID REFERENCES auth.users(id),
    notes TEXT,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    -- Constraints
    CONSTRAINT pos_transactions_number_company_unique UNIQUE(transaction_number, company_id)
);

-- POS Transaction Items Table
CREATE TABLE public.pos_transaction_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    transaction_id UUID REFERENCES public.pos_transactions(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE RESTRICT,
    
    -- Product details at time of sale
    product_name TEXT NOT NULL,
    product_sku TEXT,
    
    -- Quantities & Pricing
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL,
    discount_percentage DECIMAL(5,2) DEFAULT 0,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    gst_rate DECIMAL(5,2) NOT NULL,
    gst_amount DECIMAL(10,2) NOT NULL,
    line_total DECIMAL(12,2) NOT NULL,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes for Performance
CREATE INDEX idx_products_company_id ON public.products(company_id);
CREATE INDEX idx_products_category_id ON public.products(category_id);
CREATE INDEX idx_products_sku ON public.products(sku);
CREATE INDEX idx_products_barcode ON public.products(barcode);
CREATE INDEX idx_products_name ON public.products USING gin(to_tsvector('english', name));
CREATE INDEX idx_products_active ON public.products(is_active);
CREATE INDEX idx_products_stock_level ON public.products(current_stock, min_stock_level);

CREATE INDEX idx_product_categories_company_id ON public.product_categories(company_id);
CREATE INDEX idx_product_images_product_id ON public.product_images(product_id);

CREATE INDEX idx_customers_company_id ON public.customers(company_id);
CREATE INDEX idx_customers_phone ON public.customers(phone);
CREATE INDEX idx_customers_email ON public.customers(email);
CREATE INDEX idx_customers_name ON public.customers USING gin(to_tsvector('english', name));

CREATE INDEX idx_inventory_transactions_company_id ON public.inventory_transactions(company_id);
CREATE INDEX idx_inventory_transactions_product_id ON public.inventory_transactions(product_id);
CREATE INDEX idx_inventory_transactions_created_at ON public.inventory_transactions(created_at);
CREATE INDEX idx_inventory_transactions_type ON public.inventory_transactions(transaction_type);

CREATE INDEX idx_pos_transactions_company_id ON public.pos_transactions(company_id);
CREATE INDEX idx_pos_transactions_customer_id ON public.pos_transactions(customer_id);
CREATE INDEX idx_pos_transactions_created_at ON public.pos_transactions(created_at);
CREATE INDEX idx_pos_transactions_number ON public.pos_transactions(transaction_number);

CREATE INDEX idx_pos_transaction_items_transaction_id ON public.pos_transaction_items(transaction_id);
CREATE INDEX idx_pos_transaction_items_product_id ON public.pos_transaction_items(product_id);

-- RLS Policies
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_transaction_items ENABLE ROW LEVEL SECURITY;

-- Product Categories Policies
CREATE POLICY "Users can view categories from their company" ON public.product_categories
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.memberships
            WHERE user_id = auth.uid() AND org_id = product_categories.company_id
        )
    );

CREATE POLICY "Users can manage categories in their company" ON public.product_categories
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.memberships
            WHERE user_id = auth.uid() AND org_id = product_categories.company_id
        )
    );

-- Products Policies
CREATE POLICY "Users can view products from their company" ON public.products
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.memberships
            WHERE user_id = auth.uid() AND org_id = products.company_id
        )
    );

CREATE POLICY "Users can manage products in their company" ON public.products
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.memberships
            WHERE user_id = auth.uid() AND org_id = products.company_id
        )
    );

-- Product Images Policies
CREATE POLICY "Users can view product images from their company" ON public.product_images
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.products p
            JOIN public.memberships m ON p.company_id = m.org_id
            WHERE p.id = product_images.product_id AND m.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage product images in their company" ON public.product_images
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.products p
            JOIN public.memberships m ON p.company_id = m.org_id
            WHERE p.id = product_images.product_id AND m.user_id = auth.uid()
        )
    );

-- Customers Policies
CREATE POLICY "Users can view customers from their company" ON public.customers
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.memberships
            WHERE user_id = auth.uid() AND org_id = customers.company_id
        )
    );

CREATE POLICY "Users can manage customers in their company" ON public.customers
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.memberships
            WHERE user_id = auth.uid() AND org_id = customers.company_id
        )
    );

-- Inventory Transactions Policies
CREATE POLICY "Users can view inventory transactions from their company" ON public.inventory_transactions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.memberships
            WHERE user_id = auth.uid() AND org_id = inventory_transactions.company_id
        )
    );

CREATE POLICY "Users can create inventory transactions in their company" ON public.inventory_transactions
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.memberships
            WHERE user_id = auth.uid() AND org_id = inventory_transactions.company_id
        )
    );

-- POS Transactions Policies
CREATE POLICY "Users can view POS transactions from their company" ON public.pos_transactions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.memberships
            WHERE user_id = auth.uid() AND org_id = pos_transactions.company_id
        )
    );

CREATE POLICY "Users can manage POS transactions in their company" ON public.pos_transactions
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.memberships
            WHERE user_id = auth.uid() AND org_id = pos_transactions.company_id
        )
    );

-- POS Transaction Items Policies
CREATE POLICY "Users can view POS transaction items from their company" ON public.pos_transaction_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.pos_transactions pt
            JOIN public.memberships m ON pt.company_id = m.org_id
            WHERE pt.id = pos_transaction_items.transaction_id AND m.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage POS transaction items in their company" ON public.pos_transaction_items
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.pos_transactions pt
            JOIN public.memberships m ON pt.company_id = m.org_id
            WHERE pt.id = pos_transaction_items.transaction_id AND m.user_id = auth.uid()
        )
    );

-- Functions for stock updates
CREATE OR REPLACE FUNCTION update_product_stock()
RETURNS TRIGGER AS $$
BEGIN
    -- Update product stock based on inventory transaction
    UPDATE public.products 
    SET 
        current_stock = NEW.new_stock,
        updated_at = timezone('utc'::text, now())
    WHERE id = NEW.product_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update stock
CREATE TRIGGER trigger_update_product_stock
    AFTER INSERT ON public.inventory_transactions
    FOR EACH ROW
    EXECUTE FUNCTION update_product_stock();

-- Function to generate transaction number
CREATE OR REPLACE FUNCTION generate_transaction_number(company_uuid UUID)
RETURNS TEXT AS $$
DECLARE
    seq_num INTEGER;
    trans_num TEXT;
BEGIN
    -- Get next sequence number for the company
    SELECT COALESCE(MAX(CAST(SUBSTRING(transaction_number FROM '[0-9]+$') AS INTEGER)), 0) + 1
    INTO seq_num
    FROM public.pos_transactions
    WHERE company_id = company_uuid
    AND transaction_number ~ '^TXN[0-9]+$';
    
    trans_num := 'TXN' || LPAD(seq_num::TEXT, 6, '0');
    RETURN trans_num;
END;
$$ LANGUAGE plpgsql;

-- Function for bulk price updates
CREATE OR REPLACE FUNCTION bulk_update_product_prices(
    product_ids UUID[],
    price_multiplier DECIMAL
)
RETURNS INTEGER AS $$
DECLARE
    updated_count INTEGER;
BEGIN
    UPDATE public.products 
    SET 
        selling_price = selling_price * price_multiplier,
        cost_price = cost_price * price_multiplier,
        mrp = CASE WHEN mrp IS NOT NULL THEN mrp * price_multiplier ELSE NULL END,
        updated_at = timezone('utc'::text, now())
    WHERE id = ANY(product_ids);
    
    GET DIAGNOSTICS updated_count = ROW_COUNT;
    RETURN updated_count;
END;
$$ LANGUAGE plpgsql;

-- Updated timestamp triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_product_categories_updated_at 
    BEFORE UPDATE ON public.product_categories 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at 
    BEFORE UPDATE ON public.products 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customers_updated_at 
    BEFORE UPDATE ON public.customers 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pos_transactions_updated_at 
    BEFORE UPDATE ON public.pos_transactions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create product-images storage bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for product images
CREATE POLICY "Users can view product images"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'product-images');

CREATE POLICY "Users can upload product images"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'product-images' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update their product images"
    ON storage.objects FOR UPDATE
    USING (bucket_id = 'product-images' AND auth.role() = 'authenticated')
    WITH CHECK (bucket_id = 'product-images');

CREATE POLICY "Users can delete their product images"
    ON storage.objects FOR DELETE
    USING (bucket_id = 'product-images' AND auth.role() = 'authenticated');
