-- ShifoTop verified provider catalogue, staging-first migration
-- 2027-01-01. Never run against production before backup/restore + legal review.
-- Namespaced st_* to avoid overwriting existing doctors/clinics/reviews.
begin;
create extension if not exists pgcrypto;

create schema if not exists shifo_catalog_private;
revoke all on schema shifo_catalog_private from public, anon, authenticated;

create table if not exists public.st_provider_organizations (
 id uuid primary key default gen_random_uuid(),
 source_key text not null unique check (source_key ~ '^org-[a-z0-9-]+$'),
 kind text not null check (kind in ('clinic','hospital','laboratory')),
 name text not null check (char_length(name) between 2 and 200),
 legal_name text,
 official_url text check (official_url is null or official_url ~ '^https://'),
 official_phone text check (official_phone is null or official_phone ~ '^\+998[0-9]{9}$'),
 registry_license_number text,
 status text not null default 'draft' check (status in ('draft','pending','published','suspended')),
 verified_at timestamptz,
 next_review_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint st_organizations_publish_gate check (status <> 'published' or verified_at is not null)
);

create table if not exists public.st_provider_branches (
 id uuid primary key default gen_random_uuid(),
 source_key text not null unique check (source_key ~ '^[a-z0-9-]+$'),
 organization_id uuid not null references public.st_provider_organizations(id) on delete restrict,
 region text not null,
 district text not null,
 street_address text not null,
 full_address text not null,
 latitude numeric(10,7) check (latitude between -90 and 90),
 longitude numeric(10,7) check (longitude between -180 and 180),
 public_phone text check (public_phone is null or public_phone ~ '^\+998[0-9]{9}$'),
 public_hours text,
 source_url text not null check (source_url ~ '^https://'),
 status text not null default 'draft' check (status in ('draft','pending','published','suspended')),
 verified_at timestamptz,
 created_at timestamptz not null default now(),
 constraint st_branches_publish_gate check (status <> 'published' or verified_at is not null)
);

create table if not exists public.st_provider_doctors (
 id uuid primary key default gen_random_uuid(),
 source_key text not null unique check (source_key ~ '^doc-[a-z0-9-]+$'),
 full_name text not null check (char_length(full_name) between 3 and 160),
 bio_public text,
 primary_specialty text not null,
 photo_url text check (photo_url is null or photo_url ~ '^https://'),
 photo_rights_confirmed boolean not null default false,
 public_source_url text not null check (public_source_url ~ '^https://'),
 status text not null default 'draft' check (status in ('draft','pending','published','suspended')),
 verified_at timestamptz,
 next_review_at timestamptz,
 created_at timestamptz not null default now(),
 constraint st_doctors_photo_rights check (photo_url is null or photo_rights_confirmed),
 constraint st_doctors_publish_gate check (status <> 'published' or verified_at is not null)
);

create table if not exists public.st_provider_specialties (
 id uuid primary key default gen_random_uuid(),
 slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
 name_uz text not null, name_ru text, name_en text
);

create table if not exists public.st_provider_doctor_specialties (
 doctor_id uuid not null references public.st_provider_doctors(id) on delete cascade,
 specialty_id uuid not null references public.st_provider_specialties(id) on delete restrict,
 is_primary boolean not null default false,
 primary key (doctor_id,specialty_id)
);
create unique index if not exists st_one_primary_specialty
 on public.st_provider_doctor_specialties(doctor_id) where is_primary;

create table if not exists public.st_provider_workplaces (
 doctor_id uuid not null references public.st_provider_doctors(id) on delete cascade,
 branch_id uuid not null references public.st_provider_branches(id) on delete restrict,
 active boolean not null default true,
 verified_at timestamptz,
 primary key (doctor_id,branch_id)
);

