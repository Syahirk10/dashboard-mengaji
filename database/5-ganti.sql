-- ============================================================
--  LANGKAH 5: waktu rekod dan kelas ganti (reschedule)
--
--  Dalam Supabase: SQL Editor, tampal SEMUA isi fail ini,
--  kemudian tekan Run. Selamat dijalankan lebih daripada sekali.
--  Rekod, murid dan jadual yang sedia ada tidak diubah.
--
--  hadir_pada, catatan_pada : bila Hadir/Tidak hadir ditanda dan catatan ditulis
--  slot                     : kosong = kelas mingguan, '17:15' = kelas ganti pada waktu itu
--  ganti                    : kosong = belum dipilih, 'tidak' = tidak reschedule, 'ya' = reschedule
--  ganti_tarikh, ganti_slot : tarikh dan waktu kelas ganti
--
--  Peraturan akses jadual rekod kekal: hanya guru boleh melihatnya.
-- ============================================================

begin;

alter table public.rekod
  add column if not exists hadir_pada timestamptz,
  add column if not exists catatan_pada timestamptz,
  add column if not exists slot text not null default '',
  add column if not exists ganti text not null default '',
  add column if not exists ganti_tarikh date,
  add column if not exists ganti_slot text;

-- Seorang murid boleh ada kelas biasa dan kelas ganti pada hari yang sama
alter table public.rekod drop constraint if exists rekod_pkey;
alter table public.rekod add constraint rekod_pkey primary key (murid_id, tarikh, slot);

alter table public.rekod drop constraint if exists rekod_slot;
alter table public.rekod add constraint rekod_slot check (slot ~ '^(([01][0-9]|2[0-3]):(00|15|30|45))?$');

-- Hanya kelas yang tidak dihadiri boleh diganti, dan waktunya mesti lengkap
alter table public.rekod drop constraint if exists rekod_ganti;
alter table public.rekod add constraint rekod_ganti check (
  case ganti
    when '' then ganti_tarikh is null and ganti_slot is null
    when 'tidak' then hadir is false and ganti_tarikh is null and ganti_slot is null
    when 'ya' then hadir is false and ganti_tarikh is not null and ganti_slot is not null
      and ganti_slot ~ '^([01][0-9]|2[0-3]):(00|15|30|45)$'
    else false
  end
);

-- Dua kelas ganti tidak boleh menggunakan waktu yang sama
create unique index if not exists rekod_ganti_waktu on public.rekod (ganti_tarikh, ganti_slot) where ganti = 'ya';

commit;

-- Supaya laman terus mengenali ruangan baharu
notify pgrst, 'reload schema';

-- Hasil yang betul: 6
select count(*) as ruangan_baharu from information_schema.columns
where table_schema = 'public' and table_name = 'rekod'
  and column_name in ('hadir_pada', 'catatan_pada', 'slot', 'ganti', 'ganti_tarikh', 'ganti_slot');
