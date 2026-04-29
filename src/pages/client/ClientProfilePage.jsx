import React from 'react'
import { useAuthContext } from '@context/AuthContext'

export default function ClientProfilePage() {
  const { user } = useAuthContext()
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Profile</h1>
      <dl className="text-gray-400 space-y-2 text-sm">
        <div>
          <dt className="text-gray-500">Email</dt>
          <dd>{user?.email ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Name</dt>
          <dd>{user?.user_metadata?.name ?? '—'}</dd>
        </div>
      </dl>
    </div>
  )
}
