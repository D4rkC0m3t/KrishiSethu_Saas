import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/auth';
import { 
  Customer, 
  CustomerInsert, 
  CustomerUpdate,
  CustomerFormData,
  CustomerFilters,
  CustomerSearchResult
} from '../types/enhanced-products';

export function useCustomers(filters: CustomerFilters = {}) {
  const currentOrganization = useAuthStore((state) => state.currentOrganization);

  return useQuery({
    queryKey: ['customers', currentOrganization?.company_id, filters],
    queryFn: async (): Promise<Customer[]> => {
      if (!currentOrganization?.company_id) {
        throw new Error('No organization selected');
      }

      let query = supabase
        .from('customers')
        .select('*')
        .eq('company_id', currentOrganization.company_id)
        .order('name');

      // Apply filters
      if (filters.customer_type) {
        query = query.eq('customer_type', filters.customer_type);
      }

      if (filters.is_active !== undefined) {
        query = query.eq('is_active', filters.is_active);
      }

      if (filters.search) {
        query = query.or(`name.ilike.%${filters.search}%,phone.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);
      }

      if (filters.city) {
        query = query.eq('city', filters.city);
      }

      if (filters.state) {
        query = query.eq('state', filters.state);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data || [];
    },
    enabled: !!currentOrganization?.company_id,
  });
}

export function useCustomer(id: string) {
  return useQuery({
    queryKey: ['customer', id],
    queryFn: async (): Promise<Customer> => {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();
  const currentOrganization = useAuthStore((state) => state.currentOrganization);

  return useMutation({
    mutationFn: async (customerData: CustomerFormData): Promise<Customer> => {
      if (!currentOrganization?.company_id) {
        throw new Error('No organization selected');
      }

      const { data, error } = await supabase
        .from('customers')
        .insert({
          ...customerData,
          company_id: currentOrganization.company_id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<CustomerFormData> }): Promise<Customer> => {
      const { data: customer, error } = await supabase
        .from('customers')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return customer;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customer', variables.id] });
    },
  });
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const { error } = await supabase
        .from('customers')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
}

// Customer Search for POS
export function useCustomerSearch() {
  const currentOrganization = useAuthStore((state) => state.currentOrganization);

  const searchCustomers = useCallback(async (query: string, limit = 10): Promise<CustomerSearchResult[]> => {
    if (!currentOrganization?.company_id || !query.trim()) {
      return [];
    }

    const { data, error } = await supabase
      .from('customers')
      .select('id, name, phone, email, outstanding_balance, customer_type')
      .eq('company_id', currentOrganization.company_id)
      .eq('is_active', true)
      .or(`name.ilike.%${query}%,phone.ilike.%${query}%,email.ilike.%${query}%`)
      .limit(limit);

    if (error) throw error;
    return data || [];
  }, [currentOrganization?.company_id]);

  return { searchCustomers };
}

// Walk-in customer (default)
export function useCreateWalkInCustomer() {
  const queryClient = useQueryClient();
  const currentOrganization = useAuthStore((state) => state.currentOrganization);

  return useMutation({
    mutationFn: async (): Promise<Customer> => {
      if (!currentOrganization?.company_id) {
        throw new Error('No organization selected');
      }

      // Check if walk-in customer already exists
      const { data: existingCustomer } = await supabase
        .from('customers')
        .select('*')
        .eq('company_id', currentOrganization.company_id)
        .eq('name', 'Walk-in Customer')
        .single();

      if (existingCustomer) {
        return existingCustomer;
      }

      // Create walk-in customer
      const { data, error } = await supabase
        .from('customers')
        .insert({
          company_id: currentOrganization.company_id,
          name: 'Walk-in Customer',
          customer_type: 'retail',
          credit_limit: 0,
          is_active: true,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
}
