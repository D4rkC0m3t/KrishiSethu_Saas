import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 2,
    },
  },
})

// Company-scoped query helper (for the existing schema)
export const q = (companyId: string) => ({
  // Use type assertion to work with dynamic table names
  from: (table: string) => (supabase as any).from(table).select().eq('company_id', companyId),
  insert: (table: string) => (supabase as any).from(table).insert,
  update: (table: string) => (supabase as any).from(table).update,
  delete: (table: string) => (supabase as any).from(table).delete().eq('company_id', companyId),
})
