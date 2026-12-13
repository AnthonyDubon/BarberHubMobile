begin;

create table if not exists public.services (
  id text primary key,
  price numeric(8,2) not null check (price > 0),
  duration_minutes integer not null check (duration_minutes between 10 and 60)
);

insert into public.services values
  ('haircut', 80, 30), ('beard', 60, 20), ('haircutBeard', 180, 60)
on conflict (id) do nothing;

-- El rol admin se asigna desde SQL Editor al UUID del usuario.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create or replace function public.is_barber_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id),
  service_id text not null references public.services(id),
  customer_name text not null check (length(btrim(customer_name)) between 1 and 100),
  phone text not null check (phone ~ '^[0-9]{8}$'),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  check (ends_at > starts_at),
  -- PostgreSQL arbitra incluso cuando dos solicitudes llegan a la vez.
  exclude using gist (tstzrange(starts_at, ends_at, '[)') with &&)
    where (status <> 'cancelled')
);

create or replace function public.validate_barber_appointment()
returns trigger language plpgsql set search_path = ''
as $$
declare
  local_start timestamp;
  local_end timestamp;
  duration integer;
begin
  if tg_op = 'UPDATE' then
    if old.status in ('completed', 'cancelled') then
      raise exception 'Appointment is closed' using errcode = '23514';
    end if;
    if new.starts_at is distinct from old.starts_at then
      if old.status <> 'pending' or new.status <> old.status
         or old.starts_at <= now() or old.user_id <> auth.uid() then
        raise exception 'Appointment cannot be rescheduled' using errcode = '23514';
      end if;
    end if;
    if new.status <> old.status then
      if new.status = 'cancelled'
         or (public.is_barber_admin() and
            ((old.status = 'pending' and new.status = 'confirmed')
             or (old.status = 'confirmed' and new.status = 'completed'))) then
        return new;
      end if;
      raise exception 'Invalid status transition' using errcode = '23514';
    end if;
    if new.starts_at = old.starts_at then return new; end if;
  end if;

  select duration_minutes into strict duration from public.services where id = new.service_id;
  new.ends_at := new.starts_at + make_interval(mins => duration);
  local_start := new.starts_at at time zone 'America/Tegucigalpa';
  local_end := new.ends_at at time zone 'America/Tegucigalpa';
  if new.starts_at <= now() or local_start::time < time '09:00'
     or local_start::date > (now() at time zone 'America/Tegucigalpa')::date + 6
     or local_end::time > time '18:00' or local_end::date <> local_start::date
     or extract(minute from local_start)::integer % 10 <> 0
     or extract(second from local_start) <> 0 then
    raise exception 'Invalid appointment time' using errcode = '23514';
  end if;
  return new;
end;
$$;

drop trigger if exists validate_appointment on public.appointments;
create trigger validate_appointment before insert or update on public.appointments
for each row execute function public.validate_barber_appointment();

alter table public.services enable row level security;
alter table public.appointments enable row level security;
alter table public.admin_users enable row level security;

revoke all on public.services, public.appointments, public.admin_users from public, anon, authenticated;
grant select on public.services to anon, authenticated;
grant select on public.appointments to authenticated;
grant insert (service_id, customer_name, phone, starts_at) on public.appointments to authenticated;
grant update (starts_at, status) on public.appointments to authenticated;

drop policy if exists read_services on public.services;
create policy read_services on public.services for select to anon, authenticated using (true);

drop policy if exists read_appointments on public.appointments;
create policy read_appointments on public.appointments for select to authenticated
using (user_id = (select auth.uid()) or (select public.is_barber_admin()));

drop policy if exists create_appointment on public.appointments;
create policy create_appointment on public.appointments for insert to authenticated
with check (user_id = (select auth.uid()) and status = 'pending');

drop policy if exists update_appointments on public.appointments;
create policy update_appointments on public.appointments for update to authenticated
using (user_id = (select auth.uid()) or (select public.is_barber_admin()))
with check (user_id = (select auth.uid()) or (select public.is_barber_admin()));

-- Devuelve solo horarios disponibles, sin exponer citas de otros clientes.
create or replace function public.available_slots(day date, service text, editing uuid default null)
returns table (starts_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select slot
  from public.services s
  cross join lateral generate_series(
    (day + time '09:00') at time zone 'America/Tegucigalpa',
    ((day + time '18:00') at time zone 'America/Tegucigalpa') - make_interval(mins => s.duration_minutes),
    interval '10 minutes'
  ) as slots(slot)
  where s.id = service and slot > now() and day between
    (now() at time zone 'America/Tegucigalpa')::date and
    (now() at time zone 'America/Tegucigalpa')::date + 6
    and not exists (
      select 1 from public.appointments a
      where a.status <> 'cancelled'
        and not (a.id is not distinct from editing and a.user_id = auth.uid() and a.status = 'pending')
        and tstzrange(a.starts_at, a.ends_at, '[)') &&
            tstzrange(slot, slot + make_interval(mins => s.duration_minutes), '[)')
    )
  order by slot;
$$;

revoke execute on function public.is_barber_admin(), public.available_slots(date, text, uuid)
from public, anon, authenticated;
grant execute on function public.is_barber_admin(), public.available_slots(date, text, uuid)
to authenticated;

commit;
