import supabase from './client'

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  DEPOSIT_PAID: 'deposit_paid',
  FULLY_PAID: 'fully_paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
}

export const PAYMENT_METHOD = {
  GCASH: 'gcash',
  DRAGONPAY: 'dragonpay',
  CASH: 'cash',
}

// ─── Create Transaction ───────────────────────────────────────────────────────
export async function createTransaction(transactionData) {
  const { data, error } = await supabase
    .from('transactions')
    .insert([transactionData])
    .select()
    .single()
  if (error) throw error
  return data
}

// ─── Get All Transactions (Manager) ──────────────────────────────────────────
export async function getAllTransactions(filters = {}) {
  let query = supabase
    .from('transactions')
    .select('*, clients(name, email), appointments(date, time)')
    .order('created_at', { ascending: false })

  if (filters.status) query = query.eq('status', filters.status)
  if (filters.payment_method) query = query.eq('payment_method', filters.payment_method)

  const { data, error } = await query
  if (error) throw error
  return data
}

// ─── Get Client Transactions ──────────────────────────────────────────────────
export async function getClientTransactions(clientId) {
  const { data, error } = await supabase
    .from('transactions')
    .select('*, appointments(date, time, artists(name))')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

// ─── Update Transaction Status (webhook callback) ─────────────────────────────
export async function updateTransactionStatus(transactionId, status) {
  const { data, error } = await supabase
    .from('transactions')
    .update({ status })
    .eq('transaction_id', transactionId)
    .select()
    .single()
  if (error) throw error
  return data
}

// ─── Record Final Payment ─────────────────────────────────────────────────────
export async function recordFinalPayment({ client_id, appointment_id, amount, payment_method }) {
  return createTransaction({
    client_id,
    appointment_id,
    amount,
    payment_method,
    status: PAYMENT_STATUS.FULLY_PAID,
  })
}

// ─── Revenue Report ───────────────────────────────────────────────────────────
export async function getRevenueByPeriod(startDate, endDate) {
  const { data, error } = await supabase
    .from('transactions')
    .select('amount, created_at, payment_method')
    .in('status', [PAYMENT_STATUS.DEPOSIT_PAID, PAYMENT_STATUS.FULLY_PAID])
    .gte('created_at', startDate)
    .lte('created_at', endDate)
  if (error) throw error
  return data
}
