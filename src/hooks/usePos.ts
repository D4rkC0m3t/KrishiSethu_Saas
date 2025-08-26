import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/auth';
import { 
  Cart, 
  CartItem, 
  PosTransaction, 
  PosTransactionWithItems,
  PosTransactionInsert,
  PaymentMethod,
  SalesAnalytics,
  Product
} from '../types/enhanced-products';

// Cart Management Hook
export function useCart() {
  const [cart, setCart] = useState<Cart>({
    items: [],
    customer_id: undefined,
    subtotal: 0,
    total_discount: 0,
    total_gst: 0,
    total_amount: 0,
  });

  const addToCart = useCallback((product: Product, quantity = 1) => {
    setCart(prevCart => {
      const existingItemIndex = prevCart.items.findIndex(item => item.product_id === product.id);
      
      let newItems: CartItem[];
      
      if (existingItemIndex >= 0) {
        // Update existing item
        newItems = [...prevCart.items];
        const existingItem = newItems[existingItemIndex];
        const newQuantity = Math.min(existingItem.quantity + quantity, product.current_stock);
        
        newItems[existingItemIndex] = {
          ...existingItem,
          quantity: newQuantity,
          line_total: calculateLineTotal(existingItem.unit_price, newQuantity, existingItem.discount_percentage, existingItem.gst_rate),
          gst_amount: calculateGstAmount(existingItem.unit_price, newQuantity, existingItem.discount_percentage, existingItem.gst_rate),
        };
      } else {
        // Add new item
        const unitPrice = product.selling_price;
        const discountPercentage = product.discount_percentage || 0;
        const gstRate = product.gst_rate || 18;
        const actualQuantity = Math.min(quantity, product.current_stock);
        
        const newItem: CartItem = {
          product_id: product.id,
          product_name: product.name,
          product_sku: product.sku || undefined,
          unit_price: unitPrice,
          quantity: actualQuantity,
          discount_percentage: discountPercentage,
          discount_amount: calculateDiscountAmount(unitPrice, actualQuantity, discountPercentage),
          gst_rate: gstRate,
          gst_amount: calculateGstAmount(unitPrice, actualQuantity, discountPercentage, gstRate),
          line_total: calculateLineTotal(unitPrice, actualQuantity, discountPercentage, gstRate),
          stock_available: product.current_stock,
        };
        
        newItems = [...prevCart.items, newItem];
      }
      
      return calculateCartTotals({ ...prevCart, items: newItems });
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart(prevCart => {
      const newItems = prevCart.items.filter(item => item.product_id !== productId);
      return calculateCartTotals({ ...prevCart, items: newItems });
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setCart(prevCart => {
      const newItems = prevCart.items.map(item => {
        if (item.product_id === productId) {
          const newQuantity = Math.max(0, Math.min(quantity, item.stock_available));
          if (newQuantity === 0) return null;
          
          return {
            ...item,
            quantity: newQuantity,
            discount_amount: calculateDiscountAmount(item.unit_price, newQuantity, item.discount_percentage),
            gst_amount: calculateGstAmount(item.unit_price, newQuantity, item.discount_percentage, item.gst_rate),
            line_total: calculateLineTotal(item.unit_price, newQuantity, item.discount_percentage, item.gst_rate),
          };
        }
        return item;
      }).filter(Boolean) as CartItem[];
      
      return calculateCartTotals({ ...prevCart, items: newItems });
    });
  }, []);

  const updateDiscount = useCallback((productId: string, discountPercentage: number) => {
    setCart(prevCart => {
      const newItems = prevCart.items.map(item => {
        if (item.product_id === productId) {
          const newDiscountPercentage = Math.max(0, Math.min(discountPercentage, 100));
          return {
            ...item,
            discount_percentage: newDiscountPercentage,
            discount_amount: calculateDiscountAmount(item.unit_price, item.quantity, newDiscountPercentage),
            gst_amount: calculateGstAmount(item.unit_price, item.quantity, newDiscountPercentage, item.gst_rate),
            line_total: calculateLineTotal(item.unit_price, item.quantity, newDiscountPercentage, item.gst_rate),
          };
        }
        return item;
      });
      
      return calculateCartTotals({ ...prevCart, items: newItems });
    });
  }, []);

  const setCustomer = useCallback((customerId?: string) => {
    setCart(prevCart => ({ ...prevCart, customer_id: customerId }));
  }, []);

  const clearCart = useCallback(() => {
    setCart({
      items: [],
      customer_id: undefined,
      subtotal: 0,
      total_discount: 0,
      total_gst: 0,
      total_amount: 0,
    });
  }, []);

  const getItemCount = useCallback(() => {
    return cart.items.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart.items]);

  return {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    updateDiscount,
    setCustomer,
    clearCart,
    getItemCount,
  };
}

// POS Transaction Hooks
export function useCreatePosTransaction() {
  const queryClient = useQueryClient();
  const currentOrganization = useAuthStore((state) => state.currentOrganization);

  return useMutation({
    mutationFn: async (transactionData: {
      cart: Cart;
      paymentMethod: PaymentMethod;
      paidAmount: number;
      notes?: string;
    }): Promise<PosTransactionWithItems> => {
      if (!currentOrganization?.company_id) {
        throw new Error('No organization selected');
      }

      const { cart, paymentMethod, paidAmount, notes } = transactionData;
      
      if (cart.items.length === 0) {
        throw new Error('Cart is empty');
      }

      if (paidAmount < cart.total_amount) {
        throw new Error('Insufficient payment amount');
      }

      const changeAmount = paidAmount - cart.total_amount;

      // Generate transaction number
      const { data: transactionNumber } = await supabase.rpc('generate_transaction_number', {
        company_uuid: currentOrganization.company_id
      });

      // Create transaction
      const transactionPayload: PosTransactionInsert = {
        company_id: currentOrganization.company_id,
        customer_id: cart.customer_id,
        transaction_number: transactionNumber,
        subtotal: cart.subtotal,
        discount_amount: cart.total_discount,
        tax_amount: cart.total_gst,
        total_amount: cart.total_amount,
        paid_amount: paidAmount,
        change_amount: changeAmount,
        payment_method: paymentMethod,
        payment_status: 'completed',
        transaction_status: 'completed',
        cashier_id: currentOrganization.user_id,
        notes,
      };

      const { data: transaction, error: transactionError } = await supabase
        .from('pos_transactions')
        .insert(transactionPayload)
        .select()
        .single();

      if (transactionError) throw transactionError;

      // Create transaction items and update inventory
      for (const item of cart.items) {
        // Create transaction item
        await supabase
          .from('pos_transaction_items')
          .insert({
            transaction_id: transaction.id,
            product_id: item.product_id,
            product_name: item.product_name,
            product_sku: item.product_sku,
            quantity: item.quantity,
            unit_price: item.unit_price,
            discount_percentage: item.discount_percentage,
            discount_amount: item.discount_amount,
            gst_rate: item.gst_rate,
            gst_amount: item.gst_amount,
            line_total: item.line_total,
          });

        // Get current product stock
        const { data: product } = await supabase
          .from('products')
          .select('current_stock, cost_price')
          .eq('id', item.product_id)
          .single();

        if (product) {
          const newStock = Math.max(0, product.current_stock - item.quantity);
          
          // Create inventory transaction
          await supabase
            .from('inventory_transactions')
            .insert({
              company_id: currentOrganization.company_id,
              product_id: item.product_id,
              transaction_type: 'sale',
              quantity: -item.quantity,
              previous_stock: product.current_stock,
              new_stock: newStock,
              unit_cost: product.cost_price,
              total_value: product.cost_price * item.quantity,
              reference_type: 'pos_transaction',
              reference_id: transaction.id,
              notes: `Sale via POS - ${transaction.transaction_number}`,
              created_by: currentOrganization.user_id,
            });
        }
      }

      // Fetch complete transaction with items
      const { data: completeTransaction } = await supabase
        .from('pos_transactions')
        .select(`
          *,
          items:pos_transaction_items(*),
          customer:customers(*)
        `)
        .eq('id', transaction.id)
        .single();

      return completeTransaction;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['pos-transactions'] });
      queryClient.invalidateQueries({ queryKey: ['sales-analytics'] });
      queryClient.invalidateQueries({ queryKey: ['stock-alerts'] });
    },
  });
}

export function usePosTransactions(page = 1, perPage = 20) {
  const currentOrganization = useAuthStore((state) => state.currentOrganization);

  return useQuery({
    queryKey: ['pos-transactions', currentOrganization?.company_id, page, perPage],
    queryFn: async (): Promise<{ data: PosTransactionWithItems[]; count: number }> => {
      if (!currentOrganization?.company_id) {
        throw new Error('No organization selected');
      }

      const offset = (page - 1) * perPage;

      const { data, error, count } = await supabase
        .from('pos_transactions')
        .select(`
          *,
          items:pos_transaction_items(
            *,
            product:products(name, sku)
          ),
          customer:customers(name, phone)
        `, { count: 'exact' })
        .eq('company_id', currentOrganization.company_id)
        .order('created_at', { ascending: false })
        .range(offset, offset + perPage - 1);

      if (error) throw error;

      return {
        data: data || [],
        count: count || 0,
      };
    },
    enabled: !!currentOrganization?.company_id,
  });
}

export function usePosTransaction(id: string) {
  return useQuery({
    queryKey: ['pos-transaction', id],
    queryFn: async (): Promise<PosTransactionWithItems> => {
      const { data, error } = await supabase
        .from('pos_transactions')
        .select(`
          *,
          items:pos_transaction_items(
            *,
            product:products(name, sku, category:product_categories(name))
          ),
          customer:customers(*)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

// Sales Analytics
export function useSalesAnalytics() {
  const currentOrganization = useAuthStore((state) => state.currentOrganization);

  return useQuery({
    queryKey: ['sales-analytics', currentOrganization?.company_id],
    queryFn: async (): Promise<SalesAnalytics> => {
      if (!currentOrganization?.company_id) {
        throw new Error('No organization selected');
      }

      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const startOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);

      // Get transactions for analytics
      const { data: transactions } = await supabase
        .from('pos_transactions')
        .select('*')
        .eq('company_id', currentOrganization.company_id)
        .eq('transaction_status', 'completed')
        .gte('created_at', startOfLastMonth.toISOString());

      if (!transactions) throw new Error('Failed to fetch transactions');

      // Calculate metrics
      const todayTransactions = transactions.filter(t => 
        new Date(t.created_at).toDateString() === today.toDateString()
      );
      const yesterdayTransactions = transactions.filter(t => 
        new Date(t.created_at).toDateString() === yesterday.toDateString()
      );
      const thisMonthTransactions = transactions.filter(t => 
        new Date(t.created_at) >= startOfMonth
      );
      const lastMonthTransactions = transactions.filter(t => {
        const date = new Date(t.created_at);
        return date >= startOfLastMonth && date <= endOfLastMonth;
      });

      const todaySales = todayTransactions.reduce((sum, t) => sum + Number(t.total_amount), 0);
      const yesterdaySales = yesterdayTransactions.reduce((sum, t) => sum + Number(t.total_amount), 0);
      const thisMonthSales = thisMonthTransactions.reduce((sum, t) => sum + Number(t.total_amount), 0);
      const lastMonthSales = lastMonthTransactions.reduce((sum, t) => sum + Number(t.total_amount), 0);

      const totalTransactions = transactions.length;
      const averageTransactionValue = totalTransactions > 0 
        ? transactions.reduce((sum, t) => sum + Number(t.total_amount), 0) / totalTransactions 
        : 0;

      // Payment method distribution
      const paymentMethods = new Map<PaymentMethod, { count: number; total: number }>();
      transactions.forEach(t => {
        const existing = paymentMethods.get(t.payment_method) || { count: 0, total: 0 };
        existing.count += 1;
        existing.total += Number(t.total_amount);
        paymentMethods.set(t.payment_method, existing);
      });

      const totalAmount = transactions.reduce((sum, t) => sum + Number(t.total_amount), 0);
      const paymentMethodDistribution = Array.from(paymentMethods.entries()).map(([method, data]) => ({
        payment_method: method,
        count: data.count,
        total_amount: data.total,
        percentage: totalAmount > 0 ? (data.total / totalAmount) * 100 : 0,
      }));

      // Hourly sales for today
      const hourlyData = new Array(24).fill(0).map((_, hour) => ({
        hour,
        transactions: 0,
        revenue: 0,
      }));

      todayTransactions.forEach(t => {
        const hour = new Date(t.created_at).getHours();
        hourlyData[hour].transactions += 1;
        hourlyData[hour].revenue += Number(t.total_amount);
      });

      return {
        today_sales: todaySales,
        yesterday_sales: yesterdaySales,
        this_month_sales: thisMonthSales,
        last_month_sales: lastMonthSales,
        total_transactions: totalTransactions,
        average_transaction_value: averageTransactionValue,
        payment_method_distribution: paymentMethodDistribution,
        hourly_sales: hourlyData,
      };
    },
    enabled: !!currentOrganization?.company_id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Helper functions
function calculateDiscountAmount(unitPrice: number, quantity: number, discountPercentage: number): number {
  return (unitPrice * quantity * discountPercentage) / 100;
}

function calculateGstAmount(unitPrice: number, quantity: number, discountPercentage: number, gstRate: number): number {
  const subtotal = unitPrice * quantity;
  const discountAmount = (subtotal * discountPercentage) / 100;
  const taxableAmount = subtotal - discountAmount;
  return (taxableAmount * gstRate) / 100;
}

function calculateLineTotal(unitPrice: number, quantity: number, discountPercentage: number, gstRate: number): number {
  const subtotal = unitPrice * quantity;
  const discountAmount = (subtotal * discountPercentage) / 100;
  const taxableAmount = subtotal - discountAmount;
  const gstAmount = (taxableAmount * gstRate) / 100;
  return taxableAmount + gstAmount;
}

function calculateCartTotals(cart: Cart): Cart {
  const subtotal = cart.items.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);
  const totalDiscount = cart.items.reduce((sum, item) => sum + item.discount_amount, 0);
  const totalGst = cart.items.reduce((sum, item) => sum + item.gst_amount, 0);
  const totalAmount = cart.items.reduce((sum, item) => sum + item.line_total, 0);

  return {
    ...cart,
    subtotal,
    total_discount: totalDiscount,
    total_gst: totalGst,
    total_amount: totalAmount,
  };
}
