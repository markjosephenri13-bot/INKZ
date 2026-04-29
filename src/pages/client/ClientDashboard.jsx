import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, ChevronRight, Sparkles } from 'lucide-react'
import { useAuthContext } from '@context/AuthContext'
import supabase from '@services/supabase'
import { APPOINTMENT_STATUS, QUOTE_STATUS, ROUTES } from '@utils/constants'

function formatQuoteStatus(status) {
  if (!status) return '—'
  return status.replace(/_/g, ' ')
}

function formatSupabaseError(err) {
  if (!err) return null
  if (typeof err === 'string') return err
  const message = err.message || err.msg || err.error_description || 'Unknown error'
  const code = err.code || err.error_code
  const details = err.details
  const hint = err.hint
  const base = [message, code ? `code: ${code}` : null, details ? `details: ${details}` : null, hint ? `hint: ${hint}` : null]
    .filter(Boolean)
    .join(' • ')

  if (base !== 'Unknown error') return base

  try {
    return `${base} • raw: ${JSON.stringify(err)}`
  } catch {
    return base
  }
}

function formatEmptyErrorFallback(err) {
  if (!err) return 'Supabase returned an empty error message.'
  if (typeof err === 'string' && err.trim() !== '') return err
  const msg = err?.message
  if (typeof msg === 'string' && msg.trim() !== '') return msg
  try {
    return `Supabase returned an empty error message. raw: ${JSON.stringify(err)}`
  } catch {
    return 'Supabase returned an empty error message.'
  }
}