create table if not exists public.st_provider_social_links (
 id uuid primary key default gen_random_uuid(),
 doctor_id uuid references public.st_provider_doctors(id) on delete cascade,
 organization_id uuid references public.st_provider_organizations(id) on delete cascade,
 platform text not null check (platform in ('instagram','telegram')),
 url text not null check (
  (platform='instagram' and url ~ '^https://(www\.)?instagram\.com/[a-zA-Z0-9_.]+/?$')
  or (platform='telegram' and url ~ '^https://t\.me/[a-zA-Z0-9_]+/?$')
 ),
 verified_at timestamptz,
 check ((doctor_id is not null)::int + (organization_id is not null)::int = 1)
);
create unique index if not exists st_doctor_social_unique on public.st_provider_social_links(doctor_id,platform) where doctor_id is not null;
create unique index if not exists st_org_social_unique on public.st_provider_social_links(organization_id,platform) where organization_id is not null;

create table if not exists public.st_provider_reviews (
 id uuid primary key default gen_random_uuid(),
 doctor_id uuid not null references public.st_provider_doctors(id) on delete restrict,
 author_user_id uuid not null references auth.users(id) on delete cascade,
 author_display_name text not null check (char_length(author_display_name) between 2 and 60),
 body text not null check (char_length(body) between 5 and 1500),
 rating smallint not null check (rating between 1 and 5),
 moderation_status text not null default 'pending' check (moderation_status in ('pending','approved','rejected','hidden')),
 created_at timestamptz not null default now(),
 moderated_at timestamptz,
 unique (doctor_id,author_user_id)
);

-- Raw source documents, photos consent, import batches, admin decisions
-- are NEVER exposed through the autogenerated browser API.
create table if not exists shifo_catalog_private.st_ingestion_batches (
 id uuid primary key default gen_random_uuid(),
 origin text not null,
 payload_sha256 text not null unique,
 status text not null default 'queued' check (status in ('queued','validated','imported','failed')),
 imported_at timestamptz,
 created_at timestamptz not null default now()
);
create table if not exists shifo_catalog_private.st_source_evidence (
 id uuid primary key default gen_random_uuid(),
 entity_kind text not null check (entity_kind in ('doctor','organization','branch')),
 source_key text not null,
 field_name text not null,
 source_url text not null check (source_url ~ '^https://'),
 checked_at timestamptz,
 verified_by uuid references auth.users(id),
 permission_basis text,
 next_review_at timestamptz,
 created_at timestamptz not null default now(),
 unique (entity_kind,source_key,field_name,source_url)
);
create table if not exists shifo_catalog_private.st_moderation_log (
 id uuid primary key default gen_random_uuid(),
 actor_id uuid references auth.users(id),
 subject_type text not null,
 subject_id uuid not null,
 action text not null,
 reason text,
 created_at timestamptz not null default now()
);

create index if not exists st_doctors_public_specialty on public.st_provider_doctors(primary_specialty)
 where status='published';
create index if not exists st_branches_region_district on public.st_provider_branches(region,district)
 where status='published';
create index if not exists st_workplaces_branch on public.st_provider_workplaces(branch_id);
create index if not exists st_reviews_published on public.st_provider_reviews(doctor_id,created_at desc)
 where moderation_status='approved';

alter table public.st_provider_organizations enable row level security;
alter table public.st_provider_branches enable row level security;
alter table public.st_provider_doctors enable row level security;
alter table public.st_provider_specialties enable row level security;
alter table public.st_provider_doctor_specialties enable row level security;
alter table public.st_provider_workplaces enable row level security;
alter table public.st_provider_social_links enable row level security;
alter table public.st_provider_reviews enable row level security;

-- Deny everything by default: explicitly grant only narrow public reads.
revoke all on all tables in schema shifo_catalog_private from public, anon, authenticated;
revoke all on public.st_provider_organizations, public.st_provider_branches,
 public.st_provider_doctors, public.st_provider_specialties,
 public.st_provider_doctor_specialties, public.st_provider_workplaces,
 public.st_provider_social_links, public.st_provider_reviews from public, anon, authenticated;

