import { supabase, Team, Event, Announcement, RSVP } from '@/lib/supabase'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, MapPin, Clock, Shield, Shirt, Megaphone, Calendar, ChevronRight } from 'lucide-react'
import { format, isToday, isTomorrow, isPast } from 'date-fns'
import AnnouncementCard from '@/components/AnnouncementCard'

async function getTeam(id: string): Promise<Team | null> {
  if (!supabase) return null
  const { data } = await supabase.from('teams').select('*').eq('id', id).single()
  return data
}

async function getEvents(teamId: string): Promise<Event[]> {
  if (!supabase) return []
  const { data } = await supabase
    .from('events')
    .select('*')
    .eq('team_id', teamId)
    .gte('datetime', new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString())
    .order('datetime', { ascending: true })
    .limit(10)
  return data || []
}

async function getAnnouncements(teamId: string): Promise<Announcement[]> {
  if (!supabase) return []
  const { data } = await supabase
    .from('announcements')
    .select('*')
    .eq('team_id', teamId)
    .order('created_at', { ascending: false })
    .limit(5)
  return data || []
}

async function getRSVPs(eventIds: string[]): Promise<RSVP[]> {
  if (eventIds.length === 0) return []
  if (!supabase) return []
  const { data } = await supabase.from('rsvp').select('*').in('event_id', eventIds)
  return data || []
}

function getEventDateLabel(datetime: string) {
  const d = new Date(datetime)
  if (isToday(d))    return { label: 'Today',        chip: 'bg-green-100 text-green-700 border-green-200' }
  if (isTomorrow(d)) return { label: 'Tomorrow',     chip: 'bg-amber-100 text-amber-700 border-amber-200' }
  if (isPast(d))     return { label: 'Completed',    chip: 'bg-gray-100 text-gray-500 border-gray-200' }
  return               { label: format(d, 'EEE d MMM'), chip: 'bg-blue-50 text-blue-600 border-blue-100' }
}

export default async function DashboardPage({ params }: { params: Promise<{ teamId: string }> }) {
  const { teamId } = await params
  const team = await getTeam(teamId)
  if (!team) notFound()

  const events        = await getEvents(teamId)
  const announcements = await getAnnouncements(teamId)
  const rsvps         = await getRSVPs(events.map(e => e.id))

  const upcomingEvents = events.filter(e => !isPast(new Date(e.datetime)))
  const totalConfirmed = rsvps.filter(r => r.status === 'available').length

  return (
    <main className="min-h-screen" style={{ background: 'var(--bg-page)' }}>

      {/* ── Top Header ──────────────────────────────── */}
      <div className="hero-pattern px-4 pt-12 pb-6 text-gray-900">
        <div className="max-w-2xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 text-gray-700 hover:text-gray-900 text-sm mb-5 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            All Teams
          </Link>
          <div className="flex items-start justify-between">
            <div>
              <div className="inline-block bg-white/60 text-gray-900 text-xs font-bold px-3 py-1 rounded-full mb-2 border border-white/40">
                {team.age_group}
              </div>
              <h1 className="text-2xl font-black leading-tight">{team.name}</h1>
              <p className="text-gray-700 text-sm mt-1">
                🧑‍🏫 {team.coach_name} &nbsp;·&nbsp; 📋 {team.manager_name}
              </p>
            </div>
            <div className="text-right shrink-0 ml-4">
              <p className="text-white/60 text-xs">Training</p>
              <p className="text-white font-bold text-sm">{team.training_days}</p>
              <p className="text-white/80 text-xs">{team.training_time}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Stat Pills ──────────────────────────────── */}
      <div className="max-w-2xl mx-auto px-4 -mt-4 mb-6 relative z-10">
        <div className="grid grid-cols-3 gap-2">
          <div className="stat-box shadow-sm">
            <p className="text-2xl font-black text-green-600">{upcomingEvents.length}</p>
            <p className="text-xs text-gray-500 font-semibold mt-0.5">Upcoming</p>
          </div>
          <div className="stat-box shadow-sm">
            <p className="text-2xl font-black text-gray-800">{totalConfirmed}</p>
            <p className="text-xs text-gray-500 font-semibold mt-0.5">RSVPs In</p>
          </div>
          <div className="stat-box shadow-sm">
            <p className="text-2xl font-black text-amber-600">{announcements.length}</p>
            <p className="text-xs text-gray-500 font-semibold mt-0.5">Updates</p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 space-y-7 pb-20">

        {/* ── Announcements ───────────────────────── */}
        {announcements.length > 0 && (
          <section>
            <p className="section-label">
              <Megaphone size={12} /> Club Updates
            </p>
            <div className="space-y-3">
              {announcements.map((ann, i) => (
                <AnnouncementCard key={ann.id} announcement={ann} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* ── Schedule ──────────────────────────── */}
        <section>
          <p className="section-label">
            <Calendar size={12} /> Upcoming Schedule
          </p>

          {events.length === 0 ? (
            <div className="card p-8 text-center">
              <p className="text-3xl mb-2">📅</p>
              <p className="font-bold text-gray-600">No upcoming events</p>
              <p className="text-sm text-gray-400 mt-1">Check back soon!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {events.map((event) => {
                const { label, chip } = getEventDateLabel(event.datetime)
                const eventRsvps      = rsvps.filter(r => r.event_id === event.id)
                const goingCount      = eventRsvps.filter(r => r.status === 'available').length
                const cantCount       = eventRsvps.filter(r => r.status === 'unavailable').length
                const past            = isPast(new Date(event.datetime))

                return (
                  <div key={event.id} className={`card p-4 ${past ? 'opacity-60' : ''}`}>
                    {/* Row 1: type badge + date chip */}
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`badge ${event.type === 'match' ? 'badge-match' : 'badge-training'}`}>
                        {event.type === 'match' ? '⚽ Match' : '🏃 Training'}
                      </span>
                      <span className={`badge border ${chip} ml-auto`}>{label}</span>
                    </div>

                    <p className="font-bold text-gray-900 mb-2">{event.title}</p>

                    {/* Details */}
                    <div className="space-y-1.5 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span>{format(new Date(event.datetime), 'EEEE d MMM · h:mm a')}</span>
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
                      <div className="mt-3 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2 text-xs text-amber-800 font-medium">
                        📌 {event.notes}
                      </div>
                    )}

                    {/* RSVP row */}
                    {!past && (
                      <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-3 text-xs">
                          <span className="font-bold text-green-600">✓ {goingCount} going</span>
                          {cantCount > 0 && (
                            <>
                              <span className="text-gray-300">·</span>
                              <span className="text-red-500 font-semibold">✗ {cantCount} out</span>
                            </>
                          )}
                          {goingCount + cantCount === 0 && (
                            <span className="text-gray-400">No RSVPs yet</span>
                          )}
                        </div>
                        <Link
                          href={`/rsvp/${event.id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-white bg-green-600 hover:bg-green-700 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          RSVP <ChevronRight className="w-3 h-3" />
                        </Link>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* ── Training Info Card ────────────────── */}
        <section>
          <p className="section-label">
            <Clock size={12} /> Regular Training
          </p>
          <div className="card p-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Days</p>
                <p className="font-bold text-gray-800">{team.training_days}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Time</p>
                <p className="font-bold text-gray-800">{team.training_time}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Location</p>
                <p className="font-bold text-gray-800">{team.training_location}</p>
              </div>
            </div>
          </div>
        </section>

      </div>
    </main>
  )
}
