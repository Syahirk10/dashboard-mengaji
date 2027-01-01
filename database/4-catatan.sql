-- ============================================================
--  LANGKAH 4: tidak hadir dan catatan untuk setiap kelas
--
--  Dalam Supabase: SQL Editor, tampal SEMUA isi fail ini,
--  kemudian tekan Run. Selamat dijalankan lebih daripada sekali.
--  Rekod, murid dan jadual yang sedia ada tidak diubah.
--
--  hadir: true = Hadir, false = Tidak hadir, kosong = belum ditanda
--  Catatan hanya boleh dilihat oleh guru, sama seperti rekod lain.
-- ============================================================

begin;

alter table public.rekod
  alter column hadir drop not null,
  alter column hadir drop default,
  add column if not exists catatan text not null default '';

alter table public.rekod drop constraint if exists rekod_catatan;
alter table public.rekod add constraint rekod_catatan check (char_length(catatan) <= 500);

commit;

-- Supaya laman terus mengenali ruangan baharu
notify pgrst, 'reload schema';

-- Hasil yang betul: 1
select count(*) as ruangan_baharu from information_schema.columns
where table_schema = 'public' and table_name = 'rekod' and column_name = 'catatan';
