import React from 'react'
import { Link } from 'react-router-dom'
import { Activity, CalendarDays, FileText, Users } from 'lucide-react'
import { ROUTES } from '@utils/constants'
import supabase from '@services/supabase'

export default function AdminDashboard() {
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')
  const [stats, setStats] = React.useState({
    pendingInquiries: 0,
    quotedAwaitingClient: 0,
    upcomingAppointments: 0,
    depositPaidTransactions: 0,
    activeArtists: 0,
  })
  const [recentQuotes, setRecentQuotes] = React.useState([])
  const [recentAppointments, setRecentAppointments] = React.useState([])

  const loadOverview = React.useCallback(() => {
    let cancelled = false
    setLoading(true)
    setError('')

    const today = new Date().toISOString().slice(0, 10)

    Promise.all([
      supabase.from('quotes').select('id', { count: 'exact' }).eq('status', 'pending').range(0, 0),
      supabase.from('quotes').select('id', { count: 'exact' }).eq('status', 'quoted').range(0, 0),
      supabase
        .from('appointments')
        .select('id', { count: 'exact' })
        .gte('date', today)
        .in('status', ['scheduled', 'rescheduled'])
        .range(0, 0),
      supabase
        .from('transactions')
        .select('id', { count: 'exact' })
        .eq('status', 'deposit_paid')
        .range(0, 0),
      supabase
        .from('artists')
        .select('id', { count: 'exact' })
        .eq('availability', true)
        .range(0, 0),
      supabase
        .from('quotes')
        .select('id, status, created_at, clients(name), artists(name)')
        .order('created_at', { ascending: false })
        .limit(5),
      supabase
        .from('appointments')
        .select('id, date, time, status, clients(name), artists(name)')
        .order('date', { ascending: true })
        .limit(5),
    ])
      .then((results) => {
        if (cancelled) return
        const [pendingRes, quotedRes, upcomingRes, depositsRes, artistsRes, quotesRes, appointmentsRes] = results
        const queryError =
          pendingRes.error ||
          quotedRes.error ||
          upcomingRes.error ||
          depositsRes.error ||
          artistsRes.error ||
          quotesRes.error ||
          appointmentsRes.error

        if (queryError) {
          setError(queryError.message || 'Failed to load dashboard overview.')
          return
        }

        setStats({
          pendingInquiries: pendingRes.count || 0,
          quotedAwaitingClient: quotedRes.count || 0,
          upcomingAppointments: upcomingRes.count || 0,
          depositPaidTransactions: depositsRes.count || 0,
          activeArtists: artistsRes.count || 0,
        })
        setRecentQuotes(quotesRes.data || [])
        setRecentAppointments(appointmentsRes.data || [])
      })
      .catch((e) => {
        if (!cancelled) setError(e?.message || 'Failed to load dashboard overview.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  React.useEffect(() => loadOverview(), [loadOverview])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-64 animate-pulse rounded-full bg-white/10" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-white/10 bg-white/5" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-950/20 px-6 py-8">
        <h1 className="font-serif text-2xl text-red-200">Could not load manager overview</h1>
        <p className="mt-3 text-sm text-red-100/80">{error}</p>
        <button
          type="button"
          onClick={() => loadOverview()}
          className="mt-6 rounded-lg border border-[#C9A84C]/40 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A84C] transition hover:bg-[#C9A84C]/10"
        >
          Try again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <header className="border-b border-white/10 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C9A84C]/90">
          Manager Console
        </p>
        <h1 className="mt-2 font-serif text-3xl text-white">Studio Overview</h1>
        <p className="mt-2 text-sm text-white/60">
          Live operational pulse for inquiries, quotes, appointments, transactions, and artist availability.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {[
          { label: 'Pending inquiries', value: stats.pendingInquiries, icon: FileText },
          { label: 'Quoted awaiting response', value: stats.quotedAwaitingClient, icon: Activity },
          { label: 'Upcoming appointments', value: stats.upcomingAppointments, icon: CalendarDays },
          { label: 'Deposit-paid transactions', value: stats.depositPaidTransactions, icon: Activity },
          { label: 'Active artists', value: stats.activeArtists, icon: Users },
        ].map((item) => (
          <article key={item.label} className="rounded-2xl border border-white/10 bg-[#111] p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.12em] text-white/60">{item.label}</p>
              <item.icon className="h-4 w-4 text-[#C9A84C]" />
            </div>
            <p className="mt-4 font-serif text-3xl text-white">{item.value}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#111] p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl text-white">Recent Quotes</h2>
            <Link to={ROUTES.ADMIN_QUOTES} className="text-xs uppercase tracking-[0.12em] text-[#C9A84C]">
              View all
            </Link>
          </div>
          {recentQuotes.length === 0 ? (
            <p className="text-sm text-white/60">No recent quotes yet.</p>
          ) : (
            <ul className="space-y-3">
              {recentQuotes.map((q) => (
                <li key={q.id} className="rounded-lg border border-white/10 p-3">
                  <p className="text-sm text-white">
                    {q.clients?.name || 'Client'} → {q.artists?.name || 'Artist TBD'}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.12em] text-[#C9A84C]">{q.status}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111] p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl text-white">Upcoming Appointments</h2>
            <Link to={ROUTES.ADMIN_APPOINTMENTS} className="text-xs uppercase tracking-[0.12em] text-[#C9A84C]">
              Manage
            </Link>
          </div>
          {recentAppointments.length === 0 ? (
            <p className="text-sm text-white/60">No appointments scheduled.</p>
          ) : (
            <ul className="space-y-3">
              {recentAppointments.map((a) => (
                <li key={a.id} className="rounded-lg border border-white/10 p-3">
                  <p className="text-sm text-white">
                    {a.date} {a.time?.slice(0, 5) || a.time} — {a.clients?.name || 'Client'}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.12em] text-[#C9A84C]">
                    {a.artists?.name || 'Artist TBD'} • {a.status}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}
