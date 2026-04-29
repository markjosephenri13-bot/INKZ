import React from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '@hooks/auth/useAuth'
import { ROUTES } from '@utils/constants'

const linkClass = ({ isActive }) =>
  `px-3 py-2 rounded-lg text-sm font-medium transition ${
    isActive ? 'bg-yellow-600/20 text-yellow-500' : 'text-gray-400 hover:text-gray-100'
  }`

export default function ClientLayout({ children }) {
  const { logout } = useAuth()

  return (
    <div className="min-h-screen bg-neutral-950 text-gray-100">
      <header className="border-b border-neutral-800 bg-neutral-900/80 backdrop-blur sticky top-0 z-40">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
          <NavLink to={ROUTES.DASHBOARD} className="font-bold text-gray-100 tracking-tight">
            Inkzomia <span className="text-yellow-600">Connect</span>
          </NavLink>
          <nav className="flex flex-wrap items-center justify-end gap-1 text-sm">
            <NavLink to={ROUTES.DASHBOARD} className={linkClass}>
              Dashboard
            </NavLink>
            <NavLink to={ROUTES.BROWSE} className={linkClass}>
              Browse
            </NavLink>
            <NavLink to={ROUTES.PREVIEW} className={linkClass}>
              Preview
            </NavLink>
            <NavLink to={ROUTES.QUOTES} className={linkClass}>
              Quotes
            </NavLink>
            <NavLink to={ROUTES.HISTORY} className={linkClass}>
              History
            </NavLink>
            <NavLink to={ROUTES.PROFILE} className={linkClass}>
              Profile
            </NavLink>
            <button
              type="button"
              onClick={() => logout()}
              className="ml-2 px-3 py-2 text-sm text-gray-500 hover:text-red-400 transition"
            >
              Log out
            </button>
          </nav>
          </div>
        </div>
      </header>
      <div className="w-full overflow-x-hidden px-4 sm:px-6 lg:px-8 py-6 sm:py-8">{children}</div>
    </div>
  )
}
