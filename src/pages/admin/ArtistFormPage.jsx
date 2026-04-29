import React from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createArtist, getArtistById, updateArtist } from '@services/supabase/artists.service'
import { ROUTES } from '@utils/constants'

export default function ArtistFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = React.useState(false)
  const [loading, setLoading] = React.useState(Boolean(id))
  const [error, setError] = React.useState('')
  const [form, setForm] = React.useState({
    name: '',
    specialty: '',
    bio: '',
    availability: true,
    schedule: '',
    gallery_images: '',
  })

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const validatePayload = () => {
    if (!form.name.trim()) {
      return 'Artist name is required.'
    }

    let schedule = {}
    if (form.schedule.trim()) {
      try {
        schedule = JSON.parse(form.schedule)
      } catch {
        return 'Schedule must be valid JSON (example: {"monday":["10:00","13:00"]}).'
      }
    }

    let galleryImages = []
    if (form.gallery_images.trim()) {
      galleryImages = form.gallery_images
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
      const invalidUrl = galleryImages.find((url) => !/^https?:\/\//i.test(url))
      if (invalidUrl) {
        return 'Each gallery image must be a valid URL starting with http:// or https://.'
      }
    }

    return {
      name: form.name.trim(),
      specialty: form.specialty.trim() || null,
      bio: form.bio.trim() || null,
      availability: form.availability,
      schedule,
      gallery_images: galleryImages,
    }
  }

  React.useEffect(() => {
    if (!id) return
    let cancelled = false
    setLoading(true)
    setError('')

    getArtistById(id)
      .then((artist) => {
        if (cancelled || !artist) return
        setForm({
          name: artist.name || '',
          specialty: artist.specialty || '',
          bio: artist.bio || '',
          availability: artist.availability !== false,
          schedule: artist.schedule ? JSON.stringify(artist.schedule, null, 2) : '',
          gallery_images: Array.isArray(artist.gallery_images) ? artist.gallery_images.join('\n') : '',
        })
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || 'Failed to load artist.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const payload = validatePayload()
    if (typeof payload === 'string') {
      setError(payload)
      return
    }

    setSubmitting(true)
    try {
      if (id) {
        await updateArtist(id, payload)
      } else {
        await createArtist(payload)
      }
      navigate(ROUTES.ADMIN_ARTISTS)
    } catch (err) {
      setError(err?.message || 'Failed to save artist.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-3xl space-y-4">
        <div className="h-8 w-44 animate-pulse rounded-full bg-white/10" />
        <div className="h-5 w-80 animate-pulse rounded-full bg-white/5" />
        <div className="h-64 animate-pulse rounded-2xl border border-white/10 bg-white/5" />
      </div>
    )
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-2">{id ? 'Edit artist' : 'New artist'}</h1>
      <p className="text-gray-400 text-sm mb-6">
        Add artist details for client browsing and booking.
      </p>

      {error ? (
        <div className="mb-4 rounded-lg border border-red-500/40 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-300" htmlFor="name">Name</label>
          <input
            id="name"
            name="name"
            value={form.name}
            onChange={handleChange}
            className="w-full rounded-lg border border-neutral-700 bg-black px-3 py-2 text-gray-100 focus:border-yellow-600 focus:outline-none"
            placeholder="Artist full name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-gray-300" htmlFor="specialty">Specialty</label>
          <input
            id="specialty"
            name="specialty"
            value={form.specialty}
            onChange={handleChange}
            className="w-full rounded-lg border border-neutral-700 bg-black px-3 py-2 text-gray-100 focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. Blackwork, Fine Line, Realism"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-gray-300" htmlFor="bio">Bio</label>
          <textarea
            id="bio"
            name="bio"
            value={form.bio}
            onChange={handleChange}
            rows={4}
            className="w-full rounded-lg border border-neutral-700 bg-black px-3 py-2 text-gray-100 focus:border-yellow-600 focus:outline-none"
            placeholder="Short artist profile shown on client pages"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-gray-300" htmlFor="schedule">Schedule (JSON)</label>
          <textarea
            id="schedule"
            name="schedule"
            value={form.schedule}
            onChange={handleChange}
            rows={3}
            className="w-full rounded-lg border border-neutral-700 bg-black px-3 py-2 text-gray-100 focus:border-yellow-600 focus:outline-none font-mono text-sm"
            placeholder='{"monday":["10:00","13:00"]}'
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-gray-300" htmlFor="gallery_images">Gallery Image URLs (one per line)</label>
          <textarea
            id="gallery_images"
            name="gallery_images"
            value={form.gallery_images}
            onChange={handleChange}
            rows={3}
            className="w-full rounded-lg border border-neutral-700 bg-black px-3 py-2 text-gray-100 focus:border-yellow-600 focus:outline-none"
            placeholder="https://example.com/image1.jpg"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-gray-300">
          <input
            type="checkbox"
            name="availability"
            checked={form.availability}
            onChange={handleChange}
            className="h-4 w-4 rounded border-neutral-600 bg-black text-yellow-600"
          />
          Available for booking
        </label>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-yellow-600 px-4 py-2 text-black font-semibold hover:bg-yellow-500 disabled:opacity-60"
          >
            {submitting ? 'Saving...' : id ? 'Save artist' : 'Add artist'}
          </button>
          <Link to={ROUTES.ADMIN_ARTISTS} className="text-sm text-gray-400 hover:text-gray-200">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
