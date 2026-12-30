-- End free valuations, add broker subscriptions and consultation purchases.

create table if not exists public.broker_subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text unique,
  status text not null default 'inactive',
  founding boolean not null default false,
  period_start timestamptz,
  period_end timestamptz,
  reports_used integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint broker_reports_used_nonneg check (reports_used >= 0)
);

alter table public.broker_subscriptions enable row level security;

drop policy if exists "broker_subscriptions_select_own" on public.broker_subscriptions;
create policy "broker_subscriptions_select_own"
  on public.broker_subscriptions
  for select
  to authenticated
  using (auth.uid() = user_id);

grant select on table public.broker_subscriptions to authenticated;
grant select, insert, update on table public.broker_subscriptions to service_role;

create table if not exists public.consultation_purchases (
  session_id text primary key,
  user_id uuid references auth.users (id) on delete set null,
  email text,
  created_at timestamptz not null default now()
);

alter table public.consultation_purchases enable row level security;

drop policy if exists "consultation_purchases_select_own" on public.consultation_purchases;
create policy "consultation_purchases_select_own"
  on public.consultation_purchases
  for select
  to authenticated
  using (auth.uid() = user_id);

grant select on table public.consultation_purchases to authenticated;
grant select, insert on table public.consultation_purchases to service_role;

create or replace function public.founding_broker_count()
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::integer
  from public.broker_subscriptions
  where founding = true
    and status in ('active', 'trialing', 'past_due');
$$;

create or replace function public.record_consultation_purchase(
  p_user_id uuid,
  p_session_id text,
  p_email text default null,
  p_event_id text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  insert into public.stripe_events (event_id, session_id, user_id, credits_granted)
  values (
    coalesce(nullif(trim(p_event_id), ''), trim(p_session_id)),
    trim(p_session_id),
    p_user_id,
    0
  )
  on conflict do nothing;

  insert into public.consultation_purchases (session_id, user_id, email)
  values (trim(p_session_id), p_user_id, nullif(trim(p_email), ''))
  on conflict (session_id) do nothing;

  return jsonb_build_object(
    'granted', false,
    'paid', true,
    'consultation', true,
    'credit_balance', coalesce((select credit_balance from public.profiles where user_id = p_user_id), 0)
  );
end;
$$;

create or replace function public.activate_broker_subscription(
  p_user_id uuid,
  p_customer_id text,
  p_subscription_id text,
  p_founding boolean,
  p_period_start timestamptz,
  p_period_end timestamptz,
  p_session_id text,
  p_event_id text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  founding_ok boolean := false;
  founding_now integer;
begin
  insert into public.stripe_events (event_id, session_id, user_id, credits_granted)
  values (
    coalesce(nullif(trim(p_event_id), ''), trim(p_session_id)),
    trim(p_session_id),
    p_user_id,
    0
  )
  on conflict do nothing;

  if p_founding then
    select public.founding_broker_count() into founding_now;
    founding_ok := founding_now < 25
      or exists (
        select 1 from public.broker_subscriptions
        where user_id = p_user_id and founding = true
      );
  end if;

  insert into public.broker_subscriptions (
    user_id, stripe_customer_id, stripe_subscription_id, status, founding,
    period_start, period_end, reports_used, updated_at
  ) values (
    p_user_id, p_customer_id, p_subscription_id, 'active', founding_ok,
    p_period_start, p_period_end, 0, now()
  )
  on conflict (user_id) do update
    set stripe_customer_id = excluded.stripe_customer_id,
        stripe_subscription_id = excluded.stripe_subscription_id,
        status = 'active',
        founding = public.broker_subscriptions.founding or excluded.founding,
        period_start = excluded.period_start,
        period_end = excluded.period_end,
        reports_used = case
          when public.broker_subscriptions.period_start is distinct from excluded.period_start
            then 0
          else public.broker_subscriptions.reports_used
        end,
        updated_at = now();

  return jsonb_build_object(
    'activated', true,
    'founding', founding_ok,
    'paid', true,
    'consultation', false,
    'granted', false
  );
end;
$$;

create or replace function public.set_broker_subscription_status(
  p_subscription_id text,
  p_status text,
  p_period_start timestamptz default null,
  p_period_end timestamptz default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  update public.broker_subscriptions
     set status = p_status,
         period_start = coalesce(p_period_start, period_start),
         period_end = coalesce(p_period_end, period_end),
         reports_used = case
           when p_period_start is not null
            and period_start is distinct from p_period_start
             then 0
           else reports_used
         end,
         updated_at = now()
   where stripe_subscription_id = p_subscription_id;

  return jsonb_build_object('updated', found);
end;
$$;

create or replace function public.consume_broker_report(p_user_id uuid, p_limit integer)
returns jsonb
language sql
volatile
security definer
set search_path = public
as $$
  with claimed as (
    update public.broker_subscriptions
       set reports_used = reports_used + 1,
           updated_at = now()
     where user_id = p_user_id
       and status in ('active', 'trialing')
       and (period_end is null or period_end > now())
       and reports_used < p_limit
    returning reports_used, period_end, founding
  )
  select coalesce(
    (select jsonb_build_object(
       'allowed', true,
       'reports_used', reports_used,
       'founding', founding
     ) from claimed),
    jsonb_build_object('allowed', false)
  );
$$;

create or replace function public.refund_broker_report(p_user_id uuid)
returns jsonb
language sql
volatile
security definer
set search_path = public
as $$
  with undone as (
    update public.broker_subscriptions
       set reports_used = greatest(0, reports_used - 1),
           updated_at = now()
     where user_id = p_user_id
       and reports_used > 0
    returning reports_used
  )
  select coalesce(
    (select jsonb_build_object('reports_used', reports_used) from undone),
    jsonb_build_object('reports_used', 0)
  );
$$;

revoke all on function public.founding_broker_count() from public, anon, authenticated;
grant execute on function public.founding_broker_count() to service_role;

revoke all on function public.record_consultation_purchase(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.record_consultation_purchase(uuid, text, text, text) to service_role;

revoke all on function public.activate_broker_subscription(uuid, text, text, boolean, timestamptz, timestamptz, text, text) from public, anon, authenticated;
grant execute on function public.activate_broker_subscription(uuid, text, text, boolean, timestamptz, timestamptz, text, text) to service_role;

revoke all on function public.set_broker_subscription_status(text, text, timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.set_broker_subscription_status(text, text, timestamptz, timestamptz) to service_role;

revoke all on function public.consume_broker_report(uuid, integer) from public, anon, authenticated;
grant execute on function public.consume_broker_report(uuid, integer) to service_role;

revoke all on function public.refund_broker_report(uuid) from public, anon, authenticated;
grant execute on function public.refund_broker_report(uuid) to service_role;
