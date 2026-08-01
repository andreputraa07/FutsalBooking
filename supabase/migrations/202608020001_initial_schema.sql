-- FutsalBooking initial schema, security policies, storage, and RPC functions.
create extension if not exists pgcrypto;
create extension if not exists btree_gist;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  avatar_url text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fields (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  field_type text check (field_type in ('Sintetis', 'Vinyl', 'Rumput buatan', 'Indoor', 'Outdoor')),
  price_per_hour numeric(12,2) not null check (price_per_hour >= 0),
  location text,
  address text,
  capacity integer check (capacity > 0),
  rules text,
  main_image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.field_images (
  id uuid primary key default gen_random_uuid(),
  field_id uuid not null references public.fields(id) on delete cascade,
  image_url text not null,
  is_primary boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.facilities (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  icon text,
  created_at timestamptz not null default now()
);

create table if not exists public.field_facilities (
  id uuid primary key default gen_random_uuid(),
  field_id uuid not null references public.fields(id) on delete cascade,
  facility_id uuid not null references public.facilities(id) on delete cascade,
  unique (field_id, facility_id)
);

create table if not exists public.operating_hours (
  id uuid primary key default gen_random_uuid(),
  field_id uuid not null references public.fields(id) on delete cascade,
  day_of_week integer not null check (day_of_week between 0 and 6),
  open_time time,
  close_time time,
  slot_duration integer not null default 60 check (slot_duration > 0),
  is_closed boolean not null default false,
  unique (field_id, day_of_week),
  check (is_closed or (open_time is not null and close_time is not null and open_time < close_time))
);

create table if not exists public.blocked_schedules (
  id uuid primary key default gen_random_uuid(),
  field_id uuid not null references public.fields(id) on delete cascade,
  blocked_date date not null,
  start_time time,
  end_time time,
  reason text,
  is_full_day boolean not null default false,
  created_at timestamptz not null default now(),
  check (is_full_day or (start_time is not null and end_time is not null and start_time < end_time))
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text unique not null,
  user_id uuid not null references public.profiles(id),
  field_id uuid not null references public.fields(id),
  booking_date date not null,
  start_time time not null,
  end_time time not null,
  duration integer not null check (duration >= 1),
  price_per_hour numeric(12,2) not null check (price_per_hour >= 0),
  total_price numeric(12,2) not null check (total_price >= 0),
  booking_status text not null default 'pending_payment' check (booking_status in ('pending_payment','waiting_confirmation','confirmed','completed','cancelled','rejected')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','waiting_verification','paid','rejected','refunded')),
  payment_method text check (payment_method in ('bank_transfer','qris')),
  notes text,
  admin_notes text,
  cancellation_reason text,
  payment_deadline timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (start_time < end_time),
  check (total_price = price_per_hour * duration)
);

alter table public.bookings drop constraint if exists bookings_no_active_overlap;
alter table public.bookings add constraint bookings_no_active_overlap
  exclude using gist (
    field_id with =,
    tsrange(booking_date + start_time, booking_date + end_time, '[)') with &&
  ) where (booking_status in ('pending_payment','waiting_confirmation','confirmed'));

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  user_id uuid not null references public.profiles(id),
  amount numeric(12,2) not null check (amount >= 0),
  payment_method text check (payment_method in ('bank_transfer','qris')),
  payment_proof_url text not null,
  status text not null default 'waiting_verification' check (status in ('unpaid','waiting_verification','paid','rejected','refunded')),
  rejection_reason text,
  verified_by uuid references public.profiles(id),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.booking_status_logs (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  previous_status text,
  new_status text not null,
  changed_by uuid references auth.users(id),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.app_settings (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);

create index if not exists bookings_user_id_idx on public.bookings(user_id);
create index if not exists bookings_field_date_idx on public.bookings(field_id, booking_date);
create index if not exists bookings_status_idx on public.bookings(booking_status, payment_status);
create index if not exists payments_booking_id_idx on public.payments(booking_id);
create index if not exists blocked_schedules_field_date_idx on public.blocked_schedules(field_id, blocked_date);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select coalesce((select role = 'admin' and is_active from public.profiles where id = auth.uid()), false); $$;

create or replace function public.current_user_role()
returns text language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid(); $$;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email, phone)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), new.email, coalesce(new.raw_user_meta_data->>'phone',''))
  on conflict (id) do update set email = excluded.email;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists fields_updated_at on public.fields;
create trigger fields_updated_at before update on public.fields for each row execute function public.set_updated_at();
drop trigger if exists bookings_updated_at on public.bookings;
create trigger bookings_updated_at before update on public.bookings for each row execute function public.set_updated_at();

create or replace function public.protect_profile_privileges()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() = old.id and not public.is_admin() and (new.role <> old.role or new.is_active <> old.is_active) then
    raise exception 'Customer tidak dapat mengubah role atau status akun sendiri.';
  end if;
  return new;
end; $$;
drop trigger if exists protect_profile_privileges_trigger on public.profiles;
create trigger protect_profile_privileges_trigger before update on public.profiles for each row execute function public.protect_profile_privileges();

create or replace function public.protect_customer_booking_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_admin() then return new; end if;
  if auth.uid() is null or old.user_id <> auth.uid() then raise exception 'Akses ditolak.'; end if;
  if new.user_id <> old.user_id or new.field_id <> old.field_id or new.booking_date <> old.booking_date
     or new.start_time <> old.start_time or new.end_time <> old.end_time or new.duration <> old.duration
     or new.price_per_hour <> old.price_per_hour or new.total_price <> old.total_price then
    raise exception 'Customer tidak dapat mengubah detail jadwal atau harga.';
  end if;
  if new.admin_notes is distinct from old.admin_notes or new.notes is distinct from old.notes
     or new.payment_method is distinct from old.payment_method then
    raise exception 'Customer tidak dapat mengubah catatan admin, metode, atau detail booking.';
  end if;
  if new.booking_status = 'cancelled' and old.booking_status in ('pending_payment','waiting_confirmation','confirmed') then
    if (old.booking_date + old.start_time) <= (now() at time zone 'Asia/Jakarta')
       + make_interval(hours => coalesce((select value::integer from public.app_settings where key='cancellation_hours'),6)) then
      raise exception 'Batas waktu pembatalan booking telah lewat.';
    end if;
    if new.payment_status is distinct from old.payment_status then raise exception 'Status pembayaran tidak boleh diubah saat pembatalan.'; end if;
    return new;
  end if;
  if old.booking_status = 'pending_payment' and new.booking_status = 'waiting_confirmation'
     and old.payment_status in ('unpaid','rejected') and new.payment_status = 'waiting_verification'
     and new.cancellation_reason is not distinct from old.cancellation_reason then return new; end if;
  raise exception 'Perubahan status booking tidak diizinkan.';
end; $$;
drop trigger if exists protect_customer_booking_update_trigger on public.bookings;
create trigger protect_customer_booking_update_trigger before update on public.bookings for each row execute function public.protect_customer_booking_update();

create or replace function public.log_booking_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into public.booking_status_logs(booking_id, previous_status, new_status, changed_by, notes)
    values (new.id, null, new.booking_status, auth.uid(), 'Booking dibuat');
  elsif new.booking_status is distinct from old.booking_status then
    insert into public.booking_status_logs(booking_id, previous_status, new_status, changed_by, notes)
    values (new.id, old.booking_status, new.booking_status, auth.uid(), coalesce(new.admin_notes, new.cancellation_reason));
  end if;
  return new;
end; $$;
drop trigger if exists log_booking_status_trigger on public.bookings;
create trigger log_booking_status_trigger after insert or update on public.bookings for each row execute function public.log_booking_status();

create or replace function public.validate_booking_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_field public.fields; v_hours public.operating_hours;
begin
  if auth.uid() is null or public.is_admin() then return new; end if;
  if new.user_id <> auth.uid() then raise exception 'Booking harus dibuat untuk akun sendiri.'; end if;
  select * into v_field from public.fields where id=new.field_id and is_active;
  if not found then raise exception 'Lapangan tidak tersedia.'; end if;
  if new.booking_date < (now() at time zone 'Asia/Jakarta')::date then raise exception 'Tanggal booking tidak boleh di masa lalu.'; end if;
  if new.duration < 1 or new.end_time <> new.start_time + make_interval(hours=>new.duration) then raise exception 'Durasi booking tidak valid.'; end if;
  if new.price_per_hour <> v_field.price_per_hour or new.total_price <> v_field.price_per_hour*new.duration then raise exception 'Harga booking tidak valid.'; end if;
  select * into v_hours from public.operating_hours where field_id=new.field_id and day_of_week=extract(dow from new.booking_date)::integer;
  if not found or v_hours.is_closed or new.start_time<v_hours.open_time or new.end_time>v_hours.close_time then raise exception 'Jam booking di luar jam operasional.'; end if;
  if exists(select 1 from public.blocked_schedules b where b.field_id=new.field_id and b.blocked_date=new.booking_date and (b.is_full_day or (new.start_time<b.end_time and new.end_time>b.start_time))) then raise exception 'Jadwal diblokir oleh admin.'; end if;
  return new;
end; $$;
drop trigger if exists validate_booking_insert_trigger on public.bookings;
create trigger validate_booking_insert_trigger before insert on public.bookings for each row execute function public.validate_booking_insert();

create or replace function public.create_booking(
  p_field_id uuid, p_booking_date date, p_start_time time, p_duration integer,
  p_payment_method text, p_notes text default null
) returns public.bookings language plpgsql security invoker set search_path = public as $$
declare
  v_field public.fields;
  v_hours public.operating_hours;
  v_end_time time;
  v_booking public.bookings;
  v_code text;
begin
  if auth.uid() is null then raise exception 'Silakan login terlebih dahulu.'; end if;
  if p_booking_date < (now() at time zone 'Asia/Jakarta')::date then raise exception 'Tanggal booking tidak boleh di masa lalu.'; end if;
  if p_duration < 1 then raise exception 'Durasi minimal 1 jam.'; end if;
  if p_payment_method not in ('bank_transfer','qris') then raise exception 'Metode pembayaran tidak valid.'; end if;

  select * into v_field from public.fields where id = p_field_id and is_active = true;
  if not found then raise exception 'Lapangan tidak tersedia.'; end if;
  v_end_time := p_start_time + make_interval(hours => p_duration);
  if v_end_time <= p_start_time then raise exception 'Booking tidak boleh melewati tengah malam.'; end if;

  select * into v_hours from public.operating_hours
  where field_id = p_field_id and day_of_week = extract(dow from p_booking_date)::integer;
  if not found or v_hours.is_closed then raise exception 'Lapangan tutup pada tanggal tersebut.'; end if;
  if p_start_time < v_hours.open_time or v_end_time > v_hours.close_time then raise exception 'Jam booking di luar jam operasional.'; end if;
  if exists (
    select 1 from public.blocked_schedules b where b.field_id = p_field_id and b.blocked_date = p_booking_date
    and (b.is_full_day or (p_start_time < b.end_time and v_end_time > b.start_time))
  ) then raise exception 'Jadwal diblokir oleh admin.'; end if;
  if exists (
    select 1 from public.bookings b where b.field_id = p_field_id and b.booking_date = p_booking_date
    and b.booking_status in ('pending_payment','waiting_confirmation','confirmed')
    and p_start_time < b.end_time and v_end_time > b.start_time
  ) then raise exception 'Jadwal bentrok dengan booking aktif.'; end if;

  v_code := 'FB-' || to_char(now() at time zone 'Asia/Jakarta','YYYYMMDD') || '-' || upper(substr(encode(extensions.gen_random_bytes(4),'hex'),1,8));
  insert into public.bookings (
    booking_code,user_id,field_id,booking_date,start_time,end_time,duration,price_per_hour,total_price,
    booking_status,payment_status,payment_method,notes,payment_deadline
  ) values (
    v_code,auth.uid(),p_field_id,p_booking_date,p_start_time,v_end_time,p_duration,v_field.price_per_hour,
    v_field.price_per_hour*p_duration,'pending_payment','unpaid',p_payment_method,p_notes,now()+interval '30 minutes'
  ) returning * into v_booking;
  return v_booking;
exception when exclusion_violation then
  raise exception 'Jadwal bentrok dengan booking aktif.';
end; $$;

create or replace function public.verify_payment(p_payment_id uuid, p_approved boolean, p_rejection_reason text default null, p_admin_notes text default null)
returns public.payments language plpgsql security definer set search_path = public as $$
declare v_payment public.payments;
begin
  if not public.is_admin() then raise exception 'Hanya admin yang dapat memverifikasi pembayaran.'; end if;
  select * into v_payment from public.payments where id = p_payment_id for update;
  if not found then raise exception 'Pembayaran tidak ditemukan.'; end if;
  if v_payment.status <> 'waiting_verification' then raise exception 'Pembayaran sudah diproses.'; end if;
  if not p_approved and coalesce(trim(p_rejection_reason),'') = '' then raise exception 'Alasan penolakan wajib diisi.'; end if;
  update public.payments set
    status = case when p_approved then 'paid' else 'rejected' end,
    rejection_reason = case when p_approved then null else p_rejection_reason end,
    verified_by = auth.uid(), verified_at = now()
  where id = p_payment_id returning * into v_payment;
  update public.bookings set
    payment_status = case when p_approved then 'paid' else 'rejected' end,
    booking_status = case when p_approved then 'confirmed' else 'pending_payment' end,
    admin_notes = p_admin_notes
  where id = v_payment.booking_id;
  return v_payment;
end; $$;

create or replace function public.get_admin_dashboard_stats()
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_result jsonb;
begin
  if not public.is_admin() then raise exception 'Akses admin diperlukan.'; end if;
  select jsonb_build_object(
    'today_bookings',(select count(*) from public.bookings where booking_date=(now() at time zone 'Asia/Jakarta')::date),
    'waiting_confirmation',(select count(*) from public.bookings where booking_status='waiting_confirmation'),
    'month_revenue',(select coalesce(sum(total_price),0) from public.bookings where payment_status='paid' and date_trunc('month',booking_date)=date_trunc('month',(now() at time zone 'Asia/Jakarta')::date)),
    'customers',(select count(*) from public.profiles where role='customer'),
    'active_fields',(select count(*) from public.fields where is_active),
    'monthly',coalesce((select jsonb_agg(row_to_json(m) order by m.month_date) from (
      select to_char(gs,'Mon') as "month", gs as month_date,
        (select count(*) from public.bookings where date_trunc('month',booking_date)=gs) bookings,
        (select coalesce(sum(total_price),0) from public.bookings where payment_status='paid' and date_trunc('month',booking_date)=gs) revenue
      from generate_series(date_trunc('month',current_date)-interval '5 months',date_trunc('month',current_date),interval '1 month') gs
    ) m),'[]'::jsonb),
    'latest_bookings',coalesce((select jsonb_agg(row_to_json(l)) from (
      select b.id,b.booking_code,b.booking_status,b.total_price,f.name field_name,p.full_name customer_name
      from public.bookings b join public.fields f on f.id=b.field_id join public.profiles p on p.id=b.user_id order by b.created_at desc limit 5
    ) l),'[]'::jsonb),
    'today_schedule',coalesce((select jsonb_agg(row_to_json(s)) from (
      select b.id,b.start_time,f.name field_name,p.full_name customer_name from public.bookings b
      join public.fields f on f.id=b.field_id join public.profiles p on p.id=b.user_id
      where b.booking_date=(now() at time zone 'Asia/Jakarta')::date and b.booking_status in ('confirmed','completed') order by b.start_time
    ) s),'[]'::jsonb)
  ) into v_result;
  return v_result;
end; $$;

create or replace function public.get_revenue_report(p_start_date date, p_end_date date)
returns table(field_id uuid,field_name text,booking_count bigint,revenue numeric)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Akses admin diperlukan.'; end if;
  return query select f.id,f.name,count(b.id),coalesce(sum(b.total_price),0)
  from public.fields f left join public.bookings b on b.field_id=f.id and b.payment_status='paid' and b.booking_date between p_start_date and p_end_date
  group by f.id,f.name order by coalesce(sum(b.total_price),0) desc;
end; $$;

grant execute on function public.create_booking(uuid,date,time,integer,text,text) to authenticated;
revoke all on function public.verify_payment(uuid,boolean,text,text) from public;
grant execute on function public.verify_payment(uuid,boolean,text,text) to authenticated;
revoke all on function public.get_admin_dashboard_stats() from public;
grant execute on function public.get_admin_dashboard_stats() to authenticated;
revoke all on function public.get_revenue_report(date,date) from public;
grant execute on function public.get_revenue_report(date,date) to authenticated;

alter table public.profiles enable row level security;
alter table public.fields enable row level security;
alter table public.field_images enable row level security;
alter table public.facilities enable row level security;
alter table public.field_facilities enable row level security;
alter table public.operating_hours enable row level security;
alter table public.blocked_schedules enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.booking_status_logs enable row level security;
alter table public.app_settings enable row level security;

create policy "profiles_select_own_or_admin" on public.profiles for select using (id=auth.uid() or public.is_admin());
create policy "profiles_update_own_or_admin" on public.profiles for update using (id=auth.uid() or public.is_admin()) with check ((id=auth.uid() and role=public.current_user_role()) or public.is_admin());
create policy "fields_public_read" on public.fields for select using (is_active or public.is_admin());
create policy "fields_admin_insert" on public.fields for insert with check (public.is_admin());
create policy "fields_admin_update" on public.fields for update using (public.is_admin()) with check (public.is_admin());
create policy "fields_admin_delete" on public.fields for delete using (public.is_admin());
create policy "field_images_public_read" on public.field_images for select using (exists(select 1 from public.fields f where f.id=field_id and (f.is_active or public.is_admin())));
create policy "field_images_admin_write" on public.field_images for all using (public.is_admin()) with check (public.is_admin());
create policy "facilities_public_read" on public.facilities for select using (true);
create policy "facilities_admin_write" on public.facilities for all using (public.is_admin()) with check (public.is_admin());
create policy "field_facilities_public_read" on public.field_facilities for select using (true);
create policy "field_facilities_admin_write" on public.field_facilities for all using (public.is_admin()) with check (public.is_admin());
create policy "operating_hours_public_read" on public.operating_hours for select using (true);
create policy "operating_hours_admin_write" on public.operating_hours for all using (public.is_admin()) with check (public.is_admin());
create policy "blocked_schedules_public_read" on public.blocked_schedules for select using (true);
create policy "blocked_schedules_admin_write" on public.blocked_schedules for all using (public.is_admin()) with check (public.is_admin());
create policy "bookings_select_own_or_admin" on public.bookings for select using (user_id=auth.uid() or public.is_admin());
create policy "bookings_insert_own" on public.bookings for insert with check (user_id=auth.uid() or public.is_admin());
create policy "bookings_update_own_or_admin" on public.bookings for update using ((user_id=auth.uid() and booking_status in ('pending_payment','waiting_confirmation','confirmed')) or public.is_admin()) with check (user_id=auth.uid() or public.is_admin());
create policy "payments_select_own_or_admin" on public.payments for select using (user_id=auth.uid() or public.is_admin());
create policy "payments_insert_own" on public.payments for insert with check (
  user_id=auth.uid() and status='waiting_verification' and exists(
    select 1 from public.bookings b where b.id=booking_id and b.user_id=auth.uid()
      and amount=b.total_price and b.booking_status='pending_payment'
  )
);
create policy "payments_admin_update" on public.payments for update using (public.is_admin()) with check (public.is_admin());
create policy "status_logs_select_own_or_admin" on public.booking_status_logs for select using (public.is_admin() or exists(select 1 from public.bookings b where b.id=booking_id and b.user_id=auth.uid()));
create policy "settings_public_read" on public.app_settings for select using (true);
create policy "settings_admin_write" on public.app_settings for all using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values
  ('payment-proofs','payment-proofs',false,5242880,array['image/jpeg','image/png','application/pdf']),
  ('field-images','field-images',true,10485760,array['image/jpeg','image/png','image/webp']),
  ('avatars','avatars',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

create policy "payment_proofs_insert_own_folder" on storage.objects for insert to authenticated
with check (bucket_id='payment-proofs' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "payment_proofs_select_own_or_admin" on storage.objects for select to authenticated
using (bucket_id='payment-proofs' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_admin()));
create policy "payment_proofs_delete_own_or_admin" on storage.objects for delete to authenticated
using (bucket_id='payment-proofs' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_admin()));
create policy "field_images_public_select" on storage.objects for select using (bucket_id='field-images');
create policy "field_images_admin_insert" on storage.objects for insert to authenticated with check (bucket_id='field-images' and public.is_admin());
create policy "field_images_admin_update" on storage.objects for update to authenticated using (bucket_id='field-images' and public.is_admin());
create policy "field_images_admin_delete" on storage.objects for delete to authenticated using (bucket_id='field-images' and public.is_admin());
create policy "avatars_public_select" on storage.objects for select using (bucket_id='avatars');
create policy "avatars_insert_own_folder" on storage.objects for insert to authenticated with check (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "avatars_update_own_folder" on storage.objects for update to authenticated using (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);

insert into public.app_settings(key,value) values
  ('bank_name','Bank BCA'),('bank_account',''),('bank_holder',''),('qris_image_url',''),('payment_expiry_minutes','30'),('cancellation_hours','6')
on conflict (key) do nothing;
