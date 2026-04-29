import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getArtists } from '@services/supabase/artists.service'

export default function ArtistsPage() {
  const [artists, setArtists] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const data = await getArtists()
        if (!cancelled) setArtists(data ?? [])
      } catch (e) {
        if (!cancelled) setError(e?.message ?? 'Could not load artists')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center text-gray-400">
        Loading artists…
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-red-400">
        {error}
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-100 mb-2">Artists</h1>
      <p className="text-gray-400 mb-10">Browse our team and view profiles.</p>

      {artists.length === 0 ? (
        <p className="text-gray-500">No artists listed yet.</p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {artists.map((a) => (
            <li key={a.id}>
              <Link
                to={`/artists/${a.id}`}
                className="block rounded-xl border border-neutral-800 bg-neutral-900/50 p-6 hover:border-yellow-600/50 transition"
              >
                <h2 className="text-lg font-semibold text-gray-100">{a.name}</h2>
                {a.specialty ? (
                  <p className="text-sm text-yellow-600/90 mt-1">{a.specialty}</p>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
