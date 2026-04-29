import React from 'react'
import { Link } from 'react-router-dom'
import { getArtists } from '@services/supabase/artists.service'
import { ROUTES } from '@utils/constants'

export default function ManageArtistsPage() {
  const [artists, setArtists] = React.useState([])

  React.useEffect(() => {
    getArtists().then(setArtists).catch(() => setArtists([]))
  }, [])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Artists</h1>
        <Link
          to={ROUTES.ADMIN_ARTIST_NEW}
          className="px-4 py-2 bg-yellow-600 text-black font-semibold rounded-lg hover:bg-yellow-500"
        >
          Add artist
        </Link>
      </div>
      <ul className="space-y-2">
        {artists.map((a) => (
          <li key={a.id} className="flex justify-between border border-neutral-800 rounded-lg p-4">
            <span>{a.name}</span>
            <Link to={ROUTES.ADMIN_ARTIST_EDIT(a.id)} className="text-yellow-600 hover:text-yellow-500">
              Edit
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
