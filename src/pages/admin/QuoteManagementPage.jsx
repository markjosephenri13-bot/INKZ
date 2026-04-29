import React from 'react'
import { getAllQuotes } from '@services/supabase/quotes.service'

export default function QuoteManagementPage() {
  const [rows, setRows] = React.useState([])

  React.useEffect(() => {
    getAllQuotes().then(setRows).catch(() => setRows([]))
  }, [])

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Quotes</h1>
      <ul className="space-y-2 text-gray-400 text-sm">
        {rows.map((q) => (
          <li key={q.id}>
            {q.id} — {q.status}
          </li>
        ))}
      </ul>
    </div>
  )
}
