import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { getArtistById } from '@services/supabase/artists.service'
import { ROUTES } from '@utils/constants'

export default function ArtistDetailPage() {
  const { id } = useParams()
  const [artist, setArtist] = React.useState(null)

  React.useEffect(() => {
    if (!id) return
    let c = false
    getArtistById(id)
      .then((d) => {
        if (!c) setArtist(d)
      })
      .catch(() => {
        if (!c) setArtist(null)
      })
    return () => {
      c = true
    }
  }, [id])

  if (!artist) {
    return <p className="text-gray-500">Loading or not found…</p>
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">{artist.name}</h1>
      <p className="text-gray-400 mt-2">{artist.specialty}</p>
      <Link
        to={`${ROUTES.INQUIRY}/${artist.id}`}
        className="inline-block mt-6 text-yellow-600 hover:text-yellow-500"
      >
        Request a quote →
      </Link>
    </div>
  )
}
