-- ============================================================
-- Pulse Roofing CRM — Database Schema
-- ============================================================
--
-- TENANT MODELS:
--
-- 1. SHARED (Model A — e.g., Pulse Roofing):
--    One company, one shared Kanban board. All field reps feed leads
--    into the same board. Management sees everything. All leads have
--    owner_board = 'company' (or are immediately visible to all).
--
-- 2. INDEPENDENT (Model B — e.g., Telgi Roofing):
--    Independent contractor reps. Each rep has their own private Kanban.
--    Leads start with owner_board = 'rep' and stay on the rep's board
--    until they trigger a handoff. At that point owner_board becomes
--    'company' and the lead appears on the main company board.
--    The rep can no longer edit it after handoff.
--
-- ROW LEVEL SECURITY (RLS) CONFIGURATION:
--
-- When Supabase is wired up, enable RLS on the leads table:
--
--   ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
--
--   -- Admin users can see all leads for their tenant
--   CREATE POLICY "Admins see all tenant leads" ON leads
--     FOR SELECT USING (
--       tenant_id = current_setting('app.tenant_id')
--       AND current_setting('app.role') = 'admin'
--     );
--
--   -- Field reps in 'shared' tenants see all tenant leads
--   CREATE POLICY "Shared model reps see all tenant leads" ON leads
--     FOR SELECT USING (
--       tenant_id = current_setting('app.tenant_id')
--       AND EXISTS (
--         SELECT 1 FROM tenants
--         WHERE id = tenant_id AND model = 'shared'
--       )
--     );
--
--   -- Field reps in 'independent' tenants only see their own leads
--   CREATE POLICY "Independent reps see own leads" ON leads
--     FOR SELECT USING (
--       tenant_id = current_setting('app.tenant_id')
--       AND rep_id = current_setting('app.rep_id')
--       AND EXISTS (
--         SELECT 1 FROM tenants
--         WHERE id = tenant_id AND model = 'independent'
--       )
--     );
--
--   -- Reps can only update leads they own (owner_board = 'rep')
--   -- Once handed off (owner_board = 'company'), rep cannot edit
--   CREATE POLICY "Reps update own board leads" ON leads
--     FOR UPDATE USING (
--       rep_id = current_setting('app.rep_id')
--       AND owner_board = 'rep'
--     );
--
-- ============================================================

create table tenants (
  id text primary key,
  name text not null,
  model text check (model in ('shared','independent')) default 'shared'
);

create table leads (
  id uuid primary key default gen_random_uuid(),
  tenant_id text references tenants(id) not null,
  rep_id text not null,
  owner_board text check (owner_board in ('rep','company')) default 'rep',
  name text not null,
  phone text not null,
  address text not null,
  reason text,
  interest text check (interest in ('Hot','Warm','Cold')),
  followup_days int,
  status text default 'new_lead' check (status in ('new_lead','roof_analysis','claim_filed','approved','complete')),
  rating int,
  handed_off_at timestamptz,
  created_at timestamptz default now()
);

insert into tenants (id, name, model) values
  ('pulse', 'Pulse Roofing', 'shared'),
  ('telgi', 'Telgi Roofing', 'independent');
