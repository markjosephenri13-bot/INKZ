import React from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  Briefcase,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  History,
  ImageIcon,
  Lock,
  Shield,
  ShoppingBag,
  Smartphone,
  Store,
  Upload,
  User,
  WandSparkles,
} from 'lucide-react'
import TattooPreviewStudio from '@components/booking/TattooPreviewStudio'
import { useAuthContext } from '@context/AuthContext'
import { useInquiry } from '@hooks/booking/useQuote'
import { getArtists } from '@services/supabase/artists.service'
import { ROUTES } from '@utils/constants'

const STEPS = [
  { id: 1, label: 'Service' },
  { id: 2, label: 'Artist & Time' },
  { id: 3, label: 'Design Details' },
  { id: 4, label: 'Payment' },
  { id: 5, label: 'Review & Confirm' },
]

const TIMELINE_OPTIONS = [
  'As soon as possible',
  '1-3 months',
  '3-6 months',
  '6+ months',
  'Flexible',
]

const SIZE_OPTIONS = [
  { id: 'tiny', label: 'Tiny', range: '< 2 in', price: 80, deposit: 20 },
  { id: 'small', label: 'Small', range: '2-4 in', price: 150, deposit: 20 },
  { id: 'medium', label: 'Medium', range: '4-7 in', price: 300, deposit: 20 },
  { id: 'large', label: 'Large', range: '7-12 in', price: 600, deposit: 20 },
  { id: 'sleeve', label: 'Sleeve / Full', range: 'Full coverage', price: 1200, deposit: 20 },
]

const STYLE_PRESETS = [
  { id: 'traditional', label: 'Traditional' },
  { id: 'japanese', label: 'Japanese' },
  { id: 'geometric', label: 'Geometric' },
  { id: 'realism', label: 'Realism' },
]

const PAYMENT_OPTIONS = [
  {
    id: 'card',
    label: 'Credit / Debit Card',
    description: 'Visa, Mastercard, Amex',
    icon: CreditCard,
  },
  {
    id: 'wallet',
    label: 'Digital Wallet',
    description: 'Apple Pay · Google Pay',
    icon: Smartphone,
  },
  {
    id: 'studio',
    label: 'Pay at Studio',
    description: 'Cash or card on the day',
    icon: Store,
  },
]

const FALLBACK_TIME_SLOTS = ['10:00 AM', '12:30 PM', '2:00 PM', '4:30 PM', '6:00 PM']
const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1611501275019-81351447bff4?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1590246815117-b2c59b3f3a34?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1562962230-16e4623d36e6?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1542728928-1413d1894ed1?auto=format&fit=crop&w=900&q=80',
]

function formatCurrency(value) {
  return `from $${value}`
}

function formatDayLabel(key) {
  if (!key) return ''
  return key.charAt(0).toUpperCase() + key.slice(1)
}

function normalizeSchedule(schedule) {
  if (!schedule || typeof schedule !== 'object' || Array.isArray(schedule)) {
    return []
  }

  return Object.entries(schedule).map(([day, slots]) => ({
    day,
    slots: Array.isArray(slots) ? slots.filter(Boolean) : [],
  }))
}

function getArtistTimeOptions(artist, selectedDate) {
  const dayKey = selectedDate
    ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase()
    : ''

  const schedule = artist?.schedule
  const daySlots =
    dayKey && schedule && typeof schedule === 'object' && !Array.isArray(schedule)
      ? schedule[dayKey]
      : null

  if (Array.isArray(daySlots) && daySlots.length > 0) {
    return daySlots
  }

  return artist?.availability === false ? [] : FALLBACK_TIME_SLOTS
}

function getStyleImages(selectedArtist) {
  const images = Array.isArray(selectedArtist?.gallery_images) && selectedArtist.gallery_images.length > 0
    ? selectedArtist.gallery_images
    : FALLBACK_IMAGES

  return STYLE_PRESETS.map((style, index) => ({
    ...style,
    image: images[index % images.length],
  }))
}

