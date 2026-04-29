import supabase from './client'

// Appointment status enum
export const APPOINTMENT_STATUS = {
  SCHEDULED: 'scheduled',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no_show',
  RESCHEDULED: 'rescheduled',
}

// ─── Create Appointment (called after deposit paid) ───────────────────────────
export async function createAppointment(appointmentData) {
  const { data, error } = await supabase
    .from('appointments')
    .insert([{ ...appointmentData, status: APPOINTMENT_STATUS.SCHEDULED }])
    .select()
    .single()
  if (error) throw error
  return data
}

// ─── Create Appointment After Accepted Quote + Deposit (BR-1) ─────────────────
export async function createAppointmentAfterAcceptedQuoteAndDeposit({
  quoteId,
  clientId,
  artistId,
  date,
  time,
  tattooId = null,
  paymentTransactionId,
}) {
  if (!quoteId || !clientId || !artistId || !date || !time || !paymentTransactionId) {
    throw new Error(
      'Missing required fields: quoteId, clientId, artistId, date, time, and paymentTransactionId are required.'
    )
  }

  const { data: quote, error: quoteError } = await supabase
    .from('quotes')
    .select('id, client_id, artist_id, status, appointment_id')
    .eq('id', quoteId)
    .single()
  if (quoteError) throw new Error(`Failed to load quote: ${quoteError.message}`)
  if (!quote) throw new Error('Quote not found.')
  if (quote.client_id !== clientId) throw new Error('Quote does not belong to this client.')
  if (quote.artist_id !== artistId) throw new Error('Artist does not match quote.')
  if (quote.status !== 'accepted') throw new Error('Appointment can be created only after quote is accepted.')
  if (quote.appointment_id) throw new Error('This quote is already linked to an appointment.')

  const { data: transaction, error: transactionError } = await supabase
    .from('transactions')
    .select('id, client_id, appointment_id, status')
    .eq('transaction_id', paymentTransactionId)
    .single()
  if (transactionError) throw new Error(`Failed to load transaction: ${transactionError.message}`)
  if (!transaction) throw new Error('Deposit transaction not found.')
  if (transaction.client_id !== clientId) throw new Error('Deposit transaction does not belong to this client.')
  if (transaction.status !== 'deposit_paid') throw new Error('Deposit must be successful before creating appointment.')
  if (transaction.appointment_id) throw new Error('Deposit transaction is already linked to an appointment.')

  const { data: appointment, error: appointmentError } = await supabase
    .from('appointments')
    .insert([
      {
        client_id: clientId,
        artist_id: artistId,
        tattoo_id: tattooId,
        date,
        time,
        status: APPOINTMENT_STATUS.SCHEDULED,
      },
    ])
    .select()
    .single()
  if (appointmentError) throw new Error(`Failed to create appointment: ${appointmentError.message}`)

  const { error: linkQuoteError } = await supabase
    .from('quotes')
    .update({ appointment_id: appointment.id, updated_at: new Date().toISOString() })
    .eq('id', quoteId)
    .eq('appointment_id', null)
  if (linkQuoteError) throw new Error(`Appointment created but quote linking failed: ${linkQuoteError.message}`)

  const { error: linkTransactionError } = await supabase
    .from('transactions')
    .update({ appointment_id: appointment.id })
    .eq('transaction_id', paymentTransactionId)
    .eq('appointment_id', null)
  if (linkTransactionError) {
    throw new Error(`Appointment created but transaction linking failed: ${linkTransactionError.message}`)
  }

  return appointment
}

// ─── Get All Appointments (Manager) ──────────────────────────────────────────
export async function getAllAppointments(filters = {}) {
  let query = supabase
    .from('appointments')
    .select('*, clients(name, email, phone), artists(name, specialty), tattoos(name)')
    .order('date', { ascending: true })

  if (filters.status) query = query.eq('status', filters.status)
  if (filters.artist_id) query = query.eq('artist_id', filters.artist_id)
  if (filters.date) query = query.eq('date', filters.date)

  const { data, error } = await query
  if (error) throw error
  return data
}

// ─── Get Client Appointments ──────────────────────────────────────────────────
export async function getClientAppointments(clientId) {
  const { data, error } = await supabase
    .from('appointments')
    .select('*, artists(name, specialty)')
    .eq('client_id', clientId)
    .order('date', { ascending: false })
  if (error) throw error
  return data
}

// ─── Get Client Upcoming Appointments (Client) ───────────────────────────────
export async function getClientUpcomingAppointments({ clientId, fromDate } = {}) {
  if (!clientId) {
    throw new Error('clientId is required to fetch upcoming appointments.')
  }

  const startDate = fromDate || new Date().toISOString().slice(0, 10)

  const { data, error } = await supabase
    .from('appointments')
    .select('id, client_id, artist_id, date, time, status, tattoo_id, artists(name, specialty)')
    .eq('client_id', clientId)
    .gte('date', startDate)
    .in('status', [APPOINTMENT_STATUS.SCHEDULED, APPOINTMENT_STATUS.RESCHEDULED])
    .order('date', { ascending: true })
    .order('time', { ascending: true })

  if (error) {
    throw new Error(`Failed to load upcoming appointments: ${error.message}`)
  }

  return data || []
}