function DashboardSkeleton() {
  return (
    <div
      className="space-y-12 pb-16 animate-pulse"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <header className="space-y-4 border-b border-white/5 pb-10">
        <div className="h-3 w-36 rounded-full bg-white/10" />
        <div className="h-12 w-full max-w-xl rounded-full bg-white/10" />
        <div className="h-5 w-full max-w-2xl rounded-full bg-white/5" />
        <div className="h-5 w-4/5 max-w-xl rounded-full bg-white/5" />
      </header>

      <section aria-hidden="true">
        <div className="grid gap-6 sm:grid-cols-3">
          {[1, 2, 3].map((card) => (
            <article
              key={card}
              className="rounded-2xl border border-white/5 bg-[#111]/90 p-8"
            >
              <div className="h-3 w-28 rounded-full bg-white/10" />
              <div className="mt-5 h-10 w-16 rounded-full bg-white/10" />
              <div className="mt-4 h-4 w-32 rounded-full bg-white/5" />
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-10 lg:grid-cols-2" aria-hidden="true">
        {[1, 2].map((panel) => (
          <div
            key={panel}
            className="rounded-2xl border border-white/5 bg-[#0d0d0d] p-8"
          >
            <div className="mb-6 flex items-center justify-between gap-4">
              <div className="h-7 w-40 rounded-full bg-white/10" />
              <div className="h-5 w-5 rounded-full bg-[#C9A84C]/20" />
            </div>
            <div className="space-y-4">
              {[1, 2, 3, 4].map((row) => (
                <div
                  key={row}
                  className="border-t border-white/5 pt-4 first:border-t-0 first:pt-0"
                >
                  <div className="h-4 w-4/5 rounded-full bg-white/10" />
                  <div className="mt-3 h-3 w-1/3 rounded-full bg-white/5" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section aria-hidden="true">
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
          {[1, 2, 3].map((button) => (
            <div
              key={button}
              className="h-[52px] flex-1 rounded-sm border border-white/10 bg-white/5"
            />
          ))}
        </div>
      </section>
    </div>
  )
}

export default function ClientDashboard() {
  const { user, loading: authLoading } = useAuthContext()
  const [loadState, setLoadState] = useState({ status: 'idle', errorMessage: null })
  const [stats, setStats] = useState({
    upcomingAppointments: 0,
    pendingQuotes: 0,
    completedSessions: 0,
  })
  const [recentQuotes, setRecentQuotes] = useState([])
  const [recentAppointments, setRecentAppointments] = useState([])

  const displayName =
    user?.user_metadata?.name?.trim() ||
    user?.email?.split('@')[0] ||
    'Collector'

  const loadDashboard = useCallback(async () => {
    const clientId = user?.id
    if (!clientId) {
      setLoadState({ status: 'error', errorMessage: 'No signed-in client. Please log in again.' })
      return
    }

    setLoadState({ status: 'loading', errorMessage: null })

    try {
      const today = new Date().toISOString().slice(0, 10)

      const [
        upcomingRes,
        pendingQuotesRes,
        completedRes,
        quotesFeedRes,
        apptFeedRes,
      ] = await Promise.all([
        supabase
          .from('appointments')
          .select('id', { count: 'exact' })
          .eq('client_id', clientId)
          .gte('date', today)
          .in('status', [APPOINTMENT_STATUS.SCHEDULED, APPOINTMENT_STATUS.RESCHEDULED])
          .range(0, 0),
        supabase
          .from('quotes')
          .select('id', { count: 'exact' })
          .eq('client_id', clientId)
          .eq('status', QUOTE_STATUS.PENDING)
          .range(0, 0),
        supabase
          .from('appointments')
          .select('id', { count: 'exact' })
          .eq('client_id', clientId)
          .eq('status', APPOINTMENT_STATUS.COMPLETED)
          .range(0, 0),
        supabase
          .from('quotes')
          .select('id, status, updated_at, design_description')
          .eq('client_id', clientId)
          .order('updated_at', { ascending: false })
          .limit(4),
        supabase
          .from('appointments')
          .select('id, date, time, status, artists(name)')
          .eq('client_id', clientId)
          .order('date', { ascending: false })
          .limit(4),
      ])

      const namedResults = [
        { name: 'upcoming appointments count', res: upcomingRes },
        { name: 'pending quotes count', res: pendingQuotesRes },
        { name: 'completed sessions count', res: completedRes },
        { name: 'recent quotes feed', res: quotesFeedRes },
        { name: 'recent appointments feed', res: apptFeedRes },
      ]

      const failed = namedResults.find((r) => r?.res?.error)

      if (failed) {
        console.error('[ClientDashboard] Supabase query failed:', failed.name, failed.res?.error, failed.res)
        setLoadState({
          status: 'error',
          errorMessage:
            `Query "${failed.name}" failed: ` +
            (formatSupabaseError(failed.res.error) || formatEmptyErrorFallback(failed.res.error)),
        })
        return
      }

      setStats({
        upcomingAppointments: upcomingRes.count ?? 0,
        pendingQuotes: pendingQuotesRes.count ?? 0,
        completedSessions: completedRes.count ?? 0,
      })
      setRecentQuotes(quotesFeedRes.data ?? [])
      setRecentAppointments(apptFeedRes.data ?? [])
      setLoadState({ status: 'ready', errorMessage: null })
    } catch (e) {
      setLoadState({
        status: 'error',
        errorMessage: formatSupabaseError(e) || 'Could not load your dashboard.',
      })
    }
  }, [user?.id])

  useEffect(() => {
    if (authLoading) return
    if (!user?.id) {
      setLoadState({ status: 'error', errorMessage: 'Session not available.' })
      return
    }
    loadDashboard()
  }, [authLoading, user?.id, loadDashboard])

  if (authLoading) {
    return <DashboardSkeleton />
  }

  if (loadState.status === 'error') {
    return (
      <div
        className="rounded-2xl border border-red-500/30 bg-red-950/20 px-6 py-10 text-center"
        role="alert"
      >
        <p className="font-serif text-lg text-red-200/90">{loadState.errorMessage}</p>
        <button
          type="button"
          onClick={() => loadDashboard()}
          className="mt-6 inline-flex items-center justify-center border border-[#C9A84C]/50 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A84C] transition hover:border-[#C9A84C] hover:bg-[#C9A84C]/10"
        >
          Try again
        </button>
      </div>
    )
  }

  if (loadState.status === 'loading') {
    return <DashboardSkeleton />
  }

  return (
    <div className="space-y-12 pb-16">
      <header className="space-y-4 border-b border-white/5 pb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#C9A84C]/90">
          Inkzomia Atelier
        </p>
        <h1 className="font-serif text-4xl font-normal tracking-tight text-white sm:text-5xl">
          Welcome back, <span className="text-[#C9A84C]">{displayName}</span>
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-white/55">
          Your next piece deserves the same care as the last. Review open quotes, confirm
          appointments, and explore the house roster when you are ready.
        </p>
      </header>

      <section aria-labelledby="dashboard-stats-heading">
        <h2 id="dashboard-stats-heading" className="sr-only">
          Overview statistics
        </h2>
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            {
              label: 'Upcoming sessions',
              value: stats.upcomingAppointments,
              hint: 'Scheduled from today',
            },
            {
              label: 'Pending quotes',
              value: stats.pendingQuotes,
              hint: 'Awaiting the house reply',
            },
            {
              label: 'Completed sessions',
              value: stats.completedSessions,
              hint: 'Finished in our books',
            },
          ].map((card) => (
            <article
              key={card.label}
              className="group rounded-2xl border border-white/5 bg-[#111]/90 p-8 transition duration-300 hover:border-[#C9A84C]/25"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/40">
                {card.label}
              </p>
              <p className="mt-4 font-serif text-4xl text-white transition group-hover:text-[#C9A84C]">
                {card.value}
              </p>
              <p className="mt-3 text-sm text-white/45">{card.hint}</p>
            </article>
          ))}
        </div>
      </section>

      <section
        className="grid gap-10 lg:grid-cols-2"
        aria-labelledby="activity-heading"
      >
        <div className="rounded-2xl border border-white/5 bg-[#0d0d0d] p-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2
              id="activity-heading"
              className="font-serif text-xl text-white"
            >
              Quote activity
            </h2>
            <Sparkles className="h-5 w-5 text-[#C9A84C]/80" aria-hidden />
          </div>
          {recentQuotes.length === 0 ? (
            <p className="text-sm text-white/45">No quote updates yet.</p>
          ) : (
            <ul className="divide-y divide-white/5">
              {recentQuotes.map((q) => (
                <li key={q.id} className="py-4 first:pt-0">
                  <Link
                    to={ROUTES.QUOTE_DETAIL(q.id)}
                    className="group flex items-start justify-between gap-4 rounded-lg py-1 transition hover:bg-white/[0.03]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-white/80 group-hover:text-white">
                        {(q.design_description || 'Inquiry').slice(0, 72)}
                        {(q.design_description || '').length > 72 ? '…' : ''}
                      </p>
                      <p className="mt-1 text-xs uppercase tracking-wider text-white/40">
                        {formatQuoteStatus(q.status)}
                      </p>
                    </div>
                    <ChevronRight
                      className="mt-1 h-4 w-4 shrink-0 text-[#C9A84C]/60 transition group-hover:translate-x-0.5 group-hover:text-[#C9A84C]"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-white/5 bg-[#0d0d0d] p-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2 className="font-serif text-xl text-white">Recent appointments</h2>
            <Calendar className="h-5 w-5 text-[#C9A84C]/80" aria-hidden />
          </div>
          {recentAppointments.length === 0 ? (
            <p className="text-sm text-white/45">No appointments on file yet.</p>
          ) : (
            <ul className="divide-y divide-white/5">
              {recentAppointments.map((a) => (
                <li key={a.id} className="py-4 first:pt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm text-white/85">
                      {a.date} · {a.time?.slice(0, 5) ?? a.time}
                    </p>
                    <span className="rounded-full border border-white/10 px-3 py-0.5 text-xs uppercase tracking-wider text-[#C9A84C]/90">
                      {a.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-white/50">
                    {a.artists?.name ?? 'Artist TBD'}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section aria-labelledby="cta-heading">
        <h2 id="cta-heading" className="sr-only">
          Quick actions
        </h2>
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
          <Link
            to={ROUTES.BROWSE}
            className="inline-flex min-h-[52px] flex-1 items-center justify-center border border-[#C9A84C] bg-[#C9A84C] px-8 py-4 text-center text-xs font-semibold uppercase tracking-[0.2em] text-[#0d0d0d] transition hover:bg-[#d4b55d]"
          >
            Browse artists
          </Link>
          <Link
            to={ROUTES.INQUIRY}
            className="inline-flex min-h-[52px] flex-1 items-center justify-center border border-white/15 bg-transparent px-8 py-4 text-center text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:border-[#C9A84C]/50 hover:text-[#C9A84C]"
          >
            Book now
          </Link>
          <Link
            to={ROUTES.HISTORY}
            className="inline-flex min-h-[52px] flex-1 items-center justify-center border border-white/15 bg-transparent px-8 py-4 text-center text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:border-[#C9A84C]/50 hover:text-[#C9A84C]"
          >
            My appointments
          </Link>
        </div>
        <p className="mt-4 text-xs text-white/35">
          {/* TODO: add dedicated /appointments route and ROUTES.APPOINTMENTS when router is updated */}
          Appointments list uses your booking history until a dedicated appointments view ships.
        </p>
      </section>
    </div>
  )
}
