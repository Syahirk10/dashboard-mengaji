# Kelas Ngaji Pwincess

Dashboard dan jadual untuk guru mengaji, dibina dengan HTML, CSS dan JavaScript. Data boleh disimpan dalam Supabase.

## Sambung ke pangkalan data Supabase

1. Dalam Supabase, buka **SQL Editor**, tampal semua isi `database/1-sediakan.sql`, kemudian tekan **Run**. Hasil yang betul ialah 5 murid dan 15 kelas.
2. Buka **Authentication**, **Users**, **Add user**, **Create new user**. Isi emel dan kata laluan guru.
3. Kembali ke **SQL Editor**, tampal `database/2-daftar-guru.sql`, tukar emel di dalamnya, kemudian tekan **Run**. Ulang untuk setiap guru.
4. Tampal `database/3-muka-surat.sql` dalam **SQL Editor**, kemudian tekan **Run**. Hasil yang betul ialah 3.
5. Tampal `database/4-catatan.sql` dengan cara yang sama. Hasil yang betul ialah 1.
6. Tampal `database/5-ganti.sql` dengan cara yang sama. Hasil yang betul ialah 6.
7. Isi Project URL dan publishable key dalam `js/config.js`.

Jangan sekali-kali letak secret key, kata laluan pangkalan data atau emel guru dalam repositori ini.

| | Nama dan jadual | Rekod kehadiran, bacaan dan catatan |
|---|---|---|
| Pelawat | Lihat | Tidak nampak |
| Guru berdaftar | Lihat, tambah, ubah, padam | Lihat, tambah, ubah, padam |

Selepas disambungkan, murid dan kelas diubah melalui butang dalam laman. `js/data.js` hanya digunakan untuk nama kelas dan nota jadual.

## Rekod bacaan setiap kelas

Di **Dashboard**, pilih hari, kemudian tekan **Set bacaan** pada kelas murid. Pilih Iqra 1 hingga 6 atau Al-Quran juzuk 1 hingga 30, isi muka surat, kemudian tekan **Simpan**. Murid turut ditanda Hadir. Borang seterusnya bermula daripada bacaan kelas yang lepas.

Tanda **Hadir** atau **Tidak hadir** pada setiap kelas. Tekan pilihan yang sama sekali lagi untuk membuang tanda. Tekan **Catatan** untuk menulis nota tentang murid bagi kelas itu.

Waktu **Hadir**, **Tidak hadir** dan **Catatan** direkod secara automatik, iaitu waktu butang ditekan atau catatan disimpan.

## Kelas ganti (reschedule)

Selepas **Tidak hadir** ditanda, pilih **Reschedule** atau **Tidak reschedule**. Untuk reschedule, pilih tarikh dan satu slot 15 minit antara 6.00 pagi hingga tengah malam. Waktu yang sudah ada kelas tidak boleh dipilih dan bertanda **Ada kelas lain waktu ini**.

Kelas ganti muncul di **Dashboard** pada harinya dan boleh ditanda seperti kelas biasa. Jadual mingguan tidak berubah. Kelas ganti hanya dilihat oleh guru.

## Report kehadiran

Tab **Report** dibuka selepas guru log masuk. Pilih bulan, kemudian **Semua murid** atau seorang murid. Tekan **Muat turun Excel** untuk fail `.xlsx` dengan dua helaian: **Ringkasan** dan **Setiap kelas**, atau **Muat turun PDF** untuk dicetak atau dihantar. Tulisan dalam PDF ialah gambar dan tidak boleh disalin.

| | Cara kira |
|---|---|
| Hadir, Tidak hadir | Kelas mingguan yang ditanda dalam bulan itu |
| Reschedule | Kelas Tidak hadir yang diberi waktu ganti |
| Ganti hadir | Kelas ganti yang dihadiri, dikira pada bulan kelas asal |
| Kehadiran | (Hadir + Ganti hadir) / (Hadir + Tidak hadir) |
| Belum ditanda | Kelas yang sudah lepas tanpa tanda, mengikut jadual semasa. Tidak masuk dalam peratus |

Kelas yang diganti kekal dikira sebagai Tidak hadir. Fail Excel dan PDF mengandungi nama, kehadiran dan catatan murid, jadi simpan dan kongsi dengan berhati-hati.

## Modul Iqra

Tab **Modul** ada latihan membaca Iqra 1 hingga 6, dibuka tanpa login. Pilih jilid, kemudian pelajaran. Ketuk satu kotak untuk menanda tempat yang sedang dibaca. Butang **Tulisan** membesarkan huruf.

Ini latihan asli yang mengikut kemahiran setiap jilid, bukan salinan buku Iqra. Nombor pelajaran tidak sama dengan muka surat buku. Semua latihan berada dalam `js/iqra.js` dan boleh diubah di situ.

Perkataan dan ayat diambil daripada teks Al-Quran Rasm Uthmani, [Tanzil Project](https://tanzil.net), lesen CC BY 3.0.

## Game mengaji

Tab **Game** ada 10 game untuk kanak-kanak bawah 12 tahun: 4 Iqra, 4 tajwid dan 2 adab. Satu game menjadi **Game minggu ini** dan bertukar sendiri setiap Isnin. Selepas 10 minggu, giliran berulang. Ustazah boleh membuka mana-mana game pada bila-bila masa, tanpa login. Markah tidak disimpan.

Huruf, hukum, contoh perkataan dan adab berada di bahagian **ISI PELAJARAN** dalam `js/game.js`. Giliran mingguan mengikut susunan `SENARAI` dalam fail yang sama.

## Tambah jadual ke kalendar telefon

Buka **Jadual**, kemudian tekan **Tambah ke kalendar**. Pilih murid dan masa peringatan. Kelas masuk ke kalendar dan berulang setiap minggu, mengikut waktu Malaysia.

- Ini peringatan kalendar, bukan alarm dalam aplikasi Jam.
- Google Calendar mungkin menggunakan masa peringatan lalainya sendiri.
- Kalendar tidak dikemas kini secara automatik. Jika jadual berubah, tambah semula, dan buang sendiri kelas yang sudah dipadam.

## Ubah kelas tanpa pangkalan data

Bahagian ini hanya terpakai selagi `js/config.js` masih kosong.

1. Buka fail `js/data.js`.
2. Tekan ikon pensel (**Edit this file**).
3. Buat perubahan:
   - **Ubah:** tukar tulisan di antara tanda `'...'`.
   - **Tambah:** salin satu baris, tampal di bawahnya, kemudian ubah.
   - **Padam:** buang satu baris penuh. Jika seorang murid dipadam, padam juga semua kelasnya dalam JADUAL.
4. Tekan **Commit changes**.

Laman dikemas kini sendiri, kadangkala selepas beberapa minit. Jika ada kesilapan ejaan atau waktu, laman akan memberitahu apa yang perlu dibetulkan.

## Buka laman kepada umum

1. Buka **Settings**, kemudian **Pages**.
2. Di bawah **Source**, pilih **Deploy from a branch**.
3. Pilih branch **main** dan folder **/(root)**, kemudian tekan **Save**.

Alamat laman akan dipaparkan di halaman Pages yang sama. Dengan akaun GitHub percuma, repositori perlu ditetapkan sebagai Public.

## Nama murid

Semua yang ada dalam repositori Public boleh dibaca oleh sesiapa, termasuk versi lama fail. Nama yang dipadam masih boleh dilihat dalam sejarah fail.
