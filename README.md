# Go Lanka Transport Finder 🇱🇰

**Every Journey. One Platform.**

A nationwide public transport discovery and journey-planning platform for Sri Lanka. The long-term goal is to help people explore bus and rail services, compare possible connections, and plan journeys in English, Sinhala and Tamil.

## Current status

The responsive frontend is connected to Supabase and now includes the first Batticaloa transport data release:
- Live autocomplete from verified districts and named places
- Batticaloa railway-line district segment with six station records
- Batticaloa–Valachchenai and Batticaloa–Eravur segments from reported SLTB route 875/1
- Batticaloa–Kalmunai and Batticaloa–Kaluwanchikudy segments from reported SLTB route 881/06
- Batticaloa–Oddaimavadi segment from route 48/34 route-stop listing
- Kaluwanchikudy–Vellaveli historical local bus link, clearly marked as historical and unverified
- Vakarai place record, with an explicit warning that a direct Batticaloa–Vakarai bus has not been verified
- Route catalogue displays provenance links, stop sequence and verification status
- Journey search checks routes in either direction and respects the selected transport mode

**Important:** These bus route paths are discovery records, not confirmed live services. Some are based on 2024/2025 vehicle observations or third-party route listings; UDA frequency figures are historical data attributed to 2022. Exact boarding points, current operations, departure times and fares are not confirmed. No bus route has been marked verified.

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
3. Batticaloa bus corridor collection and source-linked route records (initial import completed; official timetable verification in progress)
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
