import { createClient, SupabaseClient } from '@supabase/supabase-js'

// The production build step on Vercel will run before environment variables
// have been configured (they're injected later during the build). If we
// attempt to call `createClient` with an empty URL the library throws a
// runtime error which aborts the build (see build logs). To avoid that we
// only initialise the client when we have both values and otherwise export a
// `null` placeholder. Callers must handle the missing client by returning
// empty results/data when the service isn't available.

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null

// exported types remain unchanged
export type Team = {
  id: string
  name: string
  age_group: string
  coach_name: string
  manager_name: string
  training_location: string
  training_days: string
  training_time: string
  created_at: string
}

export type Event = {
  id: string
  team_id: string
  type: 'training' | 'match'
  title: string
  datetime: string
  location: string
  maps_url?: string
  opponent?: string
  jersey_colour?: string
  field_number?: string
  notes?: string
  created_at: string
}

export type Announcement = {
  id: string
  team_id: string
  title: string
  body: string
  type: 'info' | 'warning' | 'success'
  created_at: string
}

export type RSVP = {
  id: string
  event_id: string
  parent_name: string
  player_name: string
  status: 'available' | 'unavailable'
  created_at: string
}

