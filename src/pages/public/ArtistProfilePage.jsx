import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getArtistById } from '@services/supabase/artists.service'

export default function ArtistProfilePage() {
  const { id } = useParams()
  const [artist, setArtist] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      setError('Missing artist id')
      return
    }
    let cancelled = false
    ;(async () => {
      try {
        const data = await getArtistById(id)
        if (!cancelled) setArtist(data)
      } catch (e) {
        if (!cancelled) setError(e?.message ?? 'Could not load artist')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [id])

  if (loading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center text-gray-400">
        Loading profile…
      </div>
    )
  }

  if (error || !artist) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-red-400 mb-6">{error || 'Artist not found.'}</p>
        <Link to="/artists" className="text-yellow-600 hover:text-yellow-500 font-medium">
          ← Back to artists
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/artists" className="text-sm text-yellow-600 hover:text-yellow-500 mb-8 inline-block">
        ← All artists
      </Link>
      <h1 className="text-3xl font-bold text-gray-100 mt-2">{artist.name}</h1>
      {artist.specialty ? (
        <p className="text-yellow-600/90 mt-2">{artist.specialty}</p>
      ) : null}
      {artist.bio ? (
        <p className="text-gray-400 mt-6 leading-relaxed whitespace-pre-wrap">{artist.bio}</p>
      ) : (
        <p className="text-gray-500 mt-6">No bio yet.</p>
      )}
    </div>
  )
}
