import Link from 'next/link'
import { supabase, Team } from '@/lib/supabase'
import { ChevronRight, Users, Zap } from 'lucide-react'

async function getTeams(): Promise<Team[]> {
  if (!supabase) return []

  const { data, error } = await supabase
    .from('teams')
    .select('*')
    .order('age_group')
  if (error) {
    console.error('Error fetching teams:', error)
    return []
  }
  return data || []
}

const ageGroupColors: Record<string, string> = {
  U6:  'bg-pink-100 text-pink-700 border-pink-200',
  U8:  'bg-orange-100 text-orange-700 border-orange-200',
  U10: 'bg-amber-100 text-amber-700 border-amber-200',
  U12: 'bg-lime-100 text-lime-700 border-lime-200',
  U14: 'bg-teal-100 text-teal-700 border-teal-200',
  U16: 'bg-blue-100 text-blue-700 border-blue-200',
  U18: 'bg-violet-100 text-violet-700 border-violet-200',
}

export default async function HomePage() {
  const teams = await getTeams()

  return (
    <main className="min-h-screen" style={{ background: 'var(--bg-page)' }}>

      {/* ── Hero Header ─────────────────────────────── */}
      <div className="hero-pattern px-5 pt-14 pb-10 text-gray-900 text-center relative overflow-hidden">
        {/* Faint centre circle */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-56 h-56 rounded-full border-2 border-gray-200" />
          <div className="w-96 h-96 rounded-full border border-gray-300 absolute" />
        </div>

        <div className="relative z-10">
          {/* Logo icon */}
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/15 border border-white/25 mb-5 backdrop-blur-sm">
            <span className="text-2xl">⚽</span>
          </div>

          <h1 className="text-4xl font-black tracking-tight mb-1"
              style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '0.06em', fontSize: '2.8rem' }}>
            PEAKPLAY
          </h1>
          <p className="text-green-700 font-bold text-xs tracking-widest uppercase mb-3">
            Community Football Hub
          </p>
          <p className="text-gray-700 text-sm max-w-xs mx-auto leading-relaxed">
            Peakhurst Stars FC · St George Area
          </p>
        </div>
      </div>

      {/* ── Season live pill ──────────────────────── */}
      <div className="flex justify-center -mt-4 mb-6 relative z-10">
        <div className="inline-flex items-center gap-2 bg-white border border-green-200 shadow-md rounded-full px-4 py-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-green-700 text-xs font-bold">Pre-Season Training · March 2026</span>
        </div>
      </div>

      {/* ── Team List ─────────────────────────────── */}
      <div className="px-4 max-w-lg mx-auto pb-16">

        <p className="section-label mb-4">
          <Users size={12} />
          Select your team
        </p>

        {teams.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="text-2xl mb-3">🏗️</p>
            <p className="font-bold text-gray-700 mb-1">No teams yet</p>
            <p className="text-sm text-gray-400">Add your Supabase credentials and run the SQL schema to get started.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {teams.filter(team => team.id).map((team, i) => {
              const colorClass = ageGroupColors[team.age_group] || 'bg-gray-100 text-gray-700 border-gray-200'
              return (
                <Link
                  key={team.id}
                  href={`/dashboard/${team.id}`}
                  className={`card card-hover p-4 flex items-center gap-4 animate-slide-up stagger-${Math.min(i + 1, 5)} block`}
                >
                  {/* Age badge */}
                  <div className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center shrink-0 font-black text-sm ${colorClass}`}>
                    {team.age_group}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 truncate">{team.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      🧑‍🏫 {team.coach_name} &nbsp;·&nbsp; 📅 {team.training_days}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      📍 {team.training_location}
                    </p>
                  </div>

                  <ChevronRight className="w-5 h-5 text-gray-300 shrink-0" />
                </Link>
              )
            })}
          </div>
        )}

        {/* Quick actions footer */}
        <div className="mt-8 card p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center">
            <Zap className="w-4 h-4 text-green-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-700">Volunteer-powered</p>
            <p className="text-xs text-gray-400">Built to replace WhatsApp chaos ⚽</p>
          </div>
        </div>
      </div>
    </main>
  )
}

