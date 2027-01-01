-- ShifoTop cross-account public reviews v2 (2027-01-01)
-- STAGING FIRST. Does not alter or delete existing public.reviews.
-- Keep all production review history until it can be audited and migrated.
-- Requires Supabase Auth. Never put service_role or secret keys in browser code.
begin;
create extension if not exists pgcrypto;
create table if not exists public.shifotop_public_reviews (
  id uuid primary key default gen_random_uuid(),
  category text not null check (
    category in ('doctors','clinics','labs','pharmacies',
                 'insurance','medical_store','abroad_treatment')
  ),
  item_id text not null check (char_length(item_id) between 1 and 160),
  author_user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  author text not null check (char_length(btrim(author)) between 2 and 60),
  body text not null check (char_length(btrim(body)) between 5 and 1500),
  rating smallint not null check (rating between 1 and 5),
  moderation_status text not null default 'published'
    check (moderation_status in ('published','hidden','pending','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (author_user_id,category,item_id)
);

create index if not exists st_public_reviews_read
 on public.shifotop_public_reviews(category,item_id,created_at desc)
 where moderation_status='published';

alter table public.shifotop_public_reviews enable row level security;

-- Restrict client-visible columns; public visitors must never receive auth user IDs,
-- moderation state, or other internal review metadata from a select * request.
revoke all on public.shifotop_public_reviews from public,anon,authenticated;
grant select (id,category,item_id,author,body,rating,created_at)
  on public.shifotop_public_reviews to anon,authenticated;
grant insert (category,item_id,author,body,rating)
  on public.shifotop_public_reviews to authenticated;

drop policy if exists st_reviews_v2_public_read on public.shifotop_public_reviews;
create policy st_reviews_v2_public_read
  on public.shifotop_public_reviews for select to anon,authenticated
  using (moderation_status='published');

drop policy if exists st_reviews_v2_real_user_write on public.shifotop_public_reviews;
create policy st_reviews_v2_real_user_write
  on public.shifotop_public_reviews for insert to authenticated
  with check (
    author_user_id=(select auth.uid())
    and (select auth.uid()) is not null
    and coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false)=false
    and moderation_status='published'
  );

-- No UPDATE or DELETE policy/grant for clients; server-side administrators moderate
-- spam/abuse using a private, audited backend with elevated credentials.
-- Never create public security-definer moderation RPCs.
notify pgrst,'reload schema';
commit;
