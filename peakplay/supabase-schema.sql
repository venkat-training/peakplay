-- ============================================
-- PeakPlay Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================

-- Teams table
CREATE TABLE teams (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  age_group TEXT NOT NULL, -- e.g. 'U10', 'U12'
  coach_name TEXT NOT NULL,
  manager_name TEXT NOT NULL,
  training_location TEXT NOT NULL,
  training_days TEXT NOT NULL, -- e.g. 'Tuesday & Thursday'
  training_time TEXT NOT NULL, -- e.g. '5:00 PM - 6:00 PM'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Events table (training sessions + matches)
CREATE TABLE events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('training', 'match')),
  title TEXT NOT NULL,
  datetime TIMESTAMPTZ NOT NULL,
  location TEXT NOT NULL,
  maps_url TEXT,
  opponent TEXT, -- for matches only
  jersey_colour TEXT, -- for matches only
  field_number TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Announcements table
CREATE TABLE announcements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  type TEXT DEFAULT 'info' CHECK (type IN ('info', 'warning', 'success')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RSVP table
CREATE TABLE rsvp (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  parent_name TEXT NOT NULL,
  player_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('available', 'unavailable')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  -- Prevent duplicate RSVPs per player per event
  UNIQUE(event_id, player_name)
);

-- ============================================
-- Enable Row Level Security (RLS)
-- ============================================
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE rsvp ENABLE ROW LEVEL SECURITY;

-- Allow public read access (parents don't need to log in to view)
CREATE POLICY "Public read teams" ON teams FOR SELECT USING (true);
CREATE POLICY "Public read events" ON events FOR SELECT USING (true);
CREATE POLICY "Public read announcements" ON announcements FOR SELECT USING (true);
CREATE POLICY "Public read rsvp" ON rsvp FOR SELECT USING (true);

-- Allow public insert for RSVP (parents can RSVP without account)
CREATE POLICY "Public insert rsvp" ON rsvp FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update rsvp" ON rsvp FOR UPDATE USING (true);

-- Allow authenticated users (admins/coaches) to manage everything
CREATE POLICY "Auth insert teams" ON teams FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth update teams" ON teams FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth insert events" ON events FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth update events" ON events FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth delete events" ON events FOR DELETE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth insert announcements" ON announcements FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth delete announcements" ON announcements FOR DELETE USING (auth.role() = 'authenticated');

-- ============================================
-- Sample Data (Peakhurst Stars FC)
-- ============================================
INSERT INTO teams (name, age_group, coach_name, manager_name, training_location, training_days, training_time) VALUES
  ('Peakhurst Stars Falcons', 'U10', 'Dave Mitchell', 'Sarah Chen', 'Olds Park, Peakhurst', 'Tuesday & Thursday', '5:00 PM - 6:00 PM'),
  ('Peakhurst Stars Eagles', 'U12', 'Mark Torres', 'Jenny Walsh', 'Olds Park, Peakhurst', 'Monday & Wednesday', '5:30 PM - 6:30 PM'),
  ('Peakhurst Stars Lions', 'U14', 'Chris Nguyen', 'Tom Bradley', 'Penshurst Park', 'Tuesday & Friday', '6:00 PM - 7:00 PM');

-- Insert sample events for U10 team
WITH team AS (SELECT id FROM teams WHERE age_group = 'U10' LIMIT 1)
INSERT INTO events (team_id, type, title, datetime, location, maps_url, field_number, jersey_colour, notes) VALUES
  ((SELECT id FROM team), 'training', 'Tuesday Training', NOW() + INTERVAL '2 days', 'Olds Park, Peakhurst', 'https://maps.google.com/?q=Olds+Park+Peakhurst', 'Field 3', NULL, 'Bring shin pads and water bottle'),
  ((SELECT id FROM team), 'match', 'vs Hurstville FC', NOW() + INTERVAL '5 days', 'Jubilee Oval, Hurstville', 'https://maps.google.com/?q=Jubilee+Oval+Hurstville', 'Field 1', 'Green (home)', 'Arrive 30 mins early for warm-up'),
  ((SELECT id FROM team), 'training', 'Thursday Training', NOW() + INTERVAL '4 days', 'Olds Park, Peakhurst', 'https://maps.google.com/?q=Olds+Park+Peakhurst', 'Field 3', NULL, NULL);

-- Insert sample announcements
WITH team AS (SELECT id FROM teams WHERE age_group = 'U10' LIMIT 1)
INSERT INTO announcements (team_id, title, body, type) VALUES
  ((SELECT id FROM team), '⛈️ Training Cancelled - Heavy Rain', 'Thursday training is cancelled due to wet weather. Fields are waterlogged. Next session is Tuesday as normal.', 'warning'),
  ((SELECT id FROM team), '📸 Photo Day - This Saturday!', 'Club photo day is this Saturday at 9am at Olds Park. All players must be in full kit. Individual and team photos will be taken.', 'info'),
  ((SELECT id FROM team), '🎉 Season Registration Now Open', 'Season 2026 registrations are now open. Please register via PlayFootball before March 31. Link in club newsletter.', 'success');
