import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/auth';
import { 
  ProductCategory, 
  ProductCategoryInsert, 
  ProductCategoryUpdate,
  CategoryFormData 
} from '../types/enhanced-products';

export function useCategories() {
  const currentOrganization = useAuthStore((state) => state.currentOrganization);

  return useQuery({
    queryKey: ['categories', currentOrganization?.company_id],
    queryFn: async (): Promise<ProductCategory[]> => {
      if (!currentOrganization?.company_id) {
        throw new Error('No organization selected');
      }

      const { data, error } = await supabase
        .from('product_categories')
        .select('*')
        .eq('company_id', currentOrganization.company_id)
        .order('name');

      if (error) throw error;
      return data || [];
    },
    enabled: !!currentOrganization?.company_id,
  });
}

export function useCategory(id: string) {
  return useQuery({
    queryKey: ['category', id],
    queryFn: async (): Promise<ProductCategory> => {
      const { data, error } = await supabase
        .from('product_categories')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  const currentOrganization = useAuthStore((state) => state.currentOrganization);

  return useMutation({
    mutationFn: async (categoryData: CategoryFormData): Promise<ProductCategory> => {
      if (!currentOrganization?.company_id) {
        throw new Error('No organization selected');
      }

      const { data, error } = await supabase
        .from('product_categories')
        .insert({
          ...categoryData,
          company_id: currentOrganization.company_id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<CategoryFormData> }): Promise<ProductCategory> => {
      const { data: category, error } = await supabase
        .from('product_categories')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return category;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['category', variables.id] });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const { error } = await supabase
        .from('product_categories')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}
