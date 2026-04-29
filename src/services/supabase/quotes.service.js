import supabase from './client'

// Quote status enum
export const QUOTE_STATUS = {
  PENDING: 'pending',
  QUOTED: 'quoted',
  ACCEPTED: 'accepted',
  DECLINED: 'declined',
  EXPIRED: 'expired',
}

// ─── Submit Inquiry (Client) ──────────────────────────────────────────────────
export async function submitInquiry(inquiryData) {
  const { data, error } = await supabase
    .from('quotes')
    .insert([{ ...inquiryData, status: QUOTE_STATUS.PENDING }])
    .select()
    .single()
  if (error) throw error
  return data
}

// ─── Get All Quotes (Manager) ─────────────────────────────────────────────────
export async function getAllQuotes(filters = {}) {
  let query = supabase
    .from('quotes')
    .select('*, clients(name, email, phone), artists(name, specialty)')
    .order('created_at', { ascending: false })

  if (filters.status) query = query.eq('status', filters.status)
  if (filters.artist_id) query = query.eq('artist_id', filters.artist_id)

  const { data, error } = await query
  if (error) throw error
  return data
}

// ─── Get Client's Quotes (Client) ────────────────────────────────────────────
export async function getClientQuotes(clientId) {
  const { data, error } = await supabase
    .from('quotes')
    .select('*, artists(name, specialty)')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

// ─── Get Quote by ID ──────────────────────────────────────────────────────────
export async function getQuoteById(id) {
  const { data, error } = await supabase
    .from('quotes')
    .select('*, clients(name, email, phone), artists(name, specialty)')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

// ─── Manager Sends Quote ──────────────────────────────────────────────────────
export async function sendQuote(id, { quoted_price, deposit_amount }) {
  const expiresAt = new Date()
  expiresAt.setHours(expiresAt.getHours() + parseInt(import.meta.env.QUOTE_EXPIRY_HOURS || 72))

  const { data, error } = await supabase
    .from('quotes')
    .update({
      quoted_price,
      deposit_amount,
      status: QUOTE_STATUS.QUOTED,
      expires_at: expiresAt.toISOString(),
    })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

// ─── Client Accepts Quote ─────────────────────────────────────────────────────
export async function acceptQuote(id) {
  const { data, error } = await supabase
    .from('quotes')
    .update({ status: QUOTE_STATUS.ACCEPTED })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

// ─── Client Accepts Quote After Successful Deposit (BR-1) ─────────────────────
export async function acceptQuoteAfterSuccessfulDeposit({ quoteId, clientId, paymentTransactionId }) {
  const { data: quote, error: quoteError } = await supabase
    .from('quotes')
    .select('id, client_id, status, appointment_id, quoted_price')
    .eq('id', quoteId)
    .single()

  if (quoteError) {
    throw new Error(`Failed to load quote: ${quoteError.message}`)
  }

  if (!quote) {
    throw new Error('Quote not found.')
  }

  if (quote.client_id !== clientId) {
    throw new Error('Quote does not belong to this client.')
  }

  if (quote.status !== QUOTE_STATUS.QUOTED) {
    throw new Error('Only quoted requests can be accepted.')
  }

  if (quote.appointment_id) {
    throw new Error('Quote is already linked to an appointment.')
  }

  const { data: transaction, error: transactionError } = await supabase
    .from('transactions')
    .select('id, client_id, appointment_id, status')
    .eq('transaction_id', paymentTransactionId)
    .single()

  if (transactionError) {
    throw new Error(`Failed to load transaction: ${transactionError.message}`)
  }

  if (!transaction) {
    throw new Error('Deposit transaction not found.')
  }

  if (transaction.client_id !== clientId) {
    throw new Error('Deposit transaction does not belong to this client.')
  }

  if (transaction.status !== 'deposit_paid') {
    throw new Error('Deposit must be successful before accepting a quote.')
  }

  if (transaction.appointment_id) {
    throw new Error('Deposit transaction is already tied to an appointment.')
  }

  const { data: updatedQuote, error: updateError } = await supabase
    .from('quotes')
    .update({
      status: QUOTE_STATUS.ACCEPTED,
      updated_at: new Date().toISOString(),
    })
    .eq('id', quoteId)
    .eq('status', QUOTE_STATUS.QUOTED)
    .select('id, client_id, artist_id, status, appointment_id, updated_at')
    .single()

  if (updateError) {
    throw new Error(`Failed to accept quote: ${updateError.message}`)
  }

  if (!updatedQuote) {
    throw new Error('Quote acceptance failed due to a concurrent update.')
  }

  // TODO: Trigger appointment creation workflow only after this accepted quote
  // and confirmed deposit, keeping BR-1 enforcement centralized.
  return updatedQuote
}

// ─── Client Declines Quote ────────────────────────────────────────────────────
export async function declineQuote(id) {
  const { data, error } = await supabase
    .from('quotes')
    .update({ status: QUOTE_STATUS.DECLINED })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

// ─── Link Appointment to Quote ────────────────────────────────────────────────
export async function linkAppointmentToQuote(quoteId, appointmentId) {
  const { data, error } = await supabase
    .from('quotes')
    .update({ appointment_id: appointmentId })
    .eq('id', quoteId)
    .select()
    .single()
  if (error) throw error
  return data
}