// ─── Get Client Past Appointments (Client History) ───────────────────────────
export async function getClientPastAppointments({ clientId, beforeDate } = {}) {
  if (!clientId) {
    throw new Error('clientId is required to fetch past appointments.')
  }

  const endDate = beforeDate || new Date().toISOString().slice(0, 10)

  const { data, error } = await supabase
    .from('appointments')
    .select('id, client_id, artist_id, date, time, status, tattoo_id, artists(name, specialty)')
    .eq('client_id', clientId)
    .lte('date', endDate)
    .in('status', [APPOINTMENT_STATUS.COMPLETED, APPOINTMENT_STATUS.CANCELLED, APPOINTMENT_STATUS.NO_SHOW])
    .order('date', { ascending: false })
    .order('time', { ascending: false })

  if (error) {
    throw new Error(`Failed to load past appointments: ${error.message}`)
  }

  return data || []
}

// ─── Get Upcoming Appointments with Countdown (Client View) ──────────────────
export async function getClientAppointmentsWithCountdown({ clientId, now } = {}) {
  if (!clientId) {
    throw new Error('clientId is required to fetch appointments with countdown.')
  }

  const baselineNow = now ? new Date(now) : new Date()
  if (Number.isNaN(baselineNow.getTime())) {
    throw new Error('Invalid "now" value. Provide a valid date/time.')
  }

  const appointments = await getClientUpcomingAppointments({
    clientId,
    fromDate: baselineNow.toISOString().slice(0, 10),
  })

  return appointments.map((appointment) => {
    const iso = `${appointment.date}T${appointment.time || '00:00:00'}`
    const appointmentDateTime = new Date(iso)
    const diffMs = appointmentDateTime.getTime() - baselineNow.getTime()
    const clampedMs = Math.max(0, diffMs)

    const totalMinutes = Math.floor(clampedMs / 60000)
    const days = Math.floor(totalMinutes / (60 * 24))
    const hours = Math.floor((totalMinutes % (60 * 24)) / 60)
    const minutes = totalMinutes % 60

    return {
      ...appointment,
      countdown: {
        total_minutes: totalMinutes,
        days,
        hours,
        minutes,
        is_due: clampedMs === 0,
      },
    }
  })
}

// ─── Cancel Appointment (Client) ─────────────────────────────────────────────
export async function cancelClientAppointment({ appointmentId, clientId } = {}) {
  if (!appointmentId || !clientId) {
    throw new Error('appointmentId and clientId are required to cancel an appointment.')
  }

  const { data: existing, error: fetchError } = await supabase
    .from('appointments')
    .select('id, client_id, status, date, time')
    .eq('id', appointmentId)
    .single()

  if (fetchError) {
    throw new Error(`Failed to load appointment: ${fetchError.message}`)
  }

  if (!existing) {
    throw new Error('Appointment not found.')
  }

  if (existing.client_id !== clientId) {
    throw new Error('You can only cancel your own appointment.')
  }

  if (
    existing.status !== APPOINTMENT_STATUS.SCHEDULED &&
    existing.status !== APPOINTMENT_STATUS.RESCHEDULED
  ) {
    throw new Error(`Appointment cannot be cancelled when status is "${existing.status}".`)
  }

  const appointmentDateTime = new Date(`${existing.date}T${existing.time || '00:00:00'}`)
  if (!Number.isNaN(appointmentDateTime.getTime()) && appointmentDateTime.getTime() <= Date.now()) {
    throw new Error('Past or in-progress appointments cannot be cancelled.')
  }

  const { data: updated, error: updateError } = await supabase
    .from('appointments')
    .update({ status: APPOINTMENT_STATUS.CANCELLED, updated_at: new Date().toISOString() })
    .eq('id', appointmentId)
    .eq('client_id', clientId)
    .select()
    .single()

  if (updateError) {
    throw new Error(`Failed to cancel appointment: ${updateError.message}`)
  }

  return updated
}

