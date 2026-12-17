-- DRYER MONITORING SYSTEM: starter schema for Supabase
-- Apply in Supabase SQL Editor. Enable Authentication and invite authorized staff.
create table if not exists public.dryers (
 id uuid primary key default gen_random_uuid(),
 name text not null unique,
 active boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.resins (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 material_code text not null unique,
 target_temp numeric(6,2),
 min_temp numeric(6,2),
 max_temp numeric(6,2),
 active boolean not null default true,
 created_at timestamptz not null default now(),
 check (min_temp is null or max_temp is null or min_temp <= max_temp)
);
create table if not exists public.dryer_records (
 id uuid primary key default gen_random_uuid(),
 work_date date not null,
 dryer_id uuid not null references public.dryers(id),
 resin_id uuid not null references public.resins(id),
 process_type text not null check (process_type in ('Heat','Warm')),
 start_time time not null,
 ready_time time not null,
 temperature numeric(6,2) not null,
 operator_name text not null,
 remarks text,
 created_by uuid references auth.users(id) default auth.uid(),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists dryer_records_work_date_idx on public.dryer_records(work_date);
create index if not exists dryer_records_dryer_date_idx on public.dryer_records(dryer_id,work_date);
alter table public.dryers enable row level security;
alter table public.resins enable row level security;
alter table public.dryer_records enable row level security;
-- Starter policy: authenticated staff can read. Restrict write permissions by role
-- before production rollout; this basic policy allows authenticated users to operate.
create policy "authenticated read dryers" on public.dryers for select to authenticated using (true);
create policy "authenticated manage dryers" on public.dryers for all to authenticated using (true) with check (true);
create policy "authenticated read resins" on public.resins for select to authenticated using (true);
create policy "authenticated manage resins" on public.resins for all to authenticated using (true) with check (true);
create policy "authenticated read records" on public.dryer_records for select to authenticated using (true);
create policy "authenticated manage records" on public.dryer_records for all to authenticated using (true) with check (true);
-- IMPORTANT: these policies are broad for initial internal testing. Before production,
-- define role-based access, audit/edit/delete permissions, backups and retention rules.
