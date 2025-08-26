import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    const { user_id, org_name } = await req.json()

    if (!user_id || !org_name) {
      throw new Error('user_id and org_name are required')
    }

    // Create organization
    const { data: org, error: orgError } = await supabaseClient
      .from('organizations')
      .insert([
        {
          name: org_name,
          plan: 'trial',
        }
      ])
      .select()
      .single()

    if (orgError) throw orgError

    // Create membership with owner role
    const { error: membershipError } = await supabaseClient
      .from('memberships')
      .insert([
        {
          org_id: org.id,
          user_id: user_id,
          role: 'owner',
        }
      ])

    if (membershipError) throw membershipError

    // Create default categories
    const defaultCategories = [
      { org_id: org.id, name: 'Fertilizers', description: 'NPK and organic fertilizers' },
      { org_id: org.id, name: 'Pesticides', description: 'Insecticides and herbicides' },
      { org_id: org.id, name: 'Seeds', description: 'Crop and vegetable seeds' },
      { org_id: org.id, name: 'Tools', description: 'Agricultural tools and equipment' },
    ]

    const { error: categoriesError } = await supabaseClient
      .from('categories')
      .insert(defaultCategories)

    if (categoriesError) throw categoriesError

    return new Response(
      JSON.stringify({ 
        success: true, 
        organization: org,
        message: 'Organization created successfully' 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )
  }
})
