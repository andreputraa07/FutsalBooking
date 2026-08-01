-- Supabase installs pgcrypto functions in the extensions schema.
-- Include that schema in the existing RPC search path so deployments that
-- already ran the initial migration can resolve gen_random_bytes(integer).
alter function public.create_booking(uuid, date, time, integer, text, text)
  set search_path = public, extensions;
