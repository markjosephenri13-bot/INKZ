import React from 'react'
import { Link } from 'react-router-dom'
import { getAllQuotes } from '@services/supabase/quotes.service'
import { ROUTES } from '@utils/constants'

export default function InquiriesPage() {
  const [rows, setRows] = React.useState([])

  React.useEffect(() => {
    getAllQuotes({ status: 'pending' })
      .then(setRows)
      .catch(() => setRows([]))
  }, [])

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Inquiries (pending quotes)</h1>
      <ul className="space-y-2">
        {rows.map((q) => (
          <li key={q.id}>
            <Link to={ROUTES.ADMIN_INQUIRY_DETAIL(q.id)} className="text-yellow-600 hover:text-yellow-500">
              {q.design_description?.slice(0, 60) || q.id}…
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
