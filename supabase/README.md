# Database setup (Milestone 2)

The initial database migration is in `supabase/migrations/202612260001_initial_transport_schema.sql`.

## What it creates
- Sri Lanka's 9 provinces and 25 districts (seeded in English)
- Places/towns, with optional Sinhala and Tamil names and PostGIS coordinates
- Data-source registry for attribution, licence and retrieval timestamps
- Transport operators, bus stops/terminals, railway stations and routes
- Ordered route stops, service calendars, trips and stop times
- Public read-only RLS policies for reference and timetable data

## Apply to Supabase
1. Create a Supabase project.
2. Install the Supabase CLI and log in.
3. Link the project: `supabase link --project-ref YOUR_PROJECT_REF`.
4. Apply migrations: `supabase db push`.

Alternatively, open the Supabase SQL Editor and run the migration file contents.

## Important data-quality boundary
Only province and district reference rows are seeded. Towns, bus stops, railway stations, operators, routes and schedules are deliberately left empty until their source, licence/reuse terms and accuracy can be checked. Do not treat a route or timetable as real unless it has a documented source and verification status.

Coordinates use PostGIS geography (WGS84 / EPSG:4326). The migration enables the PostGIS extension in the `extensions` schema.
