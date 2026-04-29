import React from 'react'
import { getAllTransactions } from '@services/supabase/transactions.service'

export default function TransactionsPage() {
  const [rows, setRows] = React.useState([])

  React.useEffect(() => {
    getAllTransactions().then(setRows).catch(() => setRows([]))
  }, [])

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Transactions</h1>
      <ul className="space-y-2 text-sm text-gray-400">
        {rows.map((t) => (
          <li key={t.id}>
            {t.transaction_id || t.id} — {t.status} — {t.amount}
          </li>
        ))}
      </ul>
    </div>
  )
}
