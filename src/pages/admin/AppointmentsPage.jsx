import React from 'react'
import { Link } from 'react-router-dom'
import { getAllAppointments } from '@services/supabase/appointments.service'
import { ROUTES } from '@utils/constants'

export default function AppointmentsPage() {
  const [rows, setRows] = React.useState([])

  React.useEffect(() => {
    getAllAppointments().then(setRows).catch(() => setRows([]))
  }, [])

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Appointments</h1>
      <ul className="space-y-2">
        {rows.map((r) => (
          <li key={r.id}>
            <Link to={`${ROUTES.ADMIN_APPOINTMENTS}/${r.id}`} className="text-yellow-600 hover:text-yellow-500">
              {r.date} {r.time} — {r.status}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
