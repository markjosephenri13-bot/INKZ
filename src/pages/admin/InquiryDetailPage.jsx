import React from 'react'
import { useParams } from 'react-router-dom'
import { getQuoteById } from '@services/supabase/quotes.service'

export default function InquiryDetailPage() {
  const { id } = useParams()
  const [q, setQ] = React.useState(null)

  React.useEffect(() => {
    if (!id) return
    getQuoteById(id).then(setQ).catch(() => setQ(null))
  }, [id])

  if (!q) return <p className="text-gray-500">Loading…</p>

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Inquiry</h1>
      <pre className="text-sm text-gray-400 whitespace-pre-wrap bg-neutral-900 p-4 rounded-lg border border-neutral-800">
        {JSON.stringify(q, null, 2)}
      </pre>
    </div>
  )
}
