'use client'

import { useState } from 'react'
import { supabase, RSVP } from '@/lib/supabase'
import { CheckCircle2, XCircle, Loader2, PartyPopper } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface RSVPFormProps {
  eventId: string
  existingRsvps: RSVP[]
}

export default function RSVPForm({ eventId, existingRsvps }: RSVPFormProps) {
  const router = useRouter()
  const [parentName, setParentName] = useState('')
  const [playerName, setPlayerName] = useState('')
  const [loading, setLoading]       = useState(false)
  const [submitted, setSubmitted]   = useState<'available' | 'unavailable' | null>(null)
  const [error, setError]           = useState('')

  const handleSubmit = async (status: 'available' | 'unavailable') => {
    if (!parentName.trim() || !playerName.trim()) {
      setError('Please fill in both your name and the player\'s name')
      return
    }
    setError('')
    setLoading(true)

    try {
      const { error: dbError } = await supabase
        .from('rsvp')
        .upsert(
          { event_id: eventId, parent_name: parentName.trim(), player_name: playerName.trim(), status },
          { onConflict: 'event_id,player_name' }
        )
      if (dbError) throw dbError

      setSubmitted(status)
      setTimeout(() => {
        router.refresh()
        setSubmitted(null)
        setParentName('')
        setPlayerName('')
      }, 2500)
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="card p-8 text-center animate-scale-in">
        {submitted === 'available' ? (
          <>
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <PartyPopper className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-xl font-black text-gray-900">You're in! 🎉</p>
            <p className="text-gray-500 text-sm mt-1">Coach has been notified. See you there!</p>
          </>
        ) : (
          <>
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
            <p className="text-xl font-black text-gray-900">Got it 👍</p>
            <p className="text-gray-500 text-sm mt-1">Thanks for letting the coach know.</p>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="card p-5 space-y-4">
      <div>
        <h3 className="font-black text-gray-900 text-lg">Your RSVP</h3>
        <p className="text-gray-500 text-sm mt-0.5">Takes 10 seconds. Coach will thank you! ⚽</p>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
            Your Name (Parent / Guardian)
          </label>
          <input
            type="text"
            value={parentName}
            onChange={e => setParentName(e.target.value)}
            placeholder="e.g. Sarah Chen"
            className="field-input"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
            Player's Name
          </label>
          <input
            type="text"
            value={playerName}
            onChange={e => setPlayerName(e.target.value)}
            placeholder="e.g. Liam Chen"
            className="field-input"
          />
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 font-medium">
          ⚠️ {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => handleSubmit('available')}
          disabled={loading}
          className="btn-going"
        >
          {loading
            ? <Loader2 className="w-4 h-4 animate-spin" />
            : <CheckCircle2 className="w-4 h-4" />
          }
          I'm Going!
        </button>
        <button
          onClick={() => handleSubmit('unavailable')}
          disabled={loading}
          className="btn-cantgo"
        >
          {loading
            ? <Loader2 className="w-4 h-4 animate-spin" />
            : <XCircle className="w-4 h-4" />
          }
          Can't Make It
        </button>
      </div>

      <p className="text-center text-xs text-gray-400">
        Already responded? Submit again to update ✏️
      </p>
    </div>
  )
}
