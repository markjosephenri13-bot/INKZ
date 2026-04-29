import React from 'react'
import { useParams } from 'react-router-dom'
import { getQuoteById } from '@services/supabase/quotes.service'

export default function QuoteDetailPage() {
  const { id } = useParams()
  const [quote, setQuote] = React.useState(null)

  React.useEffect(() => {
    if (!id) return
    let c = false
    getQuoteById(id)
      .then((d) => {
        if (!c) setQuote(d)
      })
      .catch(() => {
        if (!c) setQuote(null)
      })
    return () => {
      c = true
    }
  }, [id])

  if (!quote) return <p className="text-gray-500">Loading…</p>

  return (
    <div>
      <h1 className="text-2xl font-bold">Quote</h1>
      <p className="text-gray-400 mt-2">Status: {quote.status}</p>
    </div>
  )
}
