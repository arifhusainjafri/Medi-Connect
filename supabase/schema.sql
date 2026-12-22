-- =============================================================================
-- MediConnect Pro — Supabase PostgreSQL Schema
-- Run this script in your Supabase project's SQL Editor (Dashboard -> SQL Editor).
-- It is idempotent and safe to re-run.
-- =============================================================================

create extension if not exists "pgcrypto";

-- Automatic updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 0. users (Custom JWT authentication table — NOT Supabase Auth)
-- Stores salted scrypt password hashes; never expose password_hash to clients.
-- -----------------------------------------------------------------------------
create table if not exists public.users (
  id text primary key default ('usr-' || replace(gen_random_uuid()::text, '-', '')),
  email text not null unique,
  password_hash text not null,
  name text not null,
  role text not null default 'doctor' check (role in ('doctor', 'specialist', 'nurse', 'hospital_admin', 'super_admin')),
  title text not null default '',
  department text not null default '',
  hospital text not null default 'Royal Melbourne Hospital',
  avatar text not null default '',
  phone text not null default '',
  status text not null default 'available' check (status in ('available', 'in_consultation', 'in_surgery', 'offline', 'on_call')),
  biometrics_enabled boolean not null default false,
  mfa_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_users_email on public.users (email);
create index if not exists idx_users_role on public.users (role);

-- -----------------------------------------------------------------------------
-- 1. user_profiles
-- -----------------------------------------------------------------------------
create table if not exists public.user_profiles (
  id text primary key,
  name text not null,
  email text not null unique,
  role text not null check (role in ('doctor', 'specialist', 'nurse', 'hospital_admin', 'super_admin')),
  title text not null default '',
  department text not null default '',
  hospital text not null default '',
  avatar text not null default '',
  phone text not null default '',
  status text not null default 'available' check (status in ('available', 'in_consultation', 'in_surgery', 'offline', 'on_call')),
  biometrics_enabled boolean not null default false,
  mfa_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_user_profiles_role on public.user_profiles (role);

-- -----------------------------------------------------------------------------
-- 2. patients
-- -----------------------------------------------------------------------------
create table if not exists public.patients (
  id text primary key default ('pat-' || replace(gen_random_uuid()::text, '-', '')),
  mrn text not null unique,
  name text not null,
  age integer not null default 0 check (age >= 0 and age <= 150),
  gender text not null default 'Other' check (gender in ('Male', 'Female', 'Other')),
  blood_group text not null default 'Unknown',
  dob text not null default '',
  phone text not null default '',
  email text not null default '',
  hospital text not null default 'Royal Melbourne Hospital',
  room text not null default 'TBD',
  status text not null default 'admitted' check (status in ('critical', 'admitted', 'outpatient', 'discharged')),
  primary_doctor text not null default 'Unassigned',
  primary_doctor_title text not null default '',
  primary_doctor_hospital text not null default '',
  primary_doctor_phone text not null default '',
  avatar text not null default '',
  diagnosis text not null default '',
  admission_date date not null default current_date,
  vitals jsonb not null default '{
    "heartRate": 72,
    "bpSystolic": 120,
    "bpDiastolic": 80,
    "temp": 36.6,
    "spo2": 98,
    "respiratoryRate": 16,
    "caloriesBurnedToday": 0,
    "caloriesBurnedYesterday": 0,
    "caloriesDailyAvg": 0
  }'::jsonb,
  vitals_history jsonb not null default '[]'::jsonb,
  sleep_analytics jsonb not null default '{
    "totalHours": "0h 0m",
    "deepHours": "0h 0m",
    "lightHours": "0h 0m",
    "remHours": "0h 0m",
    "weeklyTrend": []
  }'::jsonb,
  body_stats jsonb not null default '{
    "lungs": 100,
    "heart": 100,
    "brain": 100,
    "stomach": 100,
    "joints": 100,
    "liver": 100,
    "descriptions": {
      "lungs": "No abnormal findings recorded.",
      "heart": "No abnormal findings recorded.",
      "brain": "No abnormal findings recorded.",
      "stomach": "No abnormal findings recorded.",
      "joints": "No abnormal findings recorded.",
      "liver": "No abnormal findings recorded."
    }
  }'::jsonb,
  allergies jsonb not null default '[]'::jsonb,
  current_medications jsonb not null default '[]'::jsonb,
  diagnoses jsonb not null default '[]'::jsonb,
  surgeries jsonb not null default '[]'::jsonb,
  medical_history jsonb not null default '[]'::jsonb,
  family_history jsonb not null default '[]'::jsonb,
  notes jsonb not null default '[]'::jsonb,
  treatment_plans jsonb not null default '[]'::jsonb,
  care_team jsonb not null default '[]'::jsonb,
  follow_up_timeline jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_patients_status on public.patients (status);