function StepPill({ step, currentStep }) {
  const isDone = currentStep > step.id
  const isActive = currentStep === step.id

  return (
    <div className="flex min-w-0 items-center">
      <div
        className={`flex h-5 w-5 shrink-0 items-center justify-center border text-[9px] lg:h-6 lg:w-6 lg:text-[10px] xl:h-7 xl:w-7 xl:text-[11px] ${
          isActive
            ? 'border-[#eb2626] bg-[#eb2626] text-white'
            : isDone
              ? 'border-[#eb2626] text-[#eb2626]'
              : 'border-white/10 text-white/25'
        }`}
      >
        {isDone ? <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : step.id}
      </div>
      <span
        className={`ml-1 whitespace-nowrap text-[9px] sm:text-[10px] lg:ml-2 lg:text-[11px] xl:ml-3 xl:text-xs ${
          isActive || isDone ? 'text-white' : 'text-white/25'
        }`}
      >
        {step.label}
      </span>
      {step.id < STEPS.length ? (
        <span
          className={`mx-1 h-px min-w-[4px] flex-1 sm:min-w-[6px] lg:mx-2 lg:min-w-[10px] xl:mx-3 xl:min-w-[20px] ${
            currentStep > step.id ? 'bg-[#eb2626]' : 'bg-white/12'
          }`}
        />
      ) : null}
    </div>
  )
}