grant select on public.st_provider_organizations,public.st_provider_branches,
 public.st_provider_doctors,public.st_provider_specialties,
 public.st_provider_doctor_specialties,public.st_provider_workplaces,
 public.st_provider_social_links to anon,authenticated;
-- Exclude private author_user_id and moderation_status from browser reads.
grant select (id,doctor_id,author_display_name,body,rating,created_at)
 on public.st_provider_reviews to anon,authenticated;
grant insert (doctor_id,author_user_id,author_display_name,body,rating)
 on public.st_provider_reviews to authenticated;

drop policy if exists st_org_public_read on public.st_provider_organizations;
create policy st_org_public_read on public.st_provider_organizations for select
 to anon,authenticated using (status='published' and verified_at is not null);

drop policy if exists st_branch_public_read on public.st_provider_branches;
create policy st_branch_public_read on public.st_provider_branches for select
 to anon,authenticated using (
  status='published' and verified_at is not null and exists (
   select 1 from public.st_provider_organizations o
   where o.id=organization_id and o.status='published' and o.verified_at is not null
  )
 );

drop policy if exists st_doctor_public_read on public.st_provider_doctors;
create policy st_doctor_public_read on public.st_provider_doctors for select
 to anon,authenticated using (status='published' and verified_at is not null);

drop policy if exists st_specialty_public_read on public.st_provider_specialties;
create policy st_specialty_public_read on public.st_provider_specialties for select
 to anon,authenticated using (true);

drop policy if exists st_doctor_specialty_public_read on public.st_provider_doctor_specialties;
create policy st_doctor_specialty_public_read on public.st_provider_doctor_specialties for select
 to anon,authenticated using (
  exists (select 1 from public.st_provider_doctors d
   where d.id=doctor_id and d.status='published')
 );

drop policy if exists st_workplace_public_read on public.st_provider_workplaces;
create policy st_workplace_public_read on public.st_provider_workplaces for select
 to anon,authenticated using (
  active and verified_at is not null
  and exists (select 1 from public.st_provider_doctors d where d.id=doctor_id and d.status='published')
  and exists (select 1 from public.st_provider_branches b where b.id=branch_id and b.status='published')
 );

drop policy if exists st_social_public_read on public.st_provider_social_links;
create policy st_social_public_read on public.st_provider_social_links for select
 to anon,authenticated using (
  verified_at is not null and (
   exists (select 1 from public.st_provider_doctors d where d.id=doctor_id and d.status='published')
   or exists (select 1 from public.st_provider_organizations o where o.id=organization_id and o.status='published')
  )
 );

drop policy if exists st_review_public_read on public.st_provider_reviews;
create policy st_review_public_read on public.st_provider_reviews for select
 to anon,authenticated using (
  moderation_status='approved'
  and exists (select 1 from public.st_provider_doctors d where d.id=doctor_id and d.status='published')
 );

drop policy if exists st_review_authenticated_insert on public.st_provider_reviews;
create policy st_review_authenticated_insert on public.st_provider_reviews for insert
 to authenticated with check (
  author_user_id=auth.uid() and moderation_status='pending'
  and exists (select 1 from public.st_provider_doctors d where d.id=doctor_id and d.status='published')
 );

-- No client policies for UPDATE/DELETE, publish, verify or moderation.
-- Those operations require a dedicated trusted server and audited access.
-- A private source/evidence view must not be created under public.

create or replace view public.st_public_doctor_cards
 with (security_invoker=true) as
 select id,source_key,full_name,primary_specialty,photo_url,public_source_url,verified_at
 from public.st_provider_doctors
 where status='published' and verified_at is not null;

revoke all on public.st_public_doctor_cards from public,anon,authenticated;
grant select on public.st_public_doctor_cards to anon,authenticated;
commit;