// ─── Reschedule Appointment (Client) ─────────────────────────────────────────
export async function rescheduleClientAppointment({ appointmentId, clientId, date, time } = {}) {
  if (!appointmentId || !clientId || !date || !time) {
    throw new Error('appointmentId, clientId, date, and time are required to reschedule an appointment.')
  }

  const nextDateTime = new Date(`${date}T${time}`)
  if (Number.isNaN(nextDateTime.getTime())) {
    throw new Error('Invalid date/time. Please provide a valid schedule.')
  }
  if (nextDateTime.getTime() <= Date.now()) {
    throw new Error('New appointment schedule must be in the future.')
  }

  const { data: existing, error: fetchError } = await supabase
    .from('appointments')
    .select('id, client_id, status, date, time')
    .eq('id', appointmentId)
    .single()

  if (fetchError) {
    throw new Error(`Failed to load appointment: ${fetchError.message}`)
  }
  if (!existing) {
    throw new Error('Appointment not found.')
  }
  if (existing.client_id !== clientId) {
    throw new Error('You can only reschedule your own appointment.')
  }
  if (
    existing.status !== APPOINTMENT_STATUS.SCHEDULED &&
    existing.status !== APPOINTMENT_STATUS.RESCHEDULED
  ) {
    throw new Error(`Appointment cannot be rescheduled when status is "${existing.status}".`)
  }

  const currentDateTime = new Date(`${existing.date}T${existing.time || '00:00:00'}`)
  if (!Number.isNaN(currentDateTime.getTime()) && currentDateTime.getTime() <= Date.now()) {
    throw new Error('Past or in-progress appointments cannot be rescheduled.')
  }

  const { data: updated, error: updateError } = await supabase
    .from('appointments')
    .update({
      date,
      time,
      status: APPOINTMENT_STATUS.RESCHEDULED,
      updated_at: new Date().toISOString(),
    })
    .eq('id', appointmentId)
    .eq('client_id', clientId)
    .select()
    .single()

  if (updateError) {
    throw new Error(`Failed to reschedule appointment: ${updateError.message}`)
  }

  return updated
}

// ─── Get Single Appointment (Client-owned) ───────────────────────────────────
export async function getClientAppointmentById({ appointmentId, clientId } = {}) {
  if (!appointmentId || !clientId) {
    throw new Error('appointmentId and clientId are required to fetch an appointment.')
  }

  const { data, error } = await supabase
    .from('appointments')
    .select('id, client_id, artist_id, tattoo_id, date, time, status, notes, created_at, artists(name, specialty), tattoos(name, image_url)')
    .eq('id', appointmentId)
    .eq('client_id', clientId)
    .single()

  if (error) {
    throw new Error(`Failed to load appointment: ${error.message}`)
  }

  if (!data) {
    throw new Error('Appointment not found.')
  }

  return data
}

// ─── Get Appointments by Date Range (Manager) ────────────────────────────────
export async function getManagerAppointmentsByDateRange({
  startDate,
  endDate,
  status,
  artistId,
} = {}) {
  if (!startDate || !endDate) {
    throw new Error('startDate and endDate are required.')
  }

  const start = new Date(startDate)
  const end = new Date(endDate)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new Error('Invalid date range. Use valid startDate and endDate values.')
  }
  if (start.getTime() > end.getTime()) {
    throw new Error('Invalid date range: startDate must be earlier than or equal to endDate.')
  }

  let query = supabase
    .from('appointments')
    .select('id, client_id, artist_id, tattoo_id, date, time, status, notes, created_at, clients(name, email, phone), artists(name, specialty), tattoos(name)')
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date', { ascending: true })
    .order('time', { ascending: true })

  if (status) {
    query = query.eq('status', status)
  }
  if (artistId) {
    query = query.eq('artist_id', artistId)
  }

  const { data, error } = await query
  if (error) {
    throw new Error(`Failed to load appointments by date range: ${error.message}`)
  }

  return data || []
}

// ─── Update Appointment Status (Manager) ─────────────────────────────────────
export async function updateManagerAppointmentStatus({ appointmentId, status } = {}) {
  if (!appointmentId) {
    throw new Error('appointmentId is required to update appointment status.')
  }
  if (!status) {
    throw new Error('status is required to update appointment status.')
  }

  const allowedStatuses = Object.values(APPOINTMENT_STATUS)
  if (!allowedStatuses.includes(status)) {
    throw new Error(
      `Invalid appointment status "${status}". Allowed values: ${allowedStatuses.join(', ')}.`
    )
  }

  const { data, error } = await supabase
    .from('appointments')
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', appointmentId)
    .select('id, client_id, artist_id, date, time, status, updated_at')
    .single()

  if (error) {
    throw new Error(`Failed to update appointment status: ${error.message}`)
  }

  if (!data) {
    throw new Error('Appointment not found.')
  }

  return data
}

// ─── Get Upcoming Appointments for Reminder ───────────────────────────────────
export async function getUpcomingAppointments(withinHours = 24) {
  const now = new Date()
  const future = new Date(now.getTime() + withinHours * 60 * 60 * 1000)

  const { data, error } = await supabase
    .from('appointments')
    .select('*, clients(name, email, phone), artists(name)')
    .eq('status', APPOINTMENT_STATUS.SCHEDULED)
    .gte('date', now.toISOString())
    .lte('date', future.toISOString())
  if (error) throw error
  return data
}

// ─── Update Appointment Status ────────────────────────────────────────────────
export async function updateAppointmentStatus(id, status) {
  const { data, error } = await supabase
    .from('appointments')
    .update({ status })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

// ─── Reschedule Appointment ────────────────────────────────────────────────────
export async function rescheduleAppointment(id, { date, time }) {
  const { data, error } = await supabase
    .from('appointments')
    .update({ date, time, status: APPOINTMENT_STATUS.RESCHEDULED })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}