export default function SubmitInquiryPage() {
  const { artistId } = useParams()
  const navigate = useNavigate()
  const fileInputRef = React.useRef(null)
  const { user } = useAuthContext()
  const { submitDesignInquiry, submitting } = useInquiry()

  const [artists, setArtists] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')
  const [formError, setFormError] = React.useState('')
  const [currentStep, setCurrentStep] = React.useState(2)
  const [selectedArtistId, setSelectedArtistId] = React.useState(artistId || '')
  const [selectedStyle, setSelectedStyle] = React.useState(STYLE_PRESETS[0].id)
  const [selectedSizeId, setSelectedSizeId] = React.useState('small')
  const [uploadedFileName, setUploadedFileName] = React.useState('')
  const [previewConfirmed, setPreviewConfirmed] = React.useState(false)
  const [previewImage, setPreviewImage] = React.useState('')
  const [paymentMethod, setPaymentMethod] = React.useState('')
  const [bookingComplete, setBookingComplete] = React.useState(false)
  const [form, setForm] = React.useState({
    date: '',
    time: '',
    preferredTimeline: TIMELINE_OPTIONS[0],
    designDescription: '',
  })

  React.useEffect(() => {
    let cancelled = false

    setLoading(true)
    setError('')

    getArtists()
      .then((data) => {
        if (cancelled) return
        const nextArtists = data ?? []
        setArtists(nextArtists)

        if (!artistId && !selectedArtistId && nextArtists.length > 0) {
          const firstAvailable = nextArtists.find((artist) => artist.availability !== false)
          setSelectedArtistId(firstAvailable?.id || nextArtists[0].id)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err?.message || 'Failed to load artists.')
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [artistId, selectedArtistId])

  React.useEffect(() => {
    if (artistId) {
      setSelectedArtistId(artistId)
    }
  }, [artistId])

  const selectedArtist = React.useMemo(
    () => artists.find((artist) => artist.id === selectedArtistId) || null,
    [artists, selectedArtistId]
  )

  const styleCards = React.useMemo(() => getStyleImages(selectedArtist), [selectedArtist])
  const selectedSize = React.useMemo(
    () => SIZE_OPTIONS.find((size) => size.id === selectedSizeId) || SIZE_OPTIONS[1],
    [selectedSizeId]
  )
  const scheduleEntries = React.useMemo(
    () => normalizeSchedule(selectedArtist?.schedule),
    [selectedArtist]
  )
  const timeOptions = React.useMemo(
    () => getArtistTimeOptions(selectedArtist, form.date),
    [selectedArtist, form.date]
  )

  React.useEffect(() => {
    if (!timeOptions.includes(form.time)) {
      setForm((prev) => ({ ...prev, time: '' }))
    }
  }, [form.time, timeOptions])

  const handleFormChange = (event) => {
    const { name, value } = event.target
    setFormError('')
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleArtistChange = (artistIdValue) => {
    setSelectedArtistId(artistIdValue)
    setFormError('')
    setForm((prev) => ({
      ...prev,
      time: '',
    }))
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    setUploadedFileName(file?.name || '')
  }

  const handleStyleSelect = (style) => {
    setSelectedStyle(style.id)
  }

  const validateStep = (step) => {
    if (step === 2) {
      if (!selectedArtistId) return 'Please choose an artist.'
      if (!form.date || !form.time) return 'Please choose a date and time.'
    }

    if (step === 3 && !previewConfirmed) {
      return 'Please use the preview tool and click Confirm in Design Details.'
    }

    return ''
  }

  const handleNext = () => {
    const nextError = validateStep(currentStep)
    if (nextError) {
      setFormError(nextError)
      return
    }
    setFormError('')
    setCurrentStep((prev) => Math.min(5, prev + 1))
  }

  const handleBack = () => {
    if (bookingComplete) {
      setBookingComplete(false)
      setCurrentStep(5)
      return
    }

    setCurrentStep((prev) => Math.max(2, prev - 1))
  }

  const handlePreviewConfirm = (exportedPreview) => {
    setPreviewConfirmed(true)
    if (exportedPreview) {
      setPreviewImage(exportedPreview)
    }
    setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')

    if (currentStep !== 5) {
      handleNext()
      return
    }

    if (!selectedArtistId) {
      setFormError('Please select an artist before confirming.')
      return
    }

    const selectedStyleLabel =
      STYLE_PRESETS.find((style) => style.id === selectedStyle)?.label || 'Custom'

    const summary = [
      form.designDescription.trim() || `${selectedStyleLabel} tattoo request`,
      `Style: ${selectedStyleLabel}`,
      `Size: ${selectedSize.label} (${selectedSize.range})`,
      `Preferred artist: ${selectedArtist?.name || 'Not specified'}`,
      `Preferred date: ${form.date || 'Not set'}`,
      `Preferred time: ${form.time || 'Not set'}`,
      `Preferred timeline: ${form.preferredTimeline}`,
      previewConfirmed ? 'Preview confirmed: Yes' : 'Preview confirmed: No',
      paymentMethod
        ? `Payment method selected in UI: ${PAYMENT_OPTIONS.find((option) => option.id === paymentMethod)?.label}`
        : 'Payment method selected in UI: None',
      uploadedFileName ? `Reference image: ${uploadedFileName}` : '',
      previewImage ? 'Preview image exported and reviewed.' : '',
    ]
      .filter(Boolean)
      .join('\n')

    try {
      await submitDesignInquiry({
        client_id: user?.id,
        artist_id: selectedArtistId,
        design_description: summary,
      })
      setBookingComplete(true)
    } catch (err) {
      setFormError(err?.message || 'Failed to submit inquiry.')
    }
  }

  const handleBookAnother = () => {
    setBookingComplete(false)
    setCurrentStep(2)
    setSelectedStyle(STYLE_PRESETS[0].id)
    setSelectedSizeId('small')
    setUploadedFileName('')
    setPreviewConfirmed(false)
    setPreviewImage('')
    setPaymentMethod('')
    setFormError('')
    setForm({
      date: '',
      time: '',
      preferredTimeline: TIMELINE_OPTIONS[0],
      designDescription: '',
    })
  }

  if (loading) {
    return (
      <div className="grid min-h-[78vh] gap-0 rounded-[20px] border border-white/10 bg-[#0b0b0b] lg:grid-cols-[220px_minmax(240px,300px)_minmax(0,1fr)] xl:grid-cols-[240px_minmax(260px,320px)_minmax(0,1fr)]">
        <div className="border-r border-white/6 p-6">
          <div className="h-11 animate-pulse rounded-xl bg-white/5" />
        </div>
        <div className="border-r border-white/6 p-6">
          <div className="space-y-4">
            <div className="h-28 animate-pulse rounded-2xl bg-white/5" />
            <div className="h-28 animate-pulse rounded-2xl bg-white/5" />
            <div className="h-28 animate-pulse rounded-2xl bg-white/5" />
          </div>
        </div>
        <div className="p-8">
          <div className="h-12 w-48 animate-pulse rounded-xl bg-white/5" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-red-500/30 bg-red-950/20 px-6 py-8">
        <h1 className="font-serif text-2xl text-red-100">Could not load booking page</h1>
        <p className="mt-3 text-sm text-red-100/75">{error}</p>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid min-h-[78vh] gap-0 overflow-hidden rounded-[20px] border border-white/10 bg-[#0a0a0a] lg:grid-cols-[220px_minmax(240px,300px)_minmax(0,1fr)] xl:grid-cols-[240px_minmax(260px,320px)_minmax(0,1fr)]"
    >
      <aside className="flex flex-col border-r border-white/6 bg-[#0b0b0b]">
        <div className="border-b border-white/6 px-5 py-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleUploadClick}
              className="flex flex-1 items-center justify-center gap-3 rounded-none border border-white/10 px-4 py-4 text-sm uppercase tracking-[0.14em] text-white/65 transition hover:border-white/20 hover:text-white"
            >
              <Upload className="h-4 w-4" />
              Upload Image
            </button>
            <button
              type="button"
              className="flex h-[52px] w-[52px] items-center justify-center border border-white/10 text-white/50 transition hover:text-white"
            >
              <Briefcase className="h-4 w-4" />
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          {uploadedFileName ? <p className="mt-3 truncate text-xs text-white/35">{uploadedFileName}</p> : null}
        </div>

        <nav className="space-y-2 px-4 py-4">
          <button
            type="button"
            className="flex w-full items-center gap-3 bg-[#eb2626] px-4 py-4 text-left text-sm font-medium text-white"
          >
            <CalendarDays className="h-4 w-4" />
            Booking Appointment
          </button>
          <button
            type="button"
            onClick={() => navigate(ROUTES.HISTORY)}
            className="flex w-full items-center gap-3 px-4 py-4 text-left text-sm text-white/55 transition hover:text-white"
          >
            <History className="h-4 w-4" />
            Booking History
          </button>
          <button
            type="button"
            onClick={() => navigate(ROUTES.BROWSE)}
            className="flex w-full items-center gap-3 px-4 py-4 text-left text-sm text-white/55 transition hover:text-white"
          >
            <ImageIcon className="h-4 w-4" />
            Gallery
          </button>
          <button
            type="button"
            className="flex w-full items-center gap-3 px-4 py-4 text-left text-sm text-white/55 transition hover:text-white"
          >
            <ShoppingBag className="h-4 w-4" />
            Products
          </button>
        </nav>

        <div className="mt-auto border-t border-white/6 px-4 py-5">
          <div className="bg-[#111111] p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center bg-[#eb2626] text-sm font-semibold text-white">
                {(user?.user_metadata?.name || user?.email || 'A').slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm text-white">{user?.user_metadata?.name || 'Client User'}</p>
                <p className="truncate text-xs text-white/35">{user?.email || 'client@inkzomia.com'}</p>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="mt-5 rounded-lg bg-[#202225] px-4 py-3 text-sm text-white/75 transition hover:text-white"
          >
            Do not sell or share my personal info
          </button>
        </div>
      </aside>

      <section className="border-r border-white/6 px-4 py-6 sm:px-6 lg:px-5 xl:px-7">
        <p className="text-xs uppercase tracking-[0.32em] text-white/25">Dashboard</p>

        <div className="mt-8">
          <p className="mb-4 text-xs uppercase tracking-[0.32em] text-[#eb2626]">AI Style Recs</p>
          <div className="space-y-4">
            {styleCards.map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => handleStyleSelect(style)}
                className={`group relative block w-full overflow-hidden border text-left transition ${
                  selectedStyle === style.id
                    ? 'border-[#eb2626]/70'
                    : 'border-white/6 hover:border-white/16'
                }`}
              >
                <div className="aspect-[1.18/1] overflow-hidden bg-black">
                  <img
                    src={style.image}
                    alt={style.label}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/55 to-transparent px-4 py-4">
                  <p className="text-xl font-semibold text-white xl:text-2xl">{style.label}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="flex min-h-full min-w-0 flex-col px-4 py-6 sm:px-6 lg:px-5 xl:px-7">
        {!bookingComplete ? (
          <>
            <div className="border-b border-white/8 pb-7">
              <div className="grid grid-cols-5 items-center gap-2 lg:gap-3">
                {STEPS.map((step) => (
                  <StepPill key={step.id} step={step} currentStep={currentStep} />
                ))}
              </div>
            </div>

            <div className="mt-8 flex-1">
              {currentStep === 2 ? (
                <div className="space-y-8">
                  <div>
                    <h1 className="text-3xl font-semibold uppercase tracking-tight text-white sm:text-4xl xl:text-5xl 2xl:text-6xl">
                      Book an Appointment
                    </h1>
                  </div>

                  <div className="border border-white/8 bg-[#0d0d0d] px-5 py-6 sm:px-7 sm:py-8 xl:px-9 xl:py-10">
                    <h2 className="text-2xl font-semibold uppercase text-white sm:text-3xl xl:text-4xl">Artist & Schedule</h2>

                    <div className="mt-10">
                      <div className="flex items-center gap-3 text-sm uppercase tracking-[0.28em] text-white/35">
                        <User className="h-4 w-4" />
                        Choose Your Artist
                      </div>

                      <div className="mt-5 space-y-4">
                        {artists.map((artist) => {
                          const isSelected = selectedArtistId === artist.id
                          const isAvailable = artist.availability !== false

                          return (
                            <button
                              key={artist.id}
                              type="button"
                              onClick={() => isAvailable && handleArtistChange(artist.id)}
                              className={`flex w-full items-center justify-between border px-6 py-5 text-left transition ${
                                isSelected
                                  ? 'border-[#eb2626] bg-[#101010]'
                                  : 'border-white/8 bg-[#101010] hover:border-white/18'
                              } ${!isAvailable ? 'opacity-40' : ''}`}
                            >
                              <div className="flex items-center gap-5">
                                <div className="flex h-11 w-11 items-center justify-center bg-[#181818] text-xl text-[#b9a176]">
                                  {(artist.name || 'A').slice(0, 1).toUpperCase()}
                                </div>
                                <div>
                                  <p className="text-lg text-white sm:text-xl xl:text-2xl">{artist.name}</p>
                                  <p className="mt-1 text-base text-white/35">
                                    {artist.specialty || 'Tattoo artist'}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-4">
                                <p className={isAvailable ? 'text-[#24db5d]' : 'text-white/25'}>
                                  {isAvailable ? 'Available' : 'Booked'}
                                </p>
                                <ChevronRight className="h-5 w-5 text-white/25" />
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div className="mt-10 grid gap-6 xl:grid-cols-2">
                      <div>
                        <label className="mb-3 block text-xs uppercase tracking-[0.3em] text-white/35" htmlFor="date">
                          Date
                        </label>
                        <div className="relative">
                          <CalendarDays className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />
                          <input
                            id="date"
                            name="date"
                            type="date"
                            value={form.date}
                            onChange={handleFormChange}
                            className="w-full border border-white/8 bg-[#171717] px-11 py-4 text-base text-white outline-none transition focus:border-[#eb2626]/70"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-3 block text-xs uppercase tracking-[0.3em] text-white/35" htmlFor="time">
                          Time
                        </label>
                        <div className="relative">
                          <Clock3 className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />
                          <select
                            id="time"
                            name="time"
                            value={form.time}
                            onChange={handleFormChange}
                            disabled={!selectedArtistId || timeOptions.length === 0}
                            className="w-full border border-white/8 bg-[#171717] px-11 py-4 text-base text-white outline-none transition focus:border-[#eb2626]/70 disabled:text-white/25"
                          >
                            <option value="">Select time</option>
                            {timeOptions.map((slot) => (
                              <option key={slot} value={slot}>
                                {slot}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="mt-10">
                      <p className="mb-3 text-xs uppercase tracking-[0.3em] text-white/35">Preferred Timeline</p>
                      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
                        {TIMELINE_OPTIONS.map((option) => (
                          <label
                            key={option}
                            className={`cursor-pointer border px-4 py-4 text-sm transition ${
                              form.preferredTimeline === option
                                ? 'border-[#eb2626] bg-[#241010] text-white'
                                : 'border-white/10 bg-[#111111] text-white/55 hover:border-white/20 hover:text-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="preferredTimeline"
                              value={option}
                              checked={form.preferredTimeline === option}
                              onChange={handleFormChange}
                              className="sr-only"
                            />
                            {option}
                          </label>
                        ))}
                      </div>
                    </div>

                    {scheduleEntries.length > 0 ? (
                      <div className="mt-10">
                        <p className="mb-3 text-xs uppercase tracking-[0.3em] text-white/35">Schedule Snapshot</p>
                        <div className="grid gap-3 xl:grid-cols-4">
                          {scheduleEntries.slice(0, 4).map((entry) => (
                            <div key={entry.day} className="border border-white/8 bg-[#111111] px-4 py-4">
                              <p className="text-sm text-white">{formatDayLabel(entry.day)}</p>
                              <div className="mt-3 flex flex-wrap gap-2">
                                {entry.slots.length > 0 ? (
                                  entry.slots.slice(0, 3).map((slot) => (
                                    <span key={`${entry.day}-${slot}`} className="border border-white/10 px-2 py-1 text-xs text-white/55">
                                      {slot}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-xs text-white/35">No slots</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {currentStep === 3 ? (
                  <div className="border border-white/8 bg-[#0d0d0d] px-5 py-6 sm:px-7 sm:py-8 xl:px-9 xl:py-10">
                    <h2 className="text-2xl font-semibold uppercase text-white sm:text-3xl xl:text-4xl">Design Details</h2>

                  <div className="mt-8 space-y-8">
                    <div>
                      <p className="mb-4 text-xs uppercase tracking-[0.3em] text-white/35">Approximate Size</p>
                      <div className="grid gap-3 xl:grid-cols-5">
                        {SIZE_OPTIONS.map((size) => (
                          <button
                            key={size.id}
                            type="button"
                            onClick={() => setSelectedSizeId(size.id)}
                            className={`border px-4 py-4 text-left transition ${
                              selectedSizeId === size.id
                                ? 'border-[#eb2626] bg-[#2a1111]'
                                : 'border-white/10 bg-transparent hover:border-white/20'
                            }`}
                          >
                            <p className={`text-xl sm:text-2xl ${selectedSizeId === size.id ? 'text-[#eb2626]' : 'text-white'}`}>
                              {size.label}
                            </p>
                            <p className="mt-2 text-sm text-white/35">{size.range}</p>
                            <p className="mt-4 text-lg text-[#eb2626] sm:text-xl">{formatCurrency(size.price)}</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="border border-[#4a1a1a] bg-[#0d0d0d] px-6 py-6">
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center border border-[#4a1a1a] text-[#eb2626]">
                          <WandSparkles className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-3">
                            <p className="text-2xl font-semibold text-white sm:text-3xl xl:text-4xl">{formatCurrency(selectedSize.price)}</p>
                            <p className="text-base text-white/35">
                              {selectedSize.label} - {selectedSize.range}
                            </p>
                          </div>
                          <p className="mt-2 text-sm text-white/35">
                            Final price may vary based on complexity, placement, and artist.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        className="mb-3 block text-xs uppercase tracking-[0.3em] text-white/35"
                        htmlFor="designDescription"
                      >
                        Describe Your Vision
                      </label>
                      <textarea
                        id="designDescription"
                        name="designDescription"
                        rows={5}
                        value={form.designDescription}
                        onChange={handleFormChange}
                        placeholder="Describe your tattoo idea in detail - motifs, mood, colors, symbols, story..."
                        className="w-full border border-white/8 bg-[#171717] px-5 py-4 text-base text-white outline-none transition placeholder:text-white/20 focus:border-[#eb2626]/70"
                      />
                    </div>

                    <div>
                      <p className="mb-4 text-xs uppercase tracking-[0.3em] text-white/35">Preview Tattoo Design</p>
                      <TattooPreviewStudio
                        embedded
                        confirmLabel="Confirm"
                        onConfirm={handlePreviewConfirm}
                        onExportChange={setPreviewImage}
                      />
                      {previewConfirmed ? (
                        <p className="mt-4 text-sm text-[#24db5d]">Preview confirmed and ready for review.</p>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : null}

              {currentStep === 4 ? (
                  <div className="border border-white/8 bg-[#0d0d0d] px-5 py-6 sm:px-7 sm:py-8 xl:px-9 xl:py-10">
                    <h2 className="text-2xl font-semibold uppercase text-white sm:text-3xl xl:text-4xl">Payment Method</h2>
                  <p className="mt-4 text-lg text-white/45">A booking deposit secures your appointment slot.</p>

                  <div className="mt-8 border border-[#4a1a1a] bg-[#1a0e0e] px-5 py-5">
                    <div className="flex items-center gap-4 text-white/85">
                      <AlertCircle className="h-5 w-5 text-[#eb2626]" />
                      <p className="text-lg">
                        A minimum deposit of <span className="text-[#eb2626]">${selectedSize.deposit}</span> is
                        required to confirm your booking.
                      </p>
                    </div>
                  </div>

                  <div className="mt-10">
                    <p className="mb-4 text-xs uppercase tracking-[0.3em] text-white/35">Select Method</p>
                    <div className="space-y-4">
                      {PAYMENT_OPTIONS.map((option) => {
                        const Icon = option.icon
                        const isSelected = paymentMethod === option.id

                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setPaymentMethod(option.id)}
                            className={`flex w-full items-center justify-between border px-6 py-5 text-left transition ${
                              isSelected
                                ? 'border-[#eb2626] bg-[#121212]'
                                : 'border-white/8 bg-[#101010] hover:border-white/18'
                            }`}
                          >
                            <div className="flex items-center gap-5">
                              <div className="flex h-11 w-11 items-center justify-center bg-[#181818] text-white/45">
                                <Icon className="h-5 w-5" />
                              </div>
                              <div>
                                <p className="text-lg text-white sm:text-xl xl:text-2xl">{option.label}</p>
                                <p className="mt-1 text-base text-white/35">{option.description}</p>
                              </div>
                            </div>
                            <div className={`h-6 w-6 border ${isSelected ? 'border-[#eb2626] bg-[#eb2626]' : 'border-white/20'}`}>
                              {isSelected ? <Check className="h-5 w-5 text-white" /> : null}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="mt-10 flex flex-wrap items-center justify-center gap-10 text-sm text-white/25">
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4" />
                      SSL Encrypted
                    </div>
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      PCI Compliant
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4" />
                      Secure Checkout
                    </div>
                  </div>
                </div>
              ) : null}

              {currentStep === 5 ? (
                  <div className="border border-white/8 bg-[#0d0d0d] px-5 py-6 sm:px-7 sm:py-8 xl:px-9 xl:py-10">
                    <h2 className="text-2xl font-semibold uppercase text-white sm:text-3xl xl:text-4xl">Review & Confirm</h2>
                  <p className="mt-6 text-lg text-white/45">
                    Please review your booking details before submitting. Our team will confirm within 24 hours.
                  </p>

                  <div className="mt-10 grid gap-4 xl:grid-cols-2">
                    {[
                      ['Service', STYLE_PRESETS.find((style) => style.id === selectedStyle)?.label || 'Not selected'],
                      ['Artist', selectedArtist?.name || 'Not selected'],
                      ['Date', form.date || 'Not set'],
                      ['Time', form.time || 'Not set'],
                      ['Size', `${selectedSize.label} (${selectedSize.range})`],
                      ['Style', STYLE_PRESETS.find((style) => style.id === selectedStyle)?.label || 'Not set'],
                      ['Timeline', form.preferredTimeline || 'Not set'],
                      ['References', previewImage ? '1 preview image' : uploadedFileName ? '1 image(s)' : '0 image(s)'],
                      ['Payment', PAYMENT_OPTIONS.find((option) => option.id === paymentMethod)?.label || 'Not selected'],
                    ].map(([label, value]) => (
                      <div key={label} className="bg-[#1a1a1a] px-6 py-5">
                        <p className="text-xs uppercase tracking-[0.3em] text-[#eb2626]">{label}</p>
                        <p className="mt-3 text-xl text-white sm:text-2xl xl:text-3xl">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {formError ? (
              <div className="mt-5 border border-red-500/25 bg-red-950/20 px-4 py-3 text-sm text-red-100/85">
                {formError}
              </div>
            ) : null}

            <div className="mt-10 border-t border-white/8 pt-7">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-3 text-xl text-white/65 transition hover:text-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                  Back
                </button>

                <button
                  type={currentStep === 5 ? 'submit' : 'button'}
                  onClick={currentStep === 5 ? undefined : handleNext}
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-3 bg-[#eb2626] px-9 py-4 text-xl font-medium text-white transition hover:bg-[#ff3232] disabled:cursor-not-allowed disabled:bg-[#6a2525] disabled:text-white/55"
                >
                  {currentStep === 5 ? (submitting ? 'Submitting' : 'Confirm Booking') : 'Continue'}
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center px-10 text-center">
            <div className="flex h-24 w-24 items-center justify-center bg-[#eb2626] text-white">
              <Check className="h-10 w-10" />
            </div>
            <h2 className="mt-10 text-3xl font-semibold uppercase tracking-tight text-white sm:text-5xl xl:text-6xl 2xl:text-7xl">
              Booking Confirmed
            </h2>
            <p className="mt-8 max-w-3xl text-2xl text-white/45">
              Your appointment request has been submitted. You'll receive a confirmation within 24 hours.
            </p>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
              {[
                ['Service', STYLE_PRESETS.find((style) => style.id === selectedStyle)?.label || '—'],
                ['Artist', selectedArtist?.name || '—'],
                ['Date', form.date || '—'],
                ['Time', form.time || '—'],
                ['Estimated Price', formatCurrency(selectedSize.price)],
                ['Deposit Paid', `$${selectedSize.deposit}`],
              ].map(([label, value]) => (
                <div key={label} className="min-w-[145px] bg-[#151515] px-6 py-5 text-left">
                  <p className="text-xs uppercase tracking-[0.3em] text-[#eb2626]">{label}</p>
                  <p className="mt-3 text-xl text-white sm:text-2xl xl:text-3xl">{value}</p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleBookAnother}
              className="mt-12 border border-[#eb2626] px-10 py-5 text-xl uppercase tracking-[0.12em] text-[#eb2626] transition hover:bg-[#eb2626] hover:text-white"
            >
              Book Another
            </button>
          </div>
        )}
      </section>

      <button
        type="button"
        className="fixed bottom-7 right-7 flex h-16 w-16 items-center justify-center bg-[#eb2626] text-white shadow-[0_18px_40px_rgba(235,38,38,0.25)] transition hover:bg-[#ff3232]"
      >
        <Briefcase className="h-6 w-6" />
      </button>
    </form>
  )
}
