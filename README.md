# ⚽ PeakPlay – Community Football Hub

> **Important:** the application code lives inside the `peakplay/` subdirectory. When cloning the repo for the challenge you only need the `peakplay/` folder – everything else at the root is Codespaces scaffolding. See the “Quick Setup” section below for details.
>
> Built for volunteer managers and parents at **Peakhurst Stars FC** in the St George area, Sydney.

**This repository is a submission for the [DEV Weekend Challenge 2026-02-28](https://dev.to/challenges/weekend-2026-02-28).**

<!-- keep challenge description high-level -->

A Next.js + Supabase app that replaces WhatsApp chaos with a clean, centralised hub for schedules, RSVP, and announcements.

---

## 🚀 Quick Setup (30 minutes)

> _Note: when cloning the repo for the challenge you only need the
> `peakplay/` directory – everything else in the workspace is setup
> scaffolding. All build and source code lives under `peakplay`._

### Step 1 – Create your Supabase project

1. Go to [supabase.com](https://supabase.com) → **New Project**
2. Name it `peakplay`, choose a region close to Sydney (ap-southeast-2)
3. Wait for it to provision (~2 min)

### Step 2 – Set up the database

1. In your Supabase dashboard → **SQL Editor** → **New Query**
2. Paste the entire contents of `supabase-schema.sql`
3. Click **Run** — this creates all tables, policies, and sample data

### Step 3 – Get your API keys

1. In Supabase → **Settings** → **API**
2. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Step 4 – Configure environment

```bash
cp .env.example .env.local
# Then edit .env.local with your Supabase values
```

### Step 5 – Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

---

## 📦 Deploy to Vercel (5 minutes)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables when prompted, or via Vercel dashboard
```

Or push to GitHub → connect repo in [vercel.com](https://vercel.com) → add env vars → done.

---

## 🗂 Project Structure

```
peakplay/
├── app/
│   ├── page.tsx                  # Home: team selector
│   ├── dashboard/[teamId]/       # Team dashboard
│   │   └── page.tsx
│   └── rsvp/[eventId]/           # RSVP page for an event
│       └── page.tsx
├── components/
│   ├── RSVPForm.tsx              # Client-side RSVP form
│   └── AnnouncementCard.tsx      # Announcement display card
├── lib/
│   └── supabase.ts               # Supabase client + TypeScript types
├── supabase-schema.sql           # Full DB schema + sample data
└── .env.example                  # Environment variable template
```

---

## 🎨 Design & UI Highlights
- **Clear brand presence:** every page shows a fixed header with `PEAKPLAY` and `Peakhurst Stars FC` so users always know where they are.
- **Mobile‑first, accessible:** responsive cards, large tap targets, high contrast colours (WCAG AA compliant).
- **Intuitive navigation:** back buttons, prominent RSVP actions, and contextual badges make the flow smooth.
- **Polished visuals:** subtle animations, consistent spacing, and a friendly green palette give a professional feel.

## ✨ Features

| Feature | Status |
|---|---|
| Team Dashboard (schedule, training info) | ✅ Done |
| Match Day Info (opponent, jersey, field) | ✅ Done |
| Parent RSVP (✅ Going / ❌ Can't make it) | ✅ Done |
| RSVP headcount for managers | ✅ Done |
| Announcements Board | ✅ Done |
| Google Maps links for locations | ✅ Done |
| Mobile-responsive design | ✅ Done |
| No login required for parents | ✅ Done |

---

## 🗄 Database Tables

| Table | Purpose |
|---|---|
| `teams` | Team info (age group, coach, training schedule) |
| `events` | Training sessions + matches |
| `announcements` | Club notices (rain cancellations, photo day, etc.) |
| `rsvp` | Parent availability responses per event |

---

## 🔧 Adding Real Data

### Add a team (Supabase dashboard → Table Editor → teams)
```sql
INSERT INTO teams (name, age_group, coach_name, manager_name, training_location, training_days, training_time)
VALUES ('Peakhurst Stars Sharks', 'U8', 'Brad Wilson', 'Amy Park', 'Olds Park, Peakhurst', 'Wednesday', '4:00 PM - 5:00 PM');
-- feel free to adjust names or season year for your club
```

### Add a match
```sql
INSERT INTO events (team_id, type, title, datetime, location, maps_url, opponent, jersey_colour, field_number, notes)
VALUES (
  'YOUR_TEAM_UUID',
  'match',
  'vs Beverly Hills FC',
  '2026-05-10 10:00:00+10',
  'Olds Park, Peakhurst',
  'https://maps.google.com/?q=Olds+Park+Peakhurst',
  'Beverly Hills FC',
  'Green (home)',
  'Field 2',
  'Arrive 30 mins early'
);
```

---

## 🛠 Tech Stack

| Layer | Tech | Why |
|---|---|---|
| Framework | Next.js 14 (App Router) | Fast, SSR by default |
| Database | Supabase (Postgres) | Auth + DB + realtime, free tier |
| Styling | Tailwind CSS | Utility-first, fast to build |
| Fonts | Bebas Neue + DM Sans | Bold football aesthetic |
| Icons | Lucide React | Clean icon set |
| Hosting | Vercel | Zero-config Next.js deploy |

---

## 📝 DEV Challenge Submission Notes

**Community:** Peakhurst Stars FC – a volunteer-run community football club in the St George area of Sydney, with ~200 families across U6–U18 age groups.

**Problem:** Club communication relies entirely on WhatsApp. Messages get buried, managers manually chase RSVPs every week, and parents miss schedule changes.

**Solution:** PeakPlay centralises everything into one mobile-friendly hub:
- Parents see schedules without joining a WhatsApp group
- RSVP with two taps – manager sees headcount instantly
- Announcements board replaces 50 WhatsApp forwards

Built in a weekend. Deployed in 5 minutes. 💚

---

## 📁 Submission Notes
For the DEV Weekend challenge the only files you need to submit are the
contents of the `peakplay/` directory plus this README.  All other
entries at the repository root (build caches, node_modules, etc.) are
remnants of the Codespaces environment and can be ignored or deleted.

Key items in `peakplay/`:
- `app/`, `components/`, `lib/` – source code
- `supabase-schema.sql` – database schema & sample data
- `.env.example` – environment template
- `package.json` (with scripts and dependencies)
- `.gitignore` (ignores secrets/build files)

When reviewers pull the repo they can run the quick setup steps above
and deploy or run locally.  The project has been tested with Node 18+
and Next.js 14.

> For the challenge, follow the instructions above to run locally or
deploy on Vercel; environment variables are required for Supabase to
work, but the app will compile even without them (see `lib/supabase.ts`).
