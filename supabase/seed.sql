-- Seed master data. Safe to rerun.
insert into public.facilities (id,name,icon) values
  ('10000000-0000-0000-0000-000000000001','Ruang ganti','shirt'),
  ('10000000-0000-0000-0000-000000000002','Toilet','bath'),
  ('10000000-0000-0000-0000-000000000003','Parkir','car'),
  ('10000000-0000-0000-0000-000000000004','Kantin','utensils'),
  ('10000000-0000-0000-0000-000000000005','Wi-Fi','wifi'),
  ('10000000-0000-0000-0000-000000000006','Musala','building'),
  ('10000000-0000-0000-0000-000000000007','Penyewaan sepatu','footprints'),
  ('10000000-0000-0000-0000-000000000008','Penyewaan bola','circle-dot')
on conflict (name) do update set icon=excluded.icon;

insert into public.fields (id,name,slug,description,field_type,price_per_hour,location,address,capacity,rules,is_active) values
  ('20000000-0000-0000-0000-000000000001','Arena Garuda','arena-garuda','Lapangan indoor premium dengan rumput sintetis generasi baru dan pencahayaan merata.','Sintetis',150000,'Karawaci','Jl. Boulevard Karawaci No. 18, Tangerang',10,'Wajib menggunakan sepatu futsal. Dilarang merokok di area lapangan.',true),
  ('20000000-0000-0000-0000-000000000002','Victory Court','victory-court','Lapangan vinyl indoor yang nyaman untuk latihan rutin dan turnamen komunitas.','Vinyl',175000,'Gading Serpong','Jl. Scientia Square No. 8, Tangerang',12,'Datang 15 menit sebelum jadwal. Jaga kebersihan area.',true),
  ('20000000-0000-0000-0000-000000000003','Green Kick Arena','green-kick-arena','Venue outdoor dengan sirkulasi udara baik, tribun, dan area parkir luas.','Outdoor',125000,'Ciledug','Jl. Raden Fatah No. 45, Tangerang',10,'Dilarang membawa makanan ke dalam lapangan.',true)
on conflict (slug) do update set name=excluded.name,description=excluded.description,price_per_hour=excluded.price_per_hour;

insert into public.field_facilities(field_id,facility_id)
select f.id,x.facility_id from public.fields f cross join (values
  ('10000000-0000-0000-0000-000000000001'::uuid),('10000000-0000-0000-0000-000000000002'::uuid),
  ('10000000-0000-0000-0000-000000000003'::uuid),('10000000-0000-0000-0000-000000000004'::uuid),
  ('10000000-0000-0000-0000-000000000005'::uuid),('10000000-0000-0000-0000-000000000006'::uuid)
) x(facility_id) where f.id in ('20000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000003')
on conflict (field_id,facility_id) do nothing;

insert into public.operating_hours(field_id,day_of_week,open_time,close_time,slot_duration,is_closed)
select f.id,d.day,'08:00','23:00',60,false from public.fields f cross join generate_series(0,6) d(day)
where f.id in ('20000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000003')
on conflict (field_id,day_of_week) do update set open_time=excluded.open_time,close_time=excluded.close_time,is_closed=false;

-- Example bookings are added only when at least one customer account already exists.
do $$
declare v_user uuid;
begin
  select id into v_user from public.profiles where role='customer' order by created_at limit 1;
  if v_user is not null then
    insert into public.bookings(booking_code,user_id,field_id,booking_date,start_time,end_time,duration,price_per_hour,total_price,booking_status,payment_status,payment_method,payment_deadline)
    values
      ('SEED-CONFIRMED-01',v_user,'20000000-0000-0000-0000-000000000001',current_date+2,'19:00','20:00',1,150000,150000,'confirmed','paid','bank_transfer',now()+interval '30 minutes'),
      ('SEED-PENDING-01',v_user,'20000000-0000-0000-0000-000000000002',current_date+3,'20:00','22:00',2,175000,350000,'pending_payment','unpaid','qris',now()+interval '30 minutes')
    on conflict (booking_code) do nothing;
  end if;
end $$;
