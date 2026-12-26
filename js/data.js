// ============================================================
//  FAIL JADUAL. Ini satu-satunya fail yang perlu diubah
//  untuk menukar murid atau waktu kelas.
//
//  TAMBAH: salin satu baris, tampal di bawahnya, kemudian ubah.
//  PADAM : buang satu baris penuh.
//  UBAH  : tukar tulisan di antara tanda '...' sahaja.
//
//  Kekalkan tanda ' dan koma di hujung setiap baris.
//  Waktu ditulis dalam format 24 jam: 19:45 ialah 7.45 malam.
// ============================================================

const NAMA_KELAS = 'Kelas Ngaji Pwincess';
const NOTA_JADUAL = '15 minit setiap kelas. Sila bersedia 5 minit awal.';

// ---------- MURID ----------
// modul: 'iqra', 'quran', 'tajwid', atau '' jika belum ditetapkan
// tahap: jilid 1-6 (iqra), juzuk 1-30 (quran), nombor topik 1-5 (tajwid), atau 0 jika belum
// warna: '#...' iaitu kod warna kotak murid
const MURID = [
  { nama: 'Zh', modul: '', tahap: 0, warna: '#fcdde8' },
  { nama: 'My', modul: '', tahap: 0, warna: '#dfeafb' },
  { nama: 'Hn', modul: '', tahap: 0, warna: '#dff1e2' },
  { nama: 'Hf', modul: '', tahap: 0, warna: '#ffedc8' },
  { nama: 'Sy', modul: '', tahap: 0, warna: '#e9e0f9' },
];

// ---------- JADUAL ----------
// Nama murid mesti sama ejaannya dengan senarai MURID di atas.
// Hari tanpa kelas dibiarkan kosong, dan akan dipaparkan sebagai Cuti.
const JADUAL = {
  Isnin: [
    { mula: '19:45', tamat: '20:00', murid: 'Zh' },
    { mula: '20:30', tamat: '20:45', murid: 'My' },
  ],
  Selasa: [
    { mula: '19:45', tamat: '20:00', murid: 'Hn' },
    { mula: '20:00', tamat: '20:15', murid: 'Hf' },
    { mula: '20:15', tamat: '20:30', murid: 'Sy' },
    { mula: '20:30', tamat: '20:45', murid: 'My' },
    { mula: '20:50', tamat: '21:05', murid: 'Zh' },
  ],
  Rabu: [
    { mula: '19:45', tamat: '20:00', murid: 'Zh' },
    { mula: '20:30', tamat: '20:45', murid: 'My' },
  ],
  Khamis: [
    { mula: '20:15', tamat: '20:30', murid: 'Sy' },
  ],
  Jumaat: [
    { mula: '19:45', tamat: '20:00', murid: 'Hn' },
    { mula: '20:00', tamat: '20:15', murid: 'Hf' },
  ],
  Sabtu: [
    { mula: '19:45', tamat: '20:00', murid: 'Hn' },
    { mula: '20:00', tamat: '20:15', murid: 'Hf' },
    { mula: '20:15', tamat: '20:30', murid: 'Sy' },
  ],
  Ahad: [
  ],
};

// ---------- TOPIK TAJWID ----------
const TOPIK = [
  'Nun mati dan tanwin',
  'Mim mati',
  'Qalqalah',
  'Hukum mad',
  'Waqaf',
];
