# Go Lanka Transport Finder 🇱🇰

**Every Journey. One Platform.**

A nationwide public transport discovery and journey-planning platform for Sri Lanka. The long-term goal is to help people explore bus and rail services, compare possible connections, and plan journeys in English, Sinhala and Tamil.

## Current status

The responsive frontend is connected to Supabase and now includes the first Batticaloa transport data release:
- Live autocomplete from verified districts and named places
- Batticaloa railway-line district segment with six station records
- Three Batticaloa bus corridor records sourced from the UDA development plan and clearly marked unverified
- Route catalogue showing route status, stop sequence and source notes
- Journey lookup distinguishes documented railway segments from unverified bus corridors

**Important:** Current train departure times, bus schedules, fares, exact bus boarding points and intermediate bus stops have not yet been loaded. The three bus corridors are historical planning references and must be reconfirmed before being recommended.

## Technology

- Next.js App Router
- React + TypeScript
- Tailwind-free custom CSS for the initial visual milestone
- Lucide icons
- Supabase JavaScript client connected to the project database
- Live autocomplete from verified places and the seeded 25 districts
- PostgreSQL + PostGIS location schema with read-only public browser access
- Planned: OpenStreetMap, GTFS data and OpenTripPlanner

## Run locally

Requirements: Node.js 20.9+ and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Environment

Copy `.env.example` to `.env.local` and run the app. The browser client uses `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. The publishable key is intended for public clients; database access is restricted by RLS and read-only grants. Never put a Supabase secret/service-role key in a `NEXT_PUBLIC_` variable or commit it.

For Vercel, add the same two variables in Project Settings → Environment Variables, then redeploy.

## Planned milestones

1. Frontend foundation (completed)
2. Supabase/PostgreSQL + PostGIS schema, province/district seed and browser connection (completed)
3. Batticaloa bus corridor verification, exact stops and timetable collection (in progress)
4. Batticaloa railway timetable integration
5. Multimodal routing (bus + rail transfers)
6. Map and nearby-stop discovery
7. Community updates with moderation and freshness labels
8. Admin tools, accessibility and full English/Tamil/Sinhala localisation

## Data quality principles

- Distinguish published schedules from live vehicle positions.
- Display source and last-updated time for transport information.
- Label fares as estimates unless confirmed by an authoritative source.
- Never invent services, departure times or availability.
- Use operator/authority data with permission and document dataset licences.

## Licence

Not yet selected. Add a licence before accepting external contributions.
