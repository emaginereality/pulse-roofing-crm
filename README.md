# Pulse Roofing CRM

A progressive web app (PWA) for roofing companies to capture and manage leads. Built with Next.js 14, Tailwind CSS, and designed for Supabase + Telnyx integration.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use one of the demo credentials:

| Email | Password | Role | Company |
|-------|----------|------|---------|
| admin@pulseroofing.com | demo1234 | Admin | Pulse Roofing |
| field@pulseroofing.com | demo1234 | Field Rep | Pulse Roofing |
| admin@telgiroofing.com | demo1234 | Admin | Telgi Roofing |
| field@telgiroofing.com | demo1234 | Field Rep | Telgi Roofing |

## Deploy to Vercel

1. Push this repo to GitHub
2. Import the repo in Vercel
3. Set these environment variables:

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXTAUTH_SECRET` | Yes | Random string for JWT signing (`openssl rand -base64 32`) |
| `NEXTAUTH_URL` | Yes | Your production URL (e.g., `https://pulse-roofing.vercel.app`) |
| `NEXT_PUBLIC_SUPABASE_URL` | When wiring Supabase | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | When wiring Supabase | Your Supabase anon key |
| `NEXT_PUBLIC_GOOGLE_MAPS_KEY` | Optional | Enables GPS reverse geocoding and Places Autocomplete |
| `TELNYX_API_KEY` | When wiring Telnyx | Your Telnyx API key |

4. Deploy

## Architecture

### Two Business Models

This CRM supports two distinct business models from a single codebase:

**Model A — Shared (e.g., Pulse Roofing)**
- One company, one shared Kanban board
- All field reps feed leads into the same board
- Management sees everything
- `tenant.model = 'shared'`

**Model B — Independent (e.g., Telgi Roofing)**
- Independent contractor reps
- Each rep has their own private Kanban board
- Leads stay on the rep's board until "Ready for Crew" handoff
- After handoff, the lead moves to the company board and the rep can no longer edit it
- `tenant.model = 'independent'`

### Data Layer

All data access goes through `lib/data.ts`. Each function includes a comment showing the exact Supabase query it will become. The UI never calls Supabase directly — swap the implementation without touching any components.

### Key Fields

- `tenant_id` — which roofing company owns this lead
- `rep_id` — which rep captured it
- `owner_board` — `'rep'` or `'company'` — determines whose Kanban it appears on
- `handed_off_at` — timestamp when rep promoted lead to company board

## Wire Supabase

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql` in the SQL editor to create tables and seed tenants
3. Enable Row Level Security (RLS) — see the comment block at the top of `schema.sql` for the exact policies
4. Update `.env.local` with your Supabase URL and anon key:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
5. Replace the dummy implementations in `lib/data.ts` with the Supabase queries shown in the comments above each function

## Wire Telnyx (SMS)

1. Create a Telnyx account and get an API key
2. Purchase a phone number in the Telnyx portal
3. Add to `.env.local`:
   ```
   TELNYX_API_KEY=your-telnyx-api-key
   ```
4. In `lib/sms.ts`, replace each `console.log` stub with the Telnyx SDK call (see comments in the file for exact implementation)

## Add a New Tenant

1. Insert into the `tenants` table:
   ```sql
   INSERT INTO tenants (id, name, model) VALUES ('acme', 'Acme Roofing', 'shared');
   ```
2. Create user accounts for the tenant (in Supabase Auth or in the hardcoded users list for demo)
3. The `model` field determines behavior:
   - `'shared'` — Model A: all reps share one board
   - `'independent'` — Model B: each rep has a private board with handoff capability

### Enable Model B (Independent Rep Mode)

To switch a tenant from shared to independent:

```sql
UPDATE tenants SET model = 'independent' WHERE id = 'your-tenant-id';
```

No migrations or structural changes needed. The UI automatically:
- Shows field reps only their own leads (filtered by `rep_id`)
- Displays a "Ready for Crew" button on Approved cards
- Handles the handoff flow (sets `owner_board = 'company'`, records `handed_off_at`)
- Sends handoff notifications via SMS

## Project Structure

```
/app
  /login          # Authentication page
  /capture        # Mobile-first lead capture form
  /board          # Desktop Kanban board
  /api/auth       # NextAuth API routes
  /api/leads      # Lead CRUD API routes
/lib
  data.ts         # Data access layer (stubbed, Supabase-ready)
  sms.ts          # SMS service (stubbed, Telnyx-ready)
  auth.ts         # Session helpers and role checks
/supabase
  schema.sql      # Database schema with RLS policies
/public
  manifest.json   # PWA manifest
  icons/          # PWA icons (192x192, 512x512)
/middleware.ts    # Auth protection + device detection routing
```

## PWA Installation

The app is installable on iOS and Android home screens. The PWA manifest, service worker (via next-pwa), and icons are configured. On mobile devices, users will see an "Add to Home Screen" prompt.
