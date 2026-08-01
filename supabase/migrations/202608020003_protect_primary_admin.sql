-- Keep the project's primary administrator privileged across auth refreshes,
-- profile updates, and accidental changes from the admin user interface.
create or replace function public.enforce_primary_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if lower(coalesce(new.email, '')) = 'andrep.office@gmail.com' then
    new.role := 'admin';
    new.is_active := true;
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_primary_admin_trigger on public.profiles;
create trigger enforce_primary_admin_trigger
before insert or update on public.profiles
for each row execute function public.enforce_primary_admin();

update public.profiles
set role = 'admin', is_active = true, updated_at = now()
where lower(email) = 'andrep.office@gmail.com';
