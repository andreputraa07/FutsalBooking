-- Backfill profile if the account was registered before the profiles table existed.
insert into public.profiles (id, full_name, email, phone)
select
  id,
  coalesce(raw_user_meta_data->>'full_name', ''),
  email,
  coalesce(raw_user_meta_data->>'phone', '')
from auth.users
where email = 'andrep.office@gmail.com'
on conflict (id) do update
set email = excluded.email,
    full_name = coalesce(nullif(public.profiles.full_name, ''), excluded.full_name),
    phone = coalesce(nullif(public.profiles.phone, ''), excluded.phone);

-- Promote the registered account to admin.
update public.profiles
set role = 'admin', is_active = true, updated_at = now()
where email = 'andrep.office@gmail.com';

-- Verify the result:
select id, full_name, email, role, is_active from public.profiles where email = 'andrep.office@gmail.com';
