import React from 'react'
import { Link } from 'react-router-dom'
import { useAuthContext } from '@context/AuthContext'
import { getClientQuotes } from '@services/supabase/quotes.service'
import { ROUTES } from '@utils/constants'

export default function QuotesPage() {
  const { user } = useAuthContext()
  const [quotes, setQuotes] = React.useState([])

  React.useEffect(() => {
    const clientId = user?.id ?? user?.user_metadata?.client_id
    if (!clientId) return
    let c = false
    getClientQuotes(clientId)
      .then((d) => {
        if (!c) setQuotes(d ?? [])
      })
      .catch(() => {
        if (!c) setQuotes([])
      })
    return () => {
      c = true
    }
  }, [user])

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My quotes</h1>
      {quotes.length === 0 ? (
        <p className="text-gray-500">No quotes yet.</p>
      ) : (
        <ul className="space-y-2">
          {quotes.map((q) => (
            <li key={q.id}>
              <Link to={ROUTES.QUOTE_DETAIL(q.id)} className="text-yellow-600 hover:text-yellow-500">
                Quote #{q.id.slice(0, 8)} — {q.status}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
