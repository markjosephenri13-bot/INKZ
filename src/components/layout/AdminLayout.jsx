import React from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '@hooks/auth/useAuth'
import { ROUTES } from '@utils/constants'

const linkClass = ({ isActive }) =>
  `block px-3 py-2 rounded-lg text-sm transition ${
    isActive ? 'bg-yellow-600/20 text-yellow-500' : 'text-gray-400 hover:text-gray-100'
  }`

export default function AdminLayout({ children }) {
  const { logout } = useAuth()

  return (
    <div className="min-h-screen bg-neutral-950 text-gray-100 flex">
      <aside className="w-56 shrink-0 border-r border-neutral-800 bg-neutral-900 p-4 flex flex-col">
        <div className="font-bold text-gray-100 mb-6 px-2">
          Manager <span className="text-yellow-600">Console</span>
        </div>
        <nav className="flex flex-col gap-1 flex-1">
          <NavLink to={ROUTES.ADMIN} end className={linkClass}>
            Dashboard
          </NavLink>
          <NavLink to={ROUTES.ADMIN_ARTISTS} className={linkClass}>
            Artists
          </NavLink>
          <NavLink to={ROUTES.ADMIN_INQUIRIES} className={linkClass}>
            Inquiries
          </NavLink>
          <NavLink to={ROUTES.ADMIN_QUOTES} className={linkClass}>
            Quotes
          </NavLink>
          <NavLink to={ROUTES.ADMIN_APPOINTMENTS} className={linkClass}>
            Appointments
          </NavLink>
          <NavLink to={ROUTES.ADMIN_TRANSACTIONS} className={linkClass}>
            Transactions
          </NavLink>
          <NavLink to={ROUTES.ADMIN_REPORTS} className={linkClass}>
            Reports
          </NavLink>
        </nav>
        <button
          type="button"
          onClick={() => logout()}
          className="mt-4 px-3 py-2 text-sm text-gray-500 hover:text-red-400 text-left transition"
        >
          Log out
        </button>
      </aside>
      <main className="flex-1 p-8 overflow-auto">{children}</main>
    </div>
  )
}
