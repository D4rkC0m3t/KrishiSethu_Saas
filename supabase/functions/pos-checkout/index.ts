import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface SaleItem {
  product_id: string
  quantity: number
  unit_price: number
  gst_rate: number
}

interface CheckoutRequest {
  org_id: string
  customer_id?: string
  items: SaleItem[]
  payment_method: string
  discount_amount?: number
  discount_percentage?: number
  notes?: string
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

    const {
      org_id,
      customer_id,
      items,
      payment_method,
      discount_amount = 0,
      discount_percentage = 0,
      notes
    }: CheckoutRequest = await req.json()

    if (!org_id || !items || items.length === 0) {
      throw new Error('org_id and items are required')
    }

    // Get user from JWT
    const { data: { user } } = await supabaseClient.auth.getUser()
    if (!user) throw new Error('User not authenticated')

    // Start transaction
    const { data: sale, error: saleError } = await supabaseClient
      .rpc('process_pos_checkout', {
        p_org_id: org_id,
        p_customer_id: customer_id,
        p_items: items,
        p_payment_method: payment_method,
        p_discount_amount: discount_amount,
        p_discount_percentage: discount_percentage,
        p_notes: notes,
        p_created_by: user.id
      })

    if (saleError) throw saleError

    return new Response(
      JSON.stringify({ 
        success: true, 
        sale,
        message: 'Sale completed successfully' 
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

// This would typically be implemented as a PostgreSQL function
// for atomic transaction handling, but showing the structure here
async function processCheckout(
  supabaseClient: any,
  orgId: string,
  customerId: string | undefined,
  items: SaleItem[],
  paymentMethod: string,
  discountAmount: number,
  discountPercentage: number,
  notes: string | undefined,
  userId: string
) {
  // 1. Validate stock availability
  for (const item of items) {
    const { data: product, error } = await supabaseClient
      .from('products')
      .select('stock')
      .eq('id', item.product_id)
      .eq('org_id', orgId)
      .single()

    if (error) throw new Error(`Product not found: ${item.product_id}`)
    if (product.stock < item.quantity) {
      throw new Error(`Insufficient stock for product ${item.product_id}`)
    }
  }

  // 2. Calculate totals
  const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0)
  const discountAmountFinal = discountPercentage > 0 
    ? (subtotal * discountPercentage / 100) 
    : discountAmount
  const taxAmount = items.reduce((sum, item) => {
    const lineTotal = (item.quantity * item.unit_price)
    return sum + (lineTotal * item.gst_rate / 100)
  }, 0)
  const grandTotal = subtotal - discountAmountFinal + taxAmount

  // 3. Generate invoice number
  const invoiceNo = `INV-${Date.now()}`

  // 4. Create sale record
  const { data: newSale, error: saleError } = await supabaseClient
    .from('sales')
    .insert([{
      org_id: orgId,
      customer_id: customerId,
      invoice_no: invoiceNo,
      status: 'completed',
      subtotal,
      discount_amount: discountAmountFinal,
      discount_percentage,
      tax_amount: taxAmount,
      grand_total: grandTotal,
      paid_amount: grandTotal, // Assuming full payment
      payment_method: paymentMethod,
      payment_status: 'paid',
      notes,
      created_by: userId
    }])
    .select()
    .single()

  if (saleError) throw saleError

  // 5. Create sale items and update stock
  for (const item of items) {
    const lineTotal = (item.quantity * item.unit_price)
    const taxAmount = lineTotal * item.gst_rate / 100

    // Insert sale item
    const { error: itemError } = await supabaseClient
      .from('sale_items')
      .insert([{
        org_id: orgId,
        sale_id: newSale.id,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        gst_rate: item.gst_rate,
        tax_amount: taxAmount,
        line_total: lineTotal
      }])

    if (itemError) throw itemError

    // Update product stock
    const { error: stockError } = await supabaseClient
      .from('products')
      .update({ stock: supabaseClient.rpc('decrement_stock', { amount: item.quantity }) })
      .eq('id', item.product_id)
      .eq('org_id', orgId)

    if (stockError) throw stockError
  }

  return newSale
}
