-- Buyer requests for the $99 Before You Buy purchase review.
-- Payment is arranged after the request. This table does not record charges.
create table if not exists public.purchase_review_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  listing_url text,
  listing_text text,
  notes text,
  user_agent text,
  created_at timestamptz not null default now(),
  constraint purchase_review_requests_listing_present
    check (
      (listing_url is not null and length(trim(listing_url)) > 0)
      or (listing_text is not null and length(trim(listing_text)) > 0)
    )
);

create index if not exists purchase_review_requests_created_at_idx
  on public.purchase_review_requests (created_at desc);

alter table public.purchase_review_requests enable row level security;

drop policy if exists "anon_insert_purchase_review_requests" on public.purchase_review_requests;
create policy "anon_insert_purchase_review_requests"
  on public.purchase_review_requests
  for insert
  to anon, authenticated
  with check (true);

grant insert on table public.purchase_review_requests to anon, authenticated;
