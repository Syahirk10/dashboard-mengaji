-- ============================================================
--  LANGKAH 2: jadikan satu akaun sebagai guru
--
--  Sebelum ini: Authentication, Users, Add user, Create new user.
--  Kemudian tampal fail ini dalam SQL Editor, tukar emel di bawah
--  kepada emel akaun itu, dan tekan Run.
--  Ulang untuk setiap guru. Jangan simpan emel sebenar di GitHub.
-- ============================================================

do $$
declare
  emel text := 'EMEL-GURU@CONTOH.COM';   -- tukar di sini sahaja
  akaun uuid;
begin
  select id into akaun from auth.users where lower(email) = lower(btrim(emel));
  if akaun is null then
    raise exception 'Akaun % belum wujud. Semak ejaan, atau cipta dahulu di Authentication > Users.', emel;
  end if;
  insert into public.guru (user_id) values (akaun) on conflict do nothing;
end $$;

-- Senarai guru yang berdaftar
select u.email as guru from public.guru g join auth.users u on u.id = g.user_id;