create index if not exists idx_patients_admission_date on public.patients (admission_date desc);

-- -----------------------------------------------------------------------------
-- 3. referrals
-- -----------------------------------------------------------------------------
create table if not exists public.referrals (
  id text primary key default ('ref-' || replace(gen_random_uuid()::text, '-', '')),
  patient_id text not null references public.patients(id) on delete cascade,
  patient_name text not null,
  patient_age integer not null default 0,
  patient_mrn text not null,
  from_doctor text not null,
  from_doctor_hospital text not null default '',
  to_doctor text not null,
  to_specialist text not null,
  department text not null default '',
  hospital text not null default '',
  priority text not null default 'normal' check (priority in ('normal', 'urgent', 'emergency')),
  reason text not null,
  notes text not null default '',
  status text not null default 'sent' check (status in ('sent', 'accepted', 'rejected', 'completed')),
  date date not null default current_date,
  attached_records_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_referrals_patient_id on public.referrals (patient_id);
create index if not exists idx_referrals_status on public.referrals (status);

-- -----------------------------------------------------------------------------
-- 4. appointments
-- -----------------------------------------------------------------------------
create table if not exists public.appointments (
  id text primary key default ('apt-' || replace(gen_random_uuid()::text, '-', '')),
  patient_id text not null references public.patients(id) on delete cascade,
  patient_name text not null,
  patient_avatar text not null default '',
  patient_mrn text not null,
  doctor_id text not null default '',
  doctor_name text not null,
  doctor_role text not null default '',
  date date not null default current_date,
  time text not null,
  duration text not null default '30 min',
  type text not null default 'in_person' check (type in ('video', 'in_person', 'emergency_review')),
  status text not null default 'upcoming' check (status in ('upcoming', 'in_progress', 'completed', 'cancelled')),
  diagnosis text not null default '',
  meeting_link text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_appointments_patient_id on public.appointments (patient_id);
create index if not exists idx_appointments_date on public.appointments (date asc);

-- -----------------------------------------------------------------------------
-- 5. prescriptions
-- -----------------------------------------------------------------------------
create table if not exists public.prescriptions (
  id text primary key default ('rx-' || replace(gen_random_uuid()::text, '-', '')),
  patient_id text not null references public.patients(id) on delete cascade,
  patient_name text not null,
  patient_mrn text not null,
  prescribed_by text not null,
  drug_name text not null,
  dosage text not null,
  route text not null default 'Oral',
  duration text not null default '30 Days',
  refills text not null default '0',
  notes text not null default '',
  signature_hash text not null default '',
  status text not null default 'active' check (status in ('active', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_prescriptions_patient_id on public.prescriptions (patient_id);

-- -----------------------------------------------------------------------------
-- 6. case_channels
-- -----------------------------------------------------------------------------
create table if not exists public.case_channels (
  id text primary key default ('chan-' || replace(gen_random_uuid()::text, '-', '')),
  patient_id text not null references public.patients(id) on delete cascade,
  patient_name text not null,
  title text not null,
  department text not null default 'General',
  unread_count integer not null default 0,
  last_message text not null default '',
  last_message_time text not null default '',
  is_urgent boolean not null default false,
  participants jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_case_channels_patient_id on public.case_channels (patient_id);

-- -----------------------------------------------------------------------------
-- 7. case_messages
-- -----------------------------------------------------------------------------
create table if not exists public.case_messages (
  id text primary key default ('msg-' || replace(gen_random_uuid()::text, '-', '')),
  channel_id text not null references public.case_channels(id) on delete cascade,
  author_id text not null,
  author_name text not null,
  author_role text not null default '',
  author_avatar text not null default '',
  content text not null,
  timestamp text not null default '',
  reactions jsonb not null default '[]'::jsonb,
  attachments jsonb,
  is_voice_note boolean not null default false,
  voice_duration text,
  mentions jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_case_messages_channel_id on public.case_messages (channel_id);
create index if not exists idx_case_messages_created_at on public.case_messages (created_at asc);

-- -----------------------------------------------------------------------------
-- 8. emergency_cases
-- -----------------------------------------------------------------------------
create table if not exists public.emergency_cases (
  id text primary key default ('em-' || replace(gen_random_uuid()::text, '-', '')),
  patient_id text not null references public.patients(id) on delete cascade,
  patient_name text not null,
  age integer not null default 0,
  room text not null default 'ED Bay 1',
  code_type text not null check (code_type in ('Code Blue', 'Trauma Alert', 'Telemetry Critical', 'Stroke Code')),
  severity text not null default 'Critical Tier 1' check (severity in ('Critical Tier 1', 'Critical Tier 2')),
  heart_rate integer not null default 0,
  spo2 integer not null default 98,
  blood_pressure text not null default '120/80',
  chief_complaint text not null default '',
  elapsed_time text not null default '0m 00s',
  responders_count integer not null default 1,
  status text not null default 'active' check (status in ('active', 'stabilized', 'escalated')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_emergency_cases_patient_id on public.emergency_cases (patient_id);
create index if not exists idx_emergency_cases_status on public.emergency_cases (status);

-- -----------------------------------------------------------------------------
-- 9. ai_analyses
-- -----------------------------------------------------------------------------
create table if not exists public.ai_analyses (
  patient_id text primary key references public.patients(id) on delete cascade,
  summary text not null default '',
  key_findings jsonb not null default '[]'::jsonb,
  risk_detections jsonb not null default '[]'::jsonb,
  drug_interactions jsonb not null default '[]'::jsonb,
  recommended_next_steps jsonb not null default '[]'::jsonb,
  clinical_trial_matches jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- updated_at Triggers
-- -----------------------------------------------------------------------------
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'users',
    'user_profiles',
    'patients',
    'referrals',
    'appointments',
    'prescriptions',
    'case_channels',
    'case_messages',
    'emergency_cases',
    'ai_analyses'
  ] loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I;', tbl, tbl);
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at();',
      tbl, tbl
    );
  end loop;
end $$;

-- -----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- NOTE: Policies below allow server/app access while testing with a publishable
-- key. For production deployments, set SUPABASE_SERVICE_ROLE_KEY on the server
-- and remove the broad policy on public.users so only the server can access it.
-- -----------------------------------------------------------------------------
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'users',
    'user_profiles',
    'patients',
    'referrals',
    'appointments',
    'prescriptions',
    'case_channels',
    'case_messages',
    'emergency_cases',
    'ai_analyses'
  ] loop
    execute format('alter table public.%I enable row level security;', tbl);
    execute format('drop policy if exists "Allow app access on %I" on public.%I;', tbl, tbl);
    execute format(
      'create policy "Allow app access on %I" on public.%I for all using (true) with check (true);',
      tbl, tbl
    );
  end loop;
end $$;

-- -----------------------------------------------------------------------------
-- Realtime Publication
-- -----------------------------------------------------------------------------
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'patients',
    'referrals',
    'appointments',
    'prescriptions',
    'case_channels',
    'case_messages',
    'emergency_cases'
  ] loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I;', tbl);
    end if;
  end loop;
end $$;
