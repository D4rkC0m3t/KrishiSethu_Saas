import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/auth';
import { 
  Product, 
  ProductInsert, 
  ProductUpdate, 
  ProductWithCategory,
  ProductWithStock,
  ProductFilters,
  ProductFormData,
  BulkProductOperation,
  StockAlert,
  ProductAnalytics
} from '../types/enhanced-products';

// Product Queries
export function useProducts(filters: ProductFilters = {}) {
  const { user } = useAuthStore();
  const currentOrganization = useAuthStore((state) => state.currentOrganization);

  return useQuery({
    queryKey: ['products', currentOrganization?.company_id, filters],
    queryFn: async (): Promise<ProductWithStock[]> => {
      if (!currentOrganization?.company_id) {
        throw new Error('No organization selected');
      }

      let query = supabase
        .from('products')
        .select(`
          *,
          category:product_categories(
            id,
            name,
            color,
            icon
          ),
          images:product_images(
            id,
            image_url,
            alt_text,
            is_primary,
            sort_order
          )
        `)
        .eq('company_id', currentOrganization.company_id)
        .order('name');

      // Apply filters
      if (filters.category_id) {
        query = query.eq('category_id', filters.category_id);
      }

      if (filters.is_active !== undefined) {
        query = query.eq('is_active', filters.is_active);
      }

      if (filters.is_featured !== undefined) {
        query = query.eq('is_featured', filters.is_featured);
      }

      if (filters.search) {
        query = query.or(`name.ilike.%${filters.search}%,sku.ilike.%${filters.search}%,barcode.ilike.%${filters.search}%`);
      }

      if (filters.price_range) {
        query = query
          .gte('selling_price', filters.price_range.min)
          .lte('selling_price', filters.price_range.max);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Enhance products with stock status
      return (data || []).map((product: any) => {
        const stockPercentage = product.min_stock_level > 0 
          ? (product.current_stock / product.min_stock_level) * 100 
          : 100;
        
        let stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock' = 'in_stock';
        
        if (product.current_stock === 0) {
          stockStatus = 'out_of_stock';
        } else if (product.current_stock <= product.min_stock_level) {
          stockStatus = 'low_stock';
        }

        // Filter by stock status if requested
        if (filters.stock_status && filters.stock_status !== 'all' && stockStatus !== filters.stock_status) {
          return null;
        }

        return {
          ...product,
          stock_status: stockStatus,
          stock_percentage: Math.min(stockPercentage, 100),
          primary_image: product.images?.find((img: any) => img.is_primary) || product.images?.[0] || null
        };
      }).filter(Boolean) as ProductWithStock[];
    },
    enabled: !!currentOrganization?.company_id,
    staleTime: 30 * 1000, // 30 seconds
  });
}

export function useProduct(id: string) {
  const currentOrganization = useAuthStore((state) => state.currentOrganization);

  return useQuery({
    queryKey: ['product', id],
    queryFn: async (): Promise<ProductWithCategory> => {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          category:product_categories(
            id,
            name,
            description,
            color,
            icon
          ),
          images:product_images(
            id,
            image_url,
            alt_text,
            is_primary,
            sort_order
          )
        `)
        .eq('id', id)
        .single();

      if (error) throw error;

      return {
        ...data,
        primary_image: data.images?.find((img: any) => img.is_primary) || data.images?.[0] || null
      };
    },
    enabled: !!id && !!currentOrganization?.company_id,
  });
}

// Product Mutations
export function useCreateProduct() {
  const queryClient = useQueryClient();
  const currentOrganization = useAuthStore((state) => state.currentOrganization);

  return useMutation({
    mutationFn: async (productData: ProductFormData): Promise<Product> => {
      if (!currentOrganization?.company_id) {
        throw new Error('No organization selected');
      }

      const { images, existing_images, ...productPayload } = productData;

      // Create product
      const { data: product, error: productError } = await supabase
        .from('products')
        .insert({
          ...productPayload,
          company_id: currentOrganization.company_id,
        })
        .select()
        .single();

      if (productError) throw productError;

      // Handle image uploads if provided
      if (images && images.length > 0) {
        await uploadProductImages(product.id, images);
      }

      // Create initial inventory transaction
      await supabase
        .from('inventory_transactions')
        .insert({
          company_id: currentOrganization.company_id,
          product_id: product.id,
          transaction_type: 'adjustment',
          quantity: productPayload.current_stock,
          previous_stock: 0,
          new_stock: productPayload.current_stock,
          unit_cost: productPayload.cost_price,
          total_value: productPayload.cost_price * productPayload.current_stock,
          reference_type: 'manual_adjustment',
          notes: 'Initial stock entry',
          created_by: currentOrganization.user_id,
        });

      return product;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product-analytics'] });
      queryClient.invalidateQueries({ queryKey: ['stock-alerts'] });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<ProductFormData> }): Promise<Product> => {
      const { images, existing_images, ...productPayload } = data;

      const { data: product, error } = await supabase
        .from('products')
        .update(productPayload)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      // Handle image updates if provided
      if (images && images.length > 0) {
        await uploadProductImages(id, images);
      }

      return product;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['product-analytics'] });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product-analytics'] });
      queryClient.invalidateQueries({ queryKey: ['stock-alerts'] });
    },
  });
}

export function useBulkProductOperation() {
  const queryClient = useQueryClient();
  const currentOrganization = useAuthStore((state) => state.currentOrganization);

  return useMutation({
    mutationFn: async (operation: BulkProductOperation): Promise<void> => {
      const { operation: op, product_ids, data } = operation;

      switch (op) {
        case 'activate':
          await supabase
            .from('products')
            .update({ is_active: true })
            .in('id', product_ids);
          break;

        case 'deactivate':
          await supabase
            .from('products')
            .update({ is_active: false })
            .in('id', product_ids);
          break;

        case 'delete':
          await supabase
            .from('products')
            .delete()
            .in('id', product_ids);
          break;

        case 'update_category':
          if (data?.category_id) {
            await supabase
              .from('products')
              .update({ category_id: data.category_id })
              .in('id', product_ids);
          }
          break;

        case 'update_stock':
          if (data?.stock_adjustment) {
            // Get current products
            const { data: products } = await supabase
              .from('products')
              .select('id, current_stock, cost_price')
              .in('id', product_ids);

            if (products) {
              // Create inventory transactions and update stock
              for (const product of products) {
                const newStock = Math.max(0, product.current_stock + data.stock_adjustment);
                
                await supabase
                  .from('inventory_transactions')
                  .insert({
                    company_id: currentOrganization?.company_id,
                    product_id: product.id,
                    transaction_type: 'adjustment',
                    quantity: data.stock_adjustment,
                    previous_stock: product.current_stock,
                    new_stock: newStock,
                    unit_cost: product.cost_price,
                    total_value: product.cost_price * Math.abs(data.stock_adjustment),
                    reference_type: 'manual_adjustment',
                    notes: 'Bulk stock adjustment',
                    created_by: currentOrganization?.user_id,
                  });
              }
            }
          }
          break;

        case 'update_prices':
          if (data?.price_multiplier) {
            await supabase.rpc('bulk_update_product_prices', {
              product_ids,
              price_multiplier: data.price_multiplier,
            });
          }
          if (data?.new_gst_rate !== undefined) {
            await supabase
              .from('products')
              .update({ gst_rate: data.new_gst_rate })
              .in('id', product_ids);
          }
          break;

        default:
          throw new Error('Invalid bulk operation');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product-analytics'] });
      queryClient.invalidateQueries({ queryKey: ['stock-alerts'] });
    },
  });
}

// Stock Management
export function useStockAlerts() {
  const currentOrganization = useAuthStore((state) => state.currentOrganization);

  return useQuery({
    queryKey: ['stock-alerts', currentOrganization?.company_id],
    queryFn: async (): Promise<StockAlert[]> => {
      if (!currentOrganization?.company_id) {
        throw new Error('No organization selected');
      }

      const { data, error } = await supabase
        .from('products')
        .select(`
          id,
          name,
          current_stock,
          min_stock_level,
          max_stock_level,
          category:product_categories(name)
        `)
        .eq('company_id', currentOrganization.company_id)
        .eq('is_active', true)
        .eq('track_inventory', true);

      if (error) throw error;

      const alerts: StockAlert[] = [];

      data?.forEach((product: any) => {
        if (product.current_stock === 0) {
          alerts.push({
            product_id: product.id,
            product_name: product.name,
            current_stock: product.current_stock,
            min_stock_level: product.min_stock_level,
            category_name: product.category?.name,
            alert_type: 'out_of_stock',
            severity: 'error',
          });
        } else if (product.current_stock <= product.min_stock_level) {
          alerts.push({
            product_id: product.id,
            product_name: product.name,
            current_stock: product.current_stock,
            min_stock_level: product.min_stock_level,
            category_name: product.category?.name,
            alert_type: 'low_stock',
            severity: 'warning',
          });
        } else if (product.current_stock > product.max_stock_level) {
          alerts.push({
            product_id: product.id,
            product_name: product.name,
            current_stock: product.current_stock,
            min_stock_level: product.min_stock_level,
            category_name: product.category?.name,
            alert_type: 'overstock',
            severity: 'info',
          });
        }
      });

      return alerts.sort((a, b) => {
        const severityOrder = { error: 3, warning: 2, info: 1 };
        return severityOrder[b.severity] - severityOrder[a.severity];
      });
    },
    enabled: !!currentOrganization?.company_id,
    refetchInterval: 5 * 60 * 1000, // 5 minutes
  });
}

export function useProductAnalytics() {
  const currentOrganization = useAuthStore((state) => state.currentOrganization);

  return useQuery({
    queryKey: ['product-analytics', currentOrganization?.company_id],
    queryFn: async (): Promise<ProductAnalytics> => {
      if (!currentOrganization?.company_id) {
        throw new Error('No organization selected');
      }

      // Get product stats
      const { data: products } = await supabase
        .from('products')
        .select(`
          id,
          name,
          current_stock,
          min_stock_level,
          cost_price,
          selling_price,
          is_active,
          category_id,
          category:product_categories(name)
        `)
        .eq('company_id', currentOrganization.company_id);

      if (!products) throw new Error('Failed to fetch products');

      const totalProducts = products.length;
      const activeProducts = products.filter(p => p.is_active).length;
      const lowStockProducts = products.filter(p => p.current_stock <= p.min_stock_level && p.current_stock > 0).length;
      const outOfStockProducts = products.filter(p => p.current_stock === 0).length;
      const totalInventoryValue = products.reduce((sum, p) => sum + (p.current_stock * p.cost_price), 0);

      // Get sales data for top selling products
      const { data: salesData } = await supabase
        .from('pos_transaction_items')
        .select(`
          product_id,
          quantity,
          line_total,
          product:products(name)
        `)
        .in('product_id', products.map(p => p.id));

      const productSales = new Map<string, { total_sold: number; revenue: number; name: string }>();
      
      salesData?.forEach((item: any) => {
        const existing = productSales.get(item.product_id) || { total_sold: 0, revenue: 0, name: item.product.name };
        existing.total_sold += item.quantity;
        existing.revenue += item.line_total;
        productSales.set(item.product_id, existing);
      });

      const topSellingProducts = Array.from(productSales.entries())
        .map(([product_id, data]) => ({ product_id, ...data }))
        .sort((a, b) => b.total_sold - a.total_sold)
        .slice(0, 10);

      // Category distribution
      const categoryCount = new Map<string, { name: string; count: number }>();
      products.forEach(product => {
        if (product.category_id && product.category?.name) {
          const existing = categoryCount.get(product.category_id) || { name: product.category.name, count: 0 };
          existing.count += 1;
          categoryCount.set(product.category_id, existing);
        }
      });

      const categoryDistribution = Array.from(categoryCount.entries())
        .map(([category_id, data]) => ({
          category_id,
          category_name: data.name,
          product_count: data.count,
          percentage: totalProducts > 0 ? (data.count / totalProducts) * 100 : 0,
        }))
        .sort((a, b) => b.product_count - a.product_count);

      return {
        total_products: totalProducts,
        active_products: activeProducts,
        low_stock_products: lowStockProducts,
        out_of_stock_products: outOfStockProducts,
        total_inventory_value: totalInventoryValue,
        top_selling_products: topSellingProducts,
        category_distribution: categoryDistribution,
      };
    },
    enabled: !!currentOrganization?.company_id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Search Products
export function useProductSearch() {
  const currentOrganization = useAuthStore((state) => state.currentOrganization);

  const searchProducts = useCallback(async (query: string, limit = 10) => {
    if (!currentOrganization?.company_id || !query.trim()) {
      return [];
    }

    const { data, error } = await supabase
      .from('products')
      .select(`
        id,
        name,
        sku,
        barcode,
        selling_price,
        current_stock,
        gst_rate,
        category:product_categories(name),
        images:product_images!inner(image_url)
      `)
      .eq('company_id', currentOrganization.company_id)
      .eq('is_active', true)
      .or(`name.ilike.%${query}%,sku.ilike.%${query}%,barcode.eq.${query}`)
      .limit(limit);

    if (error) throw error;

    return data.map(product => ({
      ...product,
      category_name: product.category?.name,
      primary_image: product.images?.[0]?.image_url,
    }));
  }, [currentOrganization?.company_id]);

  return { searchProducts };
}

// Helper function to upload product images
async function uploadProductImages(productId: string, images: File[]): Promise<void> {
  for (let i = 0; i < images.length; i++) {
    const file = images[i];
    const fileExt = file.name.split('.').pop();
    const fileName = `${productId}-${Date.now()}-${i}.${fileExt}`;
    const filePath = `products/${fileName}`;

    // Upload to Supabase storage
    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    // Get public URL
    const { data } = supabase.storage
      .from('product-images')
      .getPublicUrl(filePath);

    // Save image record
    await supabase
      .from('product_images')
      .insert({
        product_id: productId,
        image_url: data.publicUrl,
        alt_text: file.name,
        is_primary: i === 0, // First image is primary
        sort_order: i,
      });
  }
}
