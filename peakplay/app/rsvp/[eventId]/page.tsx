import { supabase, Event, RSVP } from '@/lib/supabase'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, MapPin, Clock, Shield, Shirt } from 'lucide-react'
import { format } from 'date-fns'
import RSVPForm from '@/components/RSVPForm'

async function getEvent(id: string): Promise<Event | null> {
  if (!supabase) return null
  const { data } = await supabase.from('events').select('*').eq('id', id).single()
  return data
}

async function getRSVPs(eventId: string): Promise<RSVP[]> {
  if (!supabase) return []
  const { data } = await supabase
    .from('rsvp')
    .select('*')
    .eq('event_id', eventId)
    .order('created_at', { ascending: false })
  return data || []
}

export default async function RSVPPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params
  const event = await getEvent(eventId)
  if (!event) notFound()

  const rsvps     = await getRSVPs(eventId)
  const available   = rsvps.filter(r => r.status === 'available')
  const unavailable = rsvps.filter(r => r.status === 'unavailable')

  return (
    <main className="min-h-screen" style={{ background: 'var(--bg-page)' }}>

      {/* ── Header ─────────────────────────────────── */}
      <div className="hero-pattern px-4 pt-12 pb-6 text-gray-900">
        <div className="max-w-lg mx-auto">
          <Link href="javascript:history.back()"
            className="inline-flex items-center gap-2 text-gray-700 hover:text-gray-900 text-sm mb-5 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <div className="flex items-center gap-3">
            <span className={`badge border ${event.type === 'match' ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-blue-100 text-blue-800 border-blue-200'}`}>
              {event.type === 'match' ? '⚽ Match' : '🏃 Training'}
            </span>
          </div>
          <h1 className="text-2xl font-black mt-2 leading-tight">{event.title}</h1>
          <p className="text-gray-700 text-sm mt-1">
            {format(new Date(event.datetime), 'EEEE, d MMMM · h:mm a')}
          </p>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 -mt-2 pb-20 space-y-5">

        {/* ── Event Details ────────────────────────── */}
        <div className="card p-4 space-y-2">
          <div className="space-y-1.5 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <span>{format(new Date(event.datetime), 'EEEE, d MMMM yyyy · h:mm a')}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              {event.maps_url ? (
                <a href={event.maps_url} target="_blank" rel="noopener noreferrer"
                  className="text-green-600 font-semibold hover:underline">
                  {event.location}{event.field_number ? ` · Field ${event.field_number}` : ''}
                </a>
              ) : (
                <span>{event.location}{event.field_number ? ` · Field ${event.field_number}` : ''}</span>
              )}
            </div>
            {event.opponent && (
              <div className="flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span className="font-semibold">vs {event.opponent}</span>
              </div>
            )}
            {event.jersey_colour && (
              <div className="flex items-center gap-2">
                <Shirt className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span>Kit: {event.jersey_colour}</span>
              </div>
            )}
          </div>
          {event.notes && (
            <div className="bg-amber-50 border border-amber-100 rounded-xl px-3 py-2 text-xs text-amber-800 font-medium mt-2">
              📌 {event.notes}
            </div>
          )}
        </div>

        {/* ── RSVP Form ────────────────────────────── */}
        <RSVPForm eventId={event.id} existingRsvps={rsvps} />

        {/* ── Attendance List ──────────────────────── */}
        {rsvps.length > 0 && (
          <div className="space-y-4">
            {/* Going */}
            {available.length > 0 && (
              <div>
                <p className="section-label">
                  <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                  Going ({available.length})
                </p>
                <div className="space-y-2">
                  {available.map(r => (
                    <div key={r.id} className="card px-4 py-3 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-gray-900 text-sm">{r.player_name}</p>
                        <p className="text-gray-400 text-xs">via {r.parent_name}</p>
                      </div>
                      <span className="badge-available">✓ Going</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Not Going */}
            {unavailable.length > 0 && (
              <div>
                <p className="section-label">
                  <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />
                  Can't Make It ({unavailable.length})
                </p>
                <div className="space-y-2">
                  {unavailable.map(r => (
                    <div key={r.id} className="card px-4 py-3 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-gray-900 text-sm">{r.player_name}</p>
                        <p className="text-gray-400 text-xs">via {r.parent_name}</p>
                      </div>
                      <span className="badge-unavailable">✗ Out</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {rsvps.length === 0 && (
          <div className="card p-6 text-center">
            <p className="text-2xl mb-2">👋</p>
            <p className="font-bold text-gray-600 text-sm">Be the first to RSVP!</p>
            <p className="text-xs text-gray-400 mt-1">Let the coach know you're coming</p>
          </div>
        )}

      </div>
    </main>
  )
}
