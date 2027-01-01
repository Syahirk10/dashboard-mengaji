-- ============================================================
--  LANGKAH 3: rekod muka surat Iqra dan Al-Quran setiap hari
--
--  Dalam Supabase: SQL Editor, tampal SEMUA isi fail ini,
--  kemudian tekan Run. Selamat dijalankan lebih daripada sekali.
--  Rekod, murid dan jadual yang sedia ada tidak diubah.
--
--  Peraturan akses jadual rekod kekal: hanya guru boleh melihatnya.
-- ============================================================

begin;

alter table public.rekod
  add column if not exists modul text not null default '',
  add column if not exists tahap smallint,
  add column if not exists muka smallint;

-- Iqra 1-6 atau juzuk 1-30, dan muka surat mesti diisi bersama-sama
alter table public.rekod drop constraint if exists rekod_bacaan;
alter table public.rekod add constraint rekod_bacaan check (
  case modul
    when '' then tahap is null and muka is null
    when 'iqra' then tahap is not null and muka is not null and tahap between 1 and 6 and muka between 1 and 999
    when 'quran' then tahap is not null and muka is not null and tahap between 1 and 30 and muka between 1 and 999
    else false
  end
);

commit;

-- Supaya laman terus mengenali ruangan baharu
notify pgrst, 'reload schema';

-- Hasil yang betul: 3
select count(*) as ruangan_baharu from information_schema.columns
where table_schema = 'public' and table_name = 'rekod' and column_name in ('modul', 'tahap', 'muka');
