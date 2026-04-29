import React from 'react'
import { CalendarDays, Clock3, History } from 'lucide-react'
import { useAuthContext } from '@context/AuthContext'
import {
  cancelClientAppointment,
  getClientAppointmentsWithCountdown,
  getClientPastAppointments,
} from '@services/supabase/appointments.service'

function statusClass(status) {
  if (status === 'scheduled') return 'border-emerald-500/40 text-emerald-300'
  if (status === 'rescheduled') return 'border-amber-500/40 text-amber-300'
  if (status === 'completed') return 'border-sky-500/40 text-sky-300'
  if (status === 'cancelled') return 'border-rose-500/40 text-rose-300'
  if (status === 'no_show') return 'border-neutral-500/40 text-neutral-300'
  return 'border-white/20 text-white/70'
}

function formatStatus(status) {
  if (!status) return 'unknown'
  return status.replace(/_/g, ' ')
}

function AppointmentCard({
  appointment,
  showCountdown,
  canCancel = false,
  onCancel,
  cancelingId,
  showReceipt = false,
}) {
  const artistName = appointment?.artists?.name || 'Artist TBD'
  const countdown = appointment?.countdown
  const isCanceling = cancelingId === appointment.id

  return (
    <article className="rounded-2xl border border-white/10 bg-[#111] p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-serif text-lg text-white">{artistName}</p>
          <p className="mt-1 text-sm text-white/60">
            {appointment.date} at {appointment.time?.slice(0, 5) || appointment.time}
          </p>
        </div>
        <span
          className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.12em] ${statusClass(appointment.status)}`}
        >
          {formatStatus(appointment.status)}
        </span>
      </div>

      {showCountdown && countdown ? (
        <p className="mt-4 inline-flex items-center gap-2 text-sm text-[#C9A84C]">
          <Clock3 className="h-4 w-4" />
          {countdown.is_due
            ? 'Due now'
            : `${countdown.days}d ${countdown.hours}h ${countdown.minutes}m remaining`}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {canCancel ? (
          <button
            type="button"
            onClick={() => onCancel?.(appointment.id)}
            disabled={isCanceling}
            className="rounded-lg border border-rose-500/40 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-rose-300 transition hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCanceling ? 'Cancelling…' : 'Cancel Appointment'}
          </button>
        ) : null}

        {showReceipt && appointment.status === 'completed' ? (
          // TODO: Replace with actual receipt route when receipt page is implemented.
          <span className="text-xs uppercase tracking-[0.12em] text-[#C9A84C]">
            View Receipt (coming soon)
          </span>
        ) : null}
      </div>
    </article>
  )
}

export default function BookingHistoryPage() {
  const { user } = useAuthContext()
  const [upcoming, setUpcoming] = React.useState([])
  const [past, setPast] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')
  const [cancelingId, setCancelingId] = React.useState('')

  const clientId = user?.id ?? user?.user_metadata?.client_id

  const loadAppointments = React.useCallback(() => {
    if (!clientId) {
      setLoading(false)
      setError('Session not available. Please sign in again.')
      return () => {}
    }

    let cancelled = false
    setLoading(true)
    setError('')

    Promise.all([
      getClientAppointmentsWithCountdown({ clientId }),
      getClientPastAppointments({ clientId }),
    ])
      .then(([upcomingData, pastData]) => {
        if (cancelled) return
        setUpcoming(upcomingData ?? [])
        setPast(pastData ?? [])
      })
      .catch((err) => {
        if (cancelled) return
        setError(err?.message || 'Failed to load appointments.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [clientId])

  React.useEffect(() => {
    return loadAppointments()
  }, [loadAppointments, user])

  const handleCancel = async (appointmentId) => {
    if (!clientId) {
      setError('Session not available. Please sign in again.')
      return
    }
    setCancelingId(appointmentId)
    setError('')
    try {
      await cancelClientAppointment({ appointmentId, clientId })
      loadAppointments()
    } catch (err) {
      setError(err?.message || 'Failed to cancel appointment.')
    } finally {
      setCancelingId('')
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-56 animate-pulse rounded-full bg-white/10" />
        <div className="grid gap-4 lg:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-white/10 bg-white/5" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-950/20 px-6 py-8">
        <h1 className="font-serif text-2xl text-red-200">Could not load appointments</h1>
        <p className="mt-3 text-sm text-red-100/80">{error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-10">
      <header className="border-b border-white/10 pb-6">
        <h1 className="font-serif text-3xl text-white">My Appointments</h1>
        <p className="mt-2 text-sm text-white/60">
          Track upcoming sessions and your complete appointment history.
        </p>
      </header>

      <section>
        <h2 className="mb-4 inline-flex items-center gap-2 font-serif text-xl text-white">
          <CalendarDays className="h-5 w-5 text-[#C9A84C]" />
          Upcoming
        </h2>
        {upcoming.length === 0 ? (
          <p className="rounded-xl border border-white/10 bg-[#111] p-4 text-sm text-white/60">
            No upcoming appointments.
          </p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {upcoming.map((item) => (
              <AppointmentCard
                key={item.id}
                appointment={item}
                showCountdown
                canCancel
                onCancel={handleCancel}
                cancelingId={cancelingId}
              />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 inline-flex items-center gap-2 font-serif text-xl text-white">
          <History className="h-5 w-5 text-[#C9A84C]" />
          Past Sessions
        </h2>
        {past.length === 0 ? (
          <p className="rounded-xl border border-white/10 bg-[#111] p-4 text-sm text-white/60">
            No past appointments yet.
          </p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {past.map((item) => (
              <AppointmentCard
                key={item.id}
                appointment={item}
                showCountdown={false}
                showReceipt
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
