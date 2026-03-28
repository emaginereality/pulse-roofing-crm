'use client'

import { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const REASONS = [
  'Visible roof damage',
  'Free quote / inspection requested',
  'Neighbor referral',
  'Storm damage concern',
  'Follow up later',
]

const FOLLOWUP_OPTIONS = [
  { label: '1 day', value: 1 },
  { label: '3 days', value: 3 },
  { label: '1 week', value: 7 },
  { label: '2 weeks', value: 14 },
]

const TENANT_NAMES: Record<string, string> = {
  pulse: 'Pulse Roofing',
  telgi: 'Telgi Roofing',
}

export default function CapturePage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [reason, setReason] = useState('')
  const [interest, setInterest] = useState<'Hot' | 'Warm' | 'Cold' | ''>('')
  const [followupDays, setFollowupDays] = useState(3)
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [locating, setLocating] = useState(false)

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    router.push('/login')
    return null
  }

  const tenantName = TENANT_NAMES[session?.user?.tenant_id || ''] || 'Roofing CRM'

  async function handleUseLocation() {
    if (!navigator.geolocation) {
      alert('GPS unavailable — enter address manually')
      return
    }

    setLocating(true)

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        const googleKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY

        if (googleKey) {
          try {
            const res = await fetch(
              `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${googleKey}`
            )
            const data = await res.json()
            if (data.results?.[0]?.formatted_address) {
              setAddress(data.results[0].formatted_address)
            } else {
              setAddress(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`)
            }
          } catch {
            setAddress(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`)
          }
        } else {
          alert('GPS unavailable — enter address manually')
        }
        setLocating(false)
      },
      () => {
        alert('GPS unavailable — enter address manually')
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!interest) return

    setSubmitting(true)
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          address,
          reason,
          interest,
          followup_days: followupDays,
        }),
      })

      setSuccess(true)
      setName('')
      setPhone('')
      setAddress('')
      setReason('')
      setInterest('')
      setFollowupDays(3)

      setTimeout(() => setSuccess(false), 5000)
    } catch (err) {
      console.error('Failed to submit lead:', err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-[#185FA5] text-white px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold">{tenantName}</h1>
          <p className="text-sm text-blue-200">{session?.user?.name}</p>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="text-sm bg-white/20 active:bg-white/30 px-3 py-2 rounded transition-colors"
        >
          Sign Out
        </button>
      </header>

      {/* Success Banner */}
      {success && (
        <div className="bg-green-500 text-white px-4 py-3 text-center">
          <p className="font-medium">Lead logged successfully!</p>
          <Link href="/board" className="underline text-sm">
            View on the board
          </Link>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-4 space-y-4 max-w-lg mx-auto">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Homeowner Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="First and last name"
            required
            className="w-full px-4 py-4 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-[#185FA5] focus:border-transparent outline-none"
          />
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone Number
          </label>
          <input
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone number"
            required
            className="w-full px-4 py-4 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-[#185FA5] focus:border-transparent outline-none"
          />
        </div>

        {/* Address */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Property Address
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street address, city, state"
              required
              className="flex-1 px-4 py-4 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-[#185FA5] focus:border-transparent outline-none"
            />
            <button
              type="button"
              onClick={handleUseLocation}
              disabled={locating}
              className="px-4 py-4 bg-gray-100 border border-gray-300 rounded-lg active:bg-gray-200 transition-colors shrink-0"
              title="Use my location"
            >
              {locating ? (
                <span className="text-gray-400">...</span>
              ) : (
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Reason */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Reason for Callback
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
            className="w-full px-4 py-4 border border-gray-300 rounded-lg text-lg bg-white focus:ring-2 focus:ring-[#185FA5] focus:border-transparent outline-none appearance-none"
          >
            <option value="">Select a reason...</option>
            {REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        {/* Interest Level */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Interest Level
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setInterest('Hot')}
              className={`py-4 rounded-lg text-lg font-medium transition-colors ${
                interest === 'Hot'
                  ? 'bg-red-400 text-white'
                  : 'bg-white border-2 border-red-300 text-red-500'
              }`}
            >
              Hot
            </button>
            <button
              type="button"
              onClick={() => setInterest('Warm')}
              className={`py-4 rounded-lg text-lg font-medium transition-colors ${
                interest === 'Warm'
                  ? 'bg-amber-400 text-white'
                  : 'bg-white border-2 border-amber-300 text-amber-500'
              }`}
            >
              Warm
            </button>
            <button
              type="button"
              onClick={() => setInterest('Cold')}
              className={`py-4 rounded-lg text-lg font-medium transition-colors ${
                interest === 'Cold'
                  ? 'bg-blue-400 text-white'
                  : 'bg-white border-2 border-blue-300 text-blue-500'
              }`}
            >
              Cold
            </button>
          </div>
        </div>

        {/* Follow-up */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Follow-up In
          </label>
          <select
            value={followupDays}
            onChange={(e) => setFollowupDays(Number(e.target.value))}
            className="w-full px-4 py-4 border border-gray-300 rounded-lg text-lg bg-white focus:ring-2 focus:ring-[#185FA5] focus:border-transparent outline-none appearance-none"
          >
            {FOLLOWUP_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting || !interest}
          className="w-full bg-[#185FA5] text-white py-4 rounded-lg text-lg font-medium active:bg-[#14508a] disabled:opacity-50 transition-colors"
        >
          {submitting ? 'Logging...' : 'Log Lead'}
        </button>
      </form>
    </div>
  )
}
