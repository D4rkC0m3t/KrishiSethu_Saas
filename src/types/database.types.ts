export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      brands: {
        Row: {
          company_id: string
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          logo_url: string | null
          name: string
          updated_at: string | null
        }
        Insert: {
          company_id: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name: string
          updated_at?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "brands_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          company_id: string
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          parent_id: string | null
          updated_at: string | null
        }
        Insert: {
          company_id: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          parent_id?: string | null
          updated_at?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          parent_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          address: string | null
          city: string | null
          country: string | null
          created_at: string | null
          currency: string | null
          description: string | null
          email: string | null
          established_date: string | null
          gst_number: string | null
          id: string
          is_active: boolean | null
          logo_url: string | null
          name: string
          owner_id: string | null
          pan_number: string | null
          phone: string | null
          pincode: string | null
          plan_type: string | null
          state: string | null
          subscription_status: string | null
          timezone: string | null
          trade_license: string | null
          trial_ends_at: string | null
          type: string | null
          updated_at: string | null
          website: string | null
        }
        Insert: {
          address?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          email?: string | null
          established_date?: string | null
          gst_number?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name: string
          owner_id?: string | null
          pan_number?: string | null
          phone?: string | null
          pincode?: string | null
          plan_type?: string | null
          state?: string | null
          subscription_status?: string | null
          timezone?: string | null
          trade_license?: string | null
          trial_ends_at?: string | null
          type?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          email?: string | null
          established_date?: string | null
          gst_number?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name?: string
          owner_id?: string | null
          pan_number?: string | null
          phone?: string | null
          pincode?: string | null
          plan_type?: string | null
          state?: string | null
          subscription_status?: string | null
          timezone?: string | null
          trade_license?: string | null
          trial_ends_at?: string | null
          type?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      customers: {
        Row: {
          address: string | null
          business_name: string | null
          city: string | null
          company_id: string
          created_at: string | null
          credit_limit: number | null
          current_balance: number | null
          customer_type: string | null
          discount_percentage: number | null
          email: string | null
          gst_number: string | null
          id: string
          is_active: boolean | null
          last_purchase_date: string | null
          loyalty_points: number | null
          name: string
          payment_terms: number | null
          phone: string | null
          pincode: string | null
          preferred_payment_method: string | null
          state: string | null
          total_purchases: number | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          business_name?: string | null
          city?: string | null
          company_id: string
          created_at?: string | null
          credit_limit?: number | null
          current_balance?: number | null
          customer_type?: string | null
          discount_percentage?: number | null
          email?: string | null
          gst_number?: string | null
          id?: string
          is_active?: boolean | null
          last_purchase_date?: string | null
          loyalty_points?: number | null
          name: string
          payment_terms?: number | null
          phone?: string | null
          pincode?: string | null
          preferred_payment_method?: string | null
          state?: string | null
          total_purchases?: number | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          business_name?: string | null
          city?: string | null
          company_id?: string
          created_at?: string | null
          credit_limit?: number | null
          current_balance?: number | null
          customer_type?: string | null
          discount_percentage?: number | null
          email?: string | null
          gst_number?: string | null
          id?: string
          is_active?: boolean | null
          last_purchase_date?: string | null
          loyalty_points?: number | null
          name?: string
          payment_terms?: number | null
          phone?: string | null
          pincode?: string | null
          preferred_payment_method?: string | null
          state?: string | null
          total_purchases?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          barcode: string | null
          batch_no: string | null
          brand_id: string | null
          category_id: string | null
          company_id: string
          created_at: string | null
          description: string | null
          dimensions: Json | null
          expiry_date: string | null
          gst_rate: number | null
          hsn_code: string | null
          id: string
          image_urls: string[] | null
          is_active: boolean | null
          manufacturing_date: string | null
          min_stock_level: number | null
          mrp: number | null
          name: string
          purchase_price: number | null
          quantity: number
          reorder_level: number | null
          reorder_quantity: number | null
          sale_price: number
          sku: string | null
          status: string | null
          supplier_id: string | null
          unit: string | null
          updated_at: string | null
          weight: number | null
        }
        Insert: {
          barcode?: string | null
          batch_no?: string | null
          brand_id?: string | null
          category_id?: string | null
          company_id: string
          created_at?: string | null
          description?: string | null
          dimensions?: Json | null
          expiry_date?: string | null
          gst_rate?: number | null
          hsn_code?: string | null
          id?: string
          image_urls?: string[] | null
          is_active?: boolean | null
          manufacturing_date?: string | null
          min_stock_level?: number | null
          mrp?: number | null
          name: string
          purchase_price?: number | null
          quantity?: number
          reorder_level?: number | null
          reorder_quantity?: number | null
          sale_price: number
          sku?: string | null
          status?: string | null
          supplier_id?: string | null
          unit?: string | null
          updated_at?: string | null
          weight?: number | null
        }
        Update: {
          barcode?: string | null
          batch_no?: string | null
          brand_id?: string | null
          category_id?: string | null
          company_id?: string
          created_at?: string | null
          description?: string | null
          dimensions?: Json | null
          expiry_date?: string | null
          gst_rate?: number | null
          hsn_code?: string | null
          id?: string
          image_urls?: string[] | null
          is_active?: boolean | null
          manufacturing_date?: string | null
          min_stock_level?: number | null
          mrp?: number | null
          name?: string
          purchase_price?: number | null
          quantity?: number
          reorder_level?: number | null
          reorder_quantity?: number | null
          sale_price?: number
          sku?: string | null
          status?: string | null
          supplier_id?: string | null
          unit?: string | null
          updated_at?: string | null
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string | null
          average_delivery_days: number | null
          city: string | null
          company_id: string
          contact_person: string | null
          created_at: string | null
          credit_period: number | null
          current_balance: number | null
          email: string | null
          gst_number: string | null
          id: string
          is_active: boolean | null
          last_purchase_date: string | null
          name: string
          pan_number: string | null
          phone: string | null
          pincode: string | null
          quality_rating: number | null
          state: string | null
          total_purchases: number | null
          trade_license: string | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          average_delivery_days?: number | null
          city?: string | null
          company_id: string
          contact_person?: string | null
          created_at?: string | null
          credit_period?: number | null
          current_balance?: number | null
          email?: string | null
          gst_number?: string | null
          id?: string
          is_active?: boolean | null
          last_purchase_date?: string | null
          name: string
          pan_number?: string | null
          phone?: string | null
          pincode?: string | null
          quality_rating?: number | null
          state?: string | null
          total_purchases?: number | null
          trade_license?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          average_delivery_days?: number | null
          city?: string | null
          company_id?: string
          contact_person?: string | null
          created_at?: string | null
          credit_period?: number | null
          current_balance?: number | null
          email?: string | null
          gst_number?: string | null
          id?: string
          is_active?: boolean | null
          last_purchase_date?: string | null
          name?: string
          pan_number?: string | null
          phone?: string | null
          pincode?: string | null
          quality_rating?: number | null
          state?: string | null
          total_purchases?: number | null
          trade_license?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      user_profiles: {
        Row: {
          avatar_url: string | null
          company_id: string | null
          created_at: string | null
          email: string
          firstname: string
          id: string
          is_active: boolean | null
          is_trial_active: boolean | null
          last_login_at: string | null
          lastname: string
          permissions: Json | null
          phone: string | null
          preferences: Json | null
          role: string | null
          trial_ends_at: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          company_id?: string | null
          created_at?: string | null
          email: string
          firstname: string
          id: string
          is_active?: boolean | null
          is_trial_active?: boolean | null
          last_login_at?: string | null
          lastname: string
          permissions?: Json | null
          phone?: string | null
          preferences?: Json | null
          role?: string | null
          trial_ends_at?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          company_id?: string | null
          created_at?: string | null
          email?: string
          firstname?: string
          id?: string
          is_active?: boolean | null
          is_trial_active?: boolean | null
          last_login_at?: string | null
          lastname?: string
          permissions?: Json | null
          phone?: string | null
          preferences?: Json | null
          role?: string | null
          trial_ends_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_profiles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      gtrgm_compress: {
        Args: { "": unknown }
        Returns: unknown
      }
      gtrgm_decompress: {
        Args: { "": unknown }
        Returns: unknown
      }
      gtrgm_in: {
        Args: { "": unknown }
        Returns: unknown
      }
      gtrgm_options: {
        Args: { "": unknown }
        Returns: undefined
      }
      gtrgm_out: {
        Args: { "": unknown }
        Returns: unknown
      }
      set_limit: {
        Args: { "": number }
        Returns: number
      }
      show_limit: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      show_trgm: {
        Args: { "": string }
        Returns: string[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
