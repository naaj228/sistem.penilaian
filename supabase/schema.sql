-- =============================================================================
-- Mega Jaya — Sistem Informasi SDM & Penilaian Kinerja Karyawan
-- Supabase PostgreSQL Schema, RLS Policies, and Initial KPI Seed
-- Jalankan file ini di Supabase Dashboard -> SQL Editor
-- =============================================================================

-- 1. Helper trigger untuk updated_at otomatis
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Tabel Departemen (supervisor_id ditambahkan FK setelah tabel profiles dibuat)
create table if not exists public.departments (
  id bigint generated always as identity primary key,
  name text not null unique,
  code varchar(20) not null unique,
  supervisor_id uuid null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Tabel Profil Karyawan & Pengguna (terhubung 1:1 ke auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  nik varchar(50) not null unique,
  email text not null unique,
  must_change_password boolean not null default true,
  role text not null default 'karyawan' check (role in ('admin_hrd', 'manager_hrd', 'supervisor', 'karyawan')),
  job_title text not null,
  department_id bigint null references public.departments(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'departments_supervisor_id_fkey'
  ) then
    alter table public.departments
      add constraint departments_supervisor_id_fkey
      foreign key (supervisor_id) references public.profiles(id) on delete set null;
  end if;
end $$;

-- 4. Tabel Indikator KPI Tetap (5 indikator, total bobot = 100%)
create table if not exists public.kpi_indicators (
  id bigint generated always as identity primary key,
  name text not null unique,
  description text not null,
  weight integer not null check (weight > 0 and weight <= 100),
  sort_order integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Tabel Periode Penilaian Bulanan
create table if not exists public.assessment_periods (
  id bigint generated always as identity primary key,
  name text not null unique,
  month integer not null check (month between 1 and 12),
  year integer not null check (year between 2024 and 2050),
  status text not null default 'draft' check (status in ('draft', 'open', 'closed')),
  opened_at timestamptz null,
  closed_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Tabel Penilaian Kinerja
create table if not exists public.assessments (
  id bigint generated always as identity primary key,
  period_id bigint not null references public.assessment_periods(id) on delete cascade,
  employee_id uuid not null references public.profiles(id) on delete cascade,
  supervisor_id uuid not null references public.profiles(id),
  department_id bigint not null references public.departments(id),
  status text not null default 'pending' check (status in ('pending', 'completed')),
  final_score numeric(5, 2) null,
  category varchar(50) null,
  notes text null,
  assessed_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (period_id, employee_id)
);

-- 7. Tabel Rincian Skor per Indikator KPI
create table if not exists public.assessment_details (
  id bigint generated always as identity primary key,
  assessment_id bigint not null references public.assessments(id) on delete cascade,
  kpi_indicator_id bigint not null references public.kpi_indicators(id),
  score integer not null check (score between 1 and 5),
  converted_score integer not null,
  weighted_score numeric(5, 2) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (assessment_id, kpi_indicator_id)
);

-- Indexes untuk performa query
create index if not exists idx_profiles_role_active on public.profiles(role, is_active);
create index if not exists idx_profiles_department on public.profiles(department_id);
create index if not exists idx_assessments_period_dept on public.assessments(period_id, department_id);
create index if not exists idx_assessments_employee on public.assessments(employee_id);

-- Triggers updated_at
drop trigger if exists trg_departments_updated_at on public.departments;
create trigger trg_departments_updated_at before update on public.departments
for each row execute function public.set_updated_at();

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_kpi_indicators_updated_at on public.kpi_indicators;
create trigger trg_kpi_indicators_updated_at before update on public.kpi_indicators
for each row execute function public.set_updated_at();

drop trigger if exists trg_assessment_periods_updated_at on public.assessment_periods;
create trigger trg_assessment_periods_updated_at before update on public.assessment_periods
for each row execute function public.set_updated_at();

drop trigger if exists trg_assessments_updated_at on public.assessments;
create trigger trg_assessments_updated_at before update on public.assessments
for each row execute function public.set_updated_at();

drop trigger if exists trg_assessment_details_updated_at on public.assessment_details;
create trigger trg_assessment_details_updated_at before update on public.assessment_details
for each row execute function public.set_updated_at();

-- =============================================================================
-- Row Level Security (RLS)
-- =============================================================================

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid() and is_active = true limit 1;
$$;

alter table public.departments enable row level security;
alter table public.profiles enable row level security;
alter table public.kpi_indicators enable row level security;
alter table public.assessment_periods enable row level security;
alter table public.assessments enable row level security;
alter table public.assessment_details enable row level security;

-- KPI Indicators: semua user login dapat membaca
drop policy if exists "kpi_select_authenticated" on public.kpi_indicators;
create policy "kpi_select_authenticated" on public.kpi_indicators
for select to authenticated using (true);

-- Assessment Periods: semua user login dapat membaca; Admin HRD dapat mengelola
drop policy if exists "periods_select_authenticated" on public.assessment_periods;
create policy "periods_select_authenticated" on public.assessment_periods
for select to authenticated using (true);

drop policy if exists "periods_admin_all" on public.assessment_periods;
create policy "periods_admin_all" on public.assessment_periods
for all to authenticated
using (public.current_user_role() = 'admin_hrd')
with check (public.current_user_role() = 'admin_hrd');

-- Departments: semua user login dapat membaca; Admin HRD dapat mengelola
drop policy if exists "departments_select_authenticated" on public.departments;
create policy "departments_select_authenticated" on public.departments
for select to authenticated using (true);

drop policy if exists "departments_admin_all" on public.departments;
create policy "departments_admin_all" on public.departments
for all to authenticated
using (public.current_user_role() = 'admin_hrd')
with check (public.current_user_role() = 'admin_hrd');

-- Profiles: diri sendiri, HRD, atau Supervisor untuk tim departemennya
drop policy if exists "profiles_select_policy" on public.profiles;
create policy "profiles_select_policy" on public.profiles
for select to authenticated
using (
  id = auth.uid()
  or public.current_user_role() in ('admin_hrd', 'manager_hrd')
  or (
    public.current_user_role() = 'supervisor'
    and department_id in (select id from public.departments where supervisor_id = auth.uid())
  )
);

-- Assessments: HRD membaca semua; Supervisor baca/kelola departemennya; Karyawan baca miliknya jika periode closed
drop policy if exists "assessments_select_policy" on public.assessments;
create policy "assessments_select_policy" on public.assessments
for select to authenticated
using (
  public.current_user_role() in ('admin_hrd', 'manager_hrd')
  or (
    public.current_user_role() = 'supervisor'
    and department_id in (select id from public.departments where supervisor_id = auth.uid())
  )
  or (
    employee_id = auth.uid()
    and status = 'completed'
    and exists (
      select 1 from public.assessment_periods p
      where p.id = assessments.period_id and p.status = 'closed'
    )
  )
);

drop policy if exists "assessments_supervisor_write" on public.assessments;
create policy "assessments_supervisor_write" on public.assessments
for all to authenticated
using (
  public.current_user_role() = 'supervisor'
  and department_id in (select id from public.departments where supervisor_id = auth.uid())
)
with check (
  public.current_user_role() = 'supervisor'
  and department_id in (select id from public.departments where supervisor_id = auth.uid())
);

-- Assessment Details: mengikuti akses assessments
drop policy if exists "assessment_details_select_policy" on public.assessment_details;
create policy "assessment_details_select_policy" on public.assessment_details
for select to authenticated
using (
  exists (
    select 1 from public.assessments a
    where a.id = assessment_details.assessment_id
      and (
        public.current_user_role() in ('admin_hrd', 'manager_hrd')
        or (
          public.current_user_role() = 'supervisor'
          and a.department_id in (select id from public.departments where supervisor_id = auth.uid())
        )
        or (
          a.employee_id = auth.uid()
          and a.status = 'completed'
          and exists (
            select 1 from public.assessment_periods p
            where p.id = a.period_id and p.status = 'closed'
          )
        )
      )
  )
);

-- =============================================================================
-- Seed 5 Indikator KPI Tetap (Total Bobot = 100%)
-- =============================================================================
insert into public.kpi_indicators (name, description, weight, sort_order)
values
  ('Produktivitas Kerja', 'Pencapaian target dan volume pekerjaan sesuai tanggung jawab jabatan.', 30, 1),
  ('Kualitas Pekerjaan', 'Ketelitian, kerapian, dan mutu hasil pekerjaan yang diserahkan.', 25, 2),
  ('Ketepatan Waktu', 'Penyelesaian tugas dan pelaporan sesuai tenggat waktu yang ditetapkan.', 15, 3),
  ('Kepatuhan terhadap SOP', 'Ketaatan terhadap prosedur operasional standar dan aturan perusahaan.', 20, 4),
  ('Kerja Sama Tim', 'Kolaborasi, komunikasi, dan kontribusi aktif dalam tim kerja.', 10, 5)
on conflict (name) do update
set
  description = excluded.description,
  weight = excluded.weight,
  sort_order = excluded.sort_order;
