{
const $ = id => document.getElementById(id);
const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];

/* ---------- Semak js/data.js ---------- */
// Kesilapan biasa semasa mengubah jadual dipaparkan dengan jelas, bukan halaman kosong
const MASALAH = [];
function semak() {
  if (DB.aktif && typeof NAMA_KELAS !== 'undefined') { if (DB.ralatMula) MASALAH.push(DB.ralatMula); return; }
  if (typeof MURID === 'undefined' || typeof JADUAL === 'undefined') {
    MASALAH.push("Fail js/data.js tidak dapat dibaca. Biasanya ada koma, tanda ' atau kurungan yang tertinggal.");
    return;
  }
  if (!MURID.length) MASALAH.push('Senarai MURID kosong. Perlu sekurang-kurangnya seorang murid.');
  MURID.forEach((m, i) => { if (MURID.findIndex(x => x.nama === m.nama) !== i) MASALAH.push(`Nama "${m.nama}" ditulis dua kali dalam MURID.`); });
  const had = { iqra: 6, quran: 30 };
  for (const m of MURID) {
    if (m.modul && !had[m.modul]) MASALAH.push(`Modul "${m.modul}" untuk ${m.nama} tidak dikenali. Guna iqra atau quran.`);
    else if (m.modul && !(Number.isInteger(m.tahap) && m.tahap >= 1 && m.tahap <= had[m.modul])) MASALAH.push(`Tahap untuk ${m.nama} mesti nombor 1 hingga ${had[m.modul]}.`);
  }
  for (const h in JADUAL) {
    if (!HARI.includes(h)) MASALAH.push(`Hari "${h}" tidak dikenali.`);
    const ada = [];
    for (const s of JADUAL[h]) {
      if (!MURID.some(m => m.nama === s.murid)) MASALAH.push(`${h}: murid "${s.murid}" tiada dalam senarai MURID.`);
      if (![s.mula, s.tamat].every(t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t))) MASALAH.push(`${h}, ${s.murid}: waktu mesti seperti 19:45.`);
      if (ada.includes(s.murid)) MASALAH.push(`${h}: ${s.murid} ada dua kelas. Setiap murid hanya boleh ada satu kelas sehari.`);
      ada.push(s.murid);
    }
  }
}
semak();
if (MASALAH.length) {
  document.querySelector('main').innerHTML = `<div id="view-lain"><h1>Semak fail jadual</h1><ul id="masalah"></ul><p>Betulkan ${DB.ralatMula ? 'js/config.js' : 'js/data.js'}, kemudian muat semula halaman ini.</p></div>`;
  for (const t of MASALAH) $('masalah').append(Object.assign(document.createElement('li'), { textContent: t }));
  throw new Error(MASALAH.join(' '));
}
const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
const MODUL = {
  // muka: muka surat terakhir yang diterima. 604 ialah mushaf Uthmani biasa.
  iqra:  { nama: 'Iqra',     bil: 6,  muka: 100, buku: 'Iqra',  label: t => 'Iqra ' + t,  penuh: t => 'Iqra ' + t },
  quran: { nama: 'Al-Quran', bil: 30, muka: 604, buku: 'Juzuk', label: t => 'Juzuk ' + t, penuh: t => 'Al-Quran juzuk ' + t }
};
const selamat = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/* ---------- Data ---------- */
// Tanpa Supabase, data datang daripada js/data.js dan rekod hilang apabila dimuat semula.
// Dengan Supabase, terima() dipanggil setiap kali data dimuat.
let senarai = [], SLOT = [], MULA = [];
let guru = !DB.aktif;                   // boleh merekod dan melihat tahap
const urus = () => DB.aktif && guru;    // boleh menambah, mengubah dan memadam
function terima(d) {
  senarai = d.murid;
  // Setiap slot menjadi [mula, tamat, id murid, id kelas], disusun mengikut waktu
  SLOT = HARI.map((h, i) => d.jadual.filter(j => j.hari === i).map(j => [j.mula, j.tamat, j.murid, j.id]).sort((a, b) => a[0].localeCompare(b[0])));
  MULA = [...new Set(SLOT.flat().map(s => s[0]))].sort();
}
if (!DB.aktif) {
  const idNama = nama => 'm' + MURID.findIndex(m => m.nama === nama);
  terima({
    murid: MURID.map((m, i) => ({ ...m, id: 'm' + i, warna: m.warna || '#dfeafb' })),
    jadual: HARI.flatMap((h, i) => (JADUAL[h] || []).map((s, n) => ({ id: i + '-' + n, hari: i, mula: s.mula, tamat: s.tamat, murid: idNama(s.murid) })))
  });
}
const cari = id => senarai.find(m => m.id === id);
const kini = new Date();

/* ---------- Keadaan ---------- */
// Minggu bermula Isnin
const isnin = new Date(kini.getFullYear(), kini.getMonth(), kini.getDate() - (kini.getDay() + 6) % 7);
const minggu = [0, 1, 2, 3, 4, 5, 6].map(i => new Date(isnin.getFullYear(), isnin.getMonth(), isnin.getDate() + i));
const idxKini = (kini.getDay() + 6) % 7;
const slotHari = i => SLOT[minggu[i].getDay()];
let hari = idxKini;
let murid = '';
// Pastikan murid yang dipilih masih wujud
function pilihMurid() {
  if (!cari(murid)) murid = kelasHari(hari).length ? kelasHari(hari)[0][2] : senarai.length ? senarai[0].id : '';
  if (tapis && !cari(tapis)) tapis = '';
}
let tapis = '';
// rekod['tarikh|murid|slot'] = { murid, tarikh, slot, hadir, hadirPada, catatan, catatanPada, modul, tahap, muka, ganti, gantiTarikh, gantiSlot }
// hadir null bermaksud belum ditanda. slot kosong ialah kelas mingguan, selain itu waktu mula kelas ganti.
// ganti: '' belum dipilih, 'tidak', atau 'ya' bersama gantiTarikh dan gantiSlot.
let rekod = {};
let dibuang = {};                       // bacaan yang hilang apabila tanda Hadir dibuang, dipulangkan jika Hadir ditekan semula
const pilih = { iqra: 1, quran: 1 };
const isoTarikh = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const isoJam = d => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const tarikh = i => isoTarikh(minggu[i]);
const kunciRekod = r => `${r.tarikh}|${r.murid}|${r.slot}`;
const kunci = (h, id, slot = '') => kunciRekod({ tarikh: tarikh(h), murid: id, slot });
const TANPA_GANTI = { ganti: '', gantiTarikh: null, gantiSlot: null };
const KOSONG = { modul: '', tahap: null, muka: null };
const ambil = (h, id, slot = '') => rekod[kunci(h, id, slot)] || { murid: id, tarikh: tarikh(h), slot, hadir: null, hadirPada: null, catatan: '', catatanPada: null, ...KOSONG, ...TANPA_GANTI };
const hariTarikh = t => { const [y, b, h] = t.split('-').map(Number); return new Date(y, b - 1, h).getDay(); };

/* ---------- Kelas ganti ---------- */
const MINIT = 15;
const tambahMinit = (t, n) => { const [j, m] = t.split(':').map(Number), x = j * 60 + m + n; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
// Waktu yang boleh dipilih: setiap 15 minit dari 6.00 pagi hingga tengah malam
const WAKTU = Array.from({ length: 18 * 60 / MINIT }, (_, i) => tambahMinit('06:00', i * MINIT));
const diganti = () => Object.values(rekod).filter(r => r.ganti === 'ya');
// Rekod kelas ganti bagi kelas yang tidak dihadiri, jika sudah ditanda
const rekodGanti = r => { const g = r.ganti === 'ya' && rekod[kunciRekod({ murid: r.murid, tarikh: r.gantiTarikh, slot: r.gantiSlot })]; return g && (g.hadir !== null || g.catatan || g.modul) ? g : null; };
// Semua kelas pada satu tarikh: [mula, tamat, id murid, id kelas, slot]
const kelasTarikh = t => [...SLOT[hariTarikh(t)].map(s => [...s, '']),
  ...diganti().filter(r => r.gantiTarikh === t && cari(r.murid)).map(r => [r.gantiSlot, tambahMinit(r.gantiSlot, MINIT), r.murid, '', r.gantiSlot])].sort((a, b) => a[0].localeCompare(b[0]));
const kelasHari = i => kelasTarikh(tarikh(i));
// Sebab satu waktu tidak boleh dipilih untuk mengganti kelas r. Kosong jika boleh.
function halangan(r, t, mula) {
  const n = new Date(), tamat = tambahMinit(mula, MINIT);
  const ada = kelasTarikh(t).filter(x => x[0] < tamat && x[1] > mula && !(r.ganti === 'ya' && x[2] === r.murid && t === r.gantiTarikh && x[4] === r.gantiSlot));
  if (ada.length) return ada.every(x => x[2] === r.murid && t === r.tarikh && x[4] === r.slot) ? 'Waktu kelas asal' : 'Ada kelas lain waktu ini';
  return t < isoTarikh(n) || t === isoTarikh(n) && mula <= isoJam(n) ? 'Waktu sudah lepas' : '';
}
// Waktu mula kelas sesuatu rekod, untuk menyusun dua kelas pada hari yang sama
const turutan = r => r.tarikh + ' ' + (r.slot || (SLOT[hariTarikh(r.tarikh)].find(s => s[2] === r.murid) || [''])[0]);
// Rekod seorang murid, terbaru dahulu
const sejarah = id => Object.values(rekod).filter(r => r.murid === id && (r.hadir !== null || r.catatan || r.modul)).sort((a, b) => turutan(b).localeCompare(turutan(a)));
// Bacaan terkini yang ada muka surat. Jika belum ada, guna tahap lama.
const posisi = m => sejarah(m.id).find(r => r.modul) || { modul: m.modul, tahap: m.tahap, muka: null };

/* ---------- Format ---------- */
const nombor = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}.${String(m).padStart(2, '0')}`; };
const julat = s => `${nombor(s[0])} – ${nombor(s[1])}`;
const bacaan = r => r.modul ? MODUL[r.modul].penuh(r.tahap) + (r.muka ? `, muka surat ${r.muka}` : '') : 'Bacaan belum direkod';
const tarikhPendek = t => { const [, b, h] = t.split('-').map(Number); return `${HARI[hariTarikh(t)]}, ${h} ${BULAN[b - 1]}`; };
const bahagian = t => t < '12:00' ? 'pagi' : t < '14:00' ? 'tengah hari' : t < '19:00' ? 'petang' : 'malam';
const julatPenuh = mula => `${julat([mula, tambahMinit(mula, MINIT)])} ${bahagian(mula)}`;
const waktuGanti = r => `${tarikhPendek(r.gantiTarikh)}, ${julatPenuh(r.gantiSlot)}`;
// Bila sesuatu direkod. Tarikh ditunjukkan hanya jika berbeza daripada tarikh kelas.
const bila = (pada, t) => { const d = new Date(pada), j = isoJam(d); return `${isoTarikh(d) === t ? '' : `${d.getDate()} ${BULAN[d.getMonth()]}, `}${nombor(j)} ${bahagian(j)}`; };
const tanda = r => (r.hadir ? 'Hadir' : r.hadir === false ? 'Tidak hadir' : 'Belum ditanda') + (r.hadir !== null && r.hadirPada ? `, direkod ${bila(r.hadirPada, r.tarikh)}` : '');
const isiCatatan = r => r.catatan ? `<p class="catatan">${selamat(r.catatan)}${r.catatanPada ? `\n<small>Ditulis ${bila(r.catatanPada, r.tarikh)}</small>` : ''}</p>` : '';
const status = s => {
  if (hari !== idxKini) return '';
  const t = isoJam(new Date());
  if (t >= s[0] && t < s[1]) return 'Sekarang';
  return (kelasHari(hari).find(x => x[0] > t) || [])[0] === s[0] ? 'Seterusnya' : '';
};

/* ---------- Dashboard ---------- */
const malam = s => s.every(x => bahagian(x[0]) === 'malam');
function lukisHari() {
  const d = minggu[hari], s = kelasHari(hari), belum = s.map(x => ambil(hari, x[2], x[4])).filter(r => !r.modul && r.hadir !== false).length;
  $('tajuk').textContent = `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]}`;
  $('ringkas').textContent = s.length
    ? `${s.length} kelas${malam(s) ? ' malam' : ''}, bermula ${nombor(s[0][0])}${malam(s) ? '' : ' ' + bahagian(s[0][0])}. ${!guru ? '' : belum ? belum + ' muka surat belum direkod.' : 'Semua sudah direkod.'}`
    : 'Cuti. Tiada kelas pada hari ini.';
  $('minggu').innerHTML = minggu.map((x, i) => {
    const n = kelasHari(i).length;
    return `<button id="hari-${i}" data-hari="${i}" aria-pressed="${i === hari}"${i === idxKini ? ' aria-current="date"' : ''}>
      <span>${HARI[x.getDay()]}</span><b>${x.getDate()}</b><i>${n ? n + ' kelas' : 'Cuti'}</i></button>`;
  }).join('');
}

// Dua pilihan selepas Tidak hadir. awalan membezakan id butang di dua tempat.
function pilihGanti(r, m, awalan = 'g') {
  const k = kunciRekod(r), id = awalan + '-' + k.replace(/[|:]/g, '-');
  const b = (nilai, teks) => `<button id="${id}-${nilai}" data-ganti="${nilai}" data-kunci="${k}" aria-pressed="${r.ganti === nilai}" aria-label="${selamat(m.nama)}: ${teks}">${teks}</button>`;
  return `<div class="ganti"><p>${r.ganti === 'ya' ? `Kelas ganti: <b>${waktuGanti(r)}</b>` : r.ganti ? 'Kelas ini tidak diganti.' : 'Ganti kelas ini?'}</p>
    <div class="pilihan">${b('ya', r.ganti === 'ya' ? 'Ubah waktu' : 'Reschedule')}${b('tidak', 'Tidak reschedule')}</div></div>`;
}
// Kelas ganti akan datang, dan kelas minggu lepas yang belum diputuskan
function lukisGanti() {
  const n = new Date(), hariIni = isoTarikh(n), had = isoTarikh(new Date(n.getFullYear(), n.getMonth(), n.getDate() - 14));
  const a = Object.values(rekod).filter(r => cari(r.murid) && r.hadir === false && (r.ganti === 'ya' ? r.gantiTarikh >= hariIni && !rekodGanti(r) : !r.ganti && r.tarikh >= had && r.tarikh < tarikh(0)))
    .sort((x, y) => ((x.gantiTarikh || '') + x.gantiSlot).localeCompare((y.gantiTarikh || '') + y.gantiSlot));
  $('bahagian-ganti').hidden = !guru || !a.length;
  $('ganti').innerHTML = a.map(r => { const m = cari(r.murid); return `<li style="--w:${m.warna}"><div><b>${selamat(m.nama)}</b><span>Tidak hadir ${tarikhPendek(r.tarikh)}</span></div>${pilihGanti(r, m, 'a')}</li>`; }).join('');
}

function lukisSlot() {
  const s = kelasHari(hari), hadir = s.filter(x => ambil(hari, x[2], x[4]).hadir).length;
  $('tajuk-kelas').textContent = hari === idxKini ? `Kelas ${malam(s) ? 'malam' : 'hari'} ini` : `Kelas ${malam(s) ? 'malam' : 'hari'} ` + HARI[minggu[hari].getDay()];
  $('kira-hadir').textContent = guru && s.length ? `${hadir} daripada ${s.length} hadir` : '';
  $('slot').innerHTML = s.map(x => {
    const m = cari(x[2]), r = ambil(hari, m.id, x[4]), st = status(x), id = m.id + (x[4] && '-' + x[4].replace(':', '')), slot = `data-slot="${x[4]}"`;
    const b = (nilai, teks, on) => `<button id="r-${id}-${nilai}" class="${nilai}" data-rekod="${m.id}" ${slot} data-nilai="${nilai}" aria-pressed="${on}" aria-label="${selamat(m.nama)}: ${teks}">${teks}</button>`;
    return `<li><button id="m-${id}" class="orang" data-murid="${m.id}" aria-pressed="${m.id === murid}" style="--w:${m.warna}">
        <time>${julat(x)}${x[4] ? `<small>Kelas ganti, ${bahagian(x[0])}</small>` : ''}</time><b>${selamat(m.nama)}</b>${st ? `<em>${st}</em>` : ''}</button>
      ${!guru ? '' : `<div class="pilihan">${b('hadir', 'Hadir', r.hadir === true)}${b('tidak', 'Tidak hadir', r.hadir === false)}
        <button id="c-${id}" class="${r.catatan ? 'ada' : ''}" data-catatan="${m.id}" ${slot} aria-label="${selamat(m.nama)}: ${r.catatan ? 'ubah' : 'tambah'} catatan">Catatan</button></div>
      ${r.hadir !== null && r.hadirPada ? `<p class="waktu">${tanda(r)}</p>` : ''}${isiCatatan(r)}
      ${r.hadir === false ? pilihGanti(r, m) : `<button id="s-${id}" class="set${r.modul ? ' ada' : ''}" data-set="${m.id}" ${slot} aria-label="${selamat(m.nama)}: ${r.modul ? 'ubah bacaan, ' + bacaan(r) : 'set bacaan'}">${r.modul ? bacaan(r) : 'Set bacaan'}</button>`}`}</li>`;
  }).join('') || '<li class="kosong">Hari cuti. Pilih hari lain di atas untuk melihat kelasnya.</li>';
}

function lukisMurid() {
  const m = cari(murid);
  $('murid').hidden = !m;
  if (!m) return;
  const waktu = minggu.flatMap((d, i) => slotHari(i).filter(s => s[2] === murid).map(s => `<li><span>${HARI[d.getDay()]}</span><b>${julat(s)}</b></li>`));
  const lepas = guru ? sejarah(m.id).slice(0, 6) : [];
  $('murid').style.setProperty('--w', m.warna);
  $('murid').innerHTML = `<h2>${selamat(m.nama)}</h2><p>${waktu.length} kelas seminggu</p><ul>${waktu.join('')}</ul>${!guru ? '' : `
    <h3>Bacaan terkini</h3><p>${bacaan(posisi(m))}</p>${posisi(m).modul === 'iqra' ? `<a class="utama buka-iqra" href="#modul-${posisi(m).tahap}">Buka latihan Iqra ${posisi(m).tahap}</a>` : ''}
    ${lepas.length ? `<h3>Rekod kelas</h3><ul class="lepas">${lepas.map(r => `<li><span>${tarikhPendek(r.tarikh)}${r.slot ? `, kelas ganti ${nombor(r.slot)} ${bahagian(r.slot)}` : ''}</span>${r.modul ? `<b>${bacaan(r)}</b>` : ''}<p class="waktu">${tanda(r)}</p>${r.ganti ? `<p class="waktu">${r.ganti === 'ya' ? 'Diganti: ' + waktuGanti(r) : 'Tidak diganti'}</p>` : ''}${isiCatatan(r)}</li>`).join('')}</ul>` : ''}`}`;
}

function lukisModul() {
  const kira = (k, t) => senarai.filter(m => posisi(m).modul === k && posisi(m).tahap === t);
  const belum = senarai.filter(m => !posisi(m).modul);
  $('belum').textContent = belum.length ? `Belum ada bacaan: ${belum.map(m => m.nama).join(', ')}. Tekan Set bacaan pada kelas mereka di atas.` : '';
  const butang = (k, t, isi) => `<button id="${k}-${t}" data-modul="${k}" data-tahap="${t}" aria-pressed="${pilih[k] === t}"
    class="${kira(k, t).length ? 'ada' : ''}" aria-label="${MODUL[k].label(t)}, ${kira(k, t).length} murid">${isi}</button>`;
  const isi = {
    iqra: t => `<b>${t}</b><span>${kira('iqra', t).length || ''}</span>`,
    quran: t => t
  };
  for (const k in MODUL) {
    $('n-' + k).textContent = senarai.filter(m => posisi(m).modul === k).length + ' murid';
    $(k).innerHTML = Array.from({ length: MODUL[k].bil }, (_, i) => butang(k, i + 1, isi[k](i + 1))).join('');
    const a = kira(k, pilih[k]);
    $('siapa-' + k).textContent = `${MODUL[k].label(pilih[k])}: ${a.length ? a.map(m => m.nama + (posisi(m).muka ? ` (muka surat ${posisi(m).muka})` : '')).join(', ') : 'tiada murid'}`;
  }
}

function lukisCatatan() {
  const a = senarai.flatMap(m => sejarah(m.id).filter(r => r.catatan).map(r => [m, r])).sort((a, b) => turutan(b[1]).localeCompare(turutan(a[1]))).slice(0, 6);
  $('catatan').innerHTML = a.map(([m, r]) => `<li><b>${selamat(m.nama)}</b><span>${tarikhPendek(r.tarikh)}${r.hadir === false ? ', tidak hadir' : ''}</span>${isiCatatan(r)}</li>`).join('')
    || '<li class="kosong">Belum ada catatan. Tekan Catatan pada kelas murid untuk menulisnya.</li>';
}

/* ---------- Halaman Jadual ---------- */
function lukisJadual() {
  const semua = SLOT.flat();
  $('nota-jadual').textContent = NOTA_JADUAL;
  $('tapis').innerHTML = [{ id: '', nama: 'Semua', warna: '' }, ...senarai].map(m =>
    `<button id="t-${m.id || 'semua'}" data-tapis="${m.id}" aria-pressed="${tapis === m.id}">${selamat(m.nama)} <span>${m.id ? semua.filter(s => s[2] === m.id).length : semua.length}</span></button>`).join('');
  $('grid').style.setProperty('--n', MULA.length);
  $('grid').innerHTML = `<div class="masa" aria-hidden="true"><span></span>${MULA.map(t => `<span>${nombor(t)}</span>`).join('')}</div>` + minggu.map((d, i) =>
    `<div class="baris${i === idxKini ? ' kini' : ''}"><h2>${HARI[d.getDay()]}</h2>${slotHari(i).map(s => {
      const m = cari(s[2]);
      const bertindih = slotHari(i).filter(x => x[0] === s[0]).indexOf(s) + 1;
      return `<button id="j-${i}-${m.id}" data-kelas="${s[3]}" data-ke="${i}" data-siapa="${m.id}" class="${tapis && tapis !== m.id ? 'malap' : ''}" style="--w:${m.warna};--k:${MULA.indexOf(s[0]) + 2};--b:${bertindih}"><b>${selamat(m.nama)}</b><time>${julat(s)}</time></button>`;
    }).join('') || '<p>Cuti</p>'}</div>`).join('');
}

/* ---------- Halaman Murid (guru sahaja) ---------- */
function lukisSenarai() {
  $('senarai').innerHTML = senarai.map(m => {
    const n = SLOT.flat().filter(s => s[2] === m.id).length;
    return `<li style="--w:${m.warna}"><div><b>${selamat(m.nama)}</b><span>${bacaan(posisi(m))}. ${n} kelas seminggu</span></div>
      <button id="u-${m.id}" class="kedua" data-ubah="${m.id}" aria-label="Ubah ${selamat(m.nama)}">Ubah</button></li>`;
  }).join('') || '<li class="kosong">Belum ada murid. Tekan Tambah murid untuk bermula.</li>';
}

/* ---------- Halaman Report (guru sahaja) ---------- */
const report = { bulan: isoTarikh(kini).slice(0, 7), murid: '' };
const namaBulan = b => `${BULAN[+b.slice(5) - 1]} ${b.slice(0, 4)}`;
const peratus = n => n === null ? '–' : Math.round(n * 100) + '%';
function kiraReport() {
  const n = new Date();
  return senarai.filter(m => !report.murid || m.id === report.murid)
    .map(m => ({ m, ...REPORT.kira({ murid: m.id, bulan: report.bulan, rekod, slot: SLOT, hariIni: isoTarikh(n), jam: isoJam(n) }) }));
}
const kemajuan = x => !x.bacaAkhir ? 'Belum direkod' : bacaan(x.bacaMula) === bacaan(x.bacaAkhir) ? bacaan(x.bacaAkhir) : `${bacaan(x.bacaMula)} hingga ${bacaan(x.bacaAkhir)}`;
const waktuKelas = ({ r, kelas }) => r.slot ? julatPenuh(r.slot) : kelas ? `${julat(kelas)} ${bahagian(kelas[0])}` : '';
const asalGanti = r => r.slot ? diganti().find(x => x.murid === r.murid && x.gantiTarikh === r.tarikh && x.gantiSlot === r.slot) : null;
const statusKelas = r => r.hadir ? 'Hadir' : r.hadir === false ? 'Tidak hadir' : 'Belum ditanda';
function statusGanti(r) {
  if (r.hadir !== false) return '';
  if (r.ganti !== 'ya') return r.ganti ? 'Tidak reschedule' : 'Reschedule belum diputuskan';
  const g = rekodGanti(r);
  return `Reschedule ke ${waktuGanti(r)} (${g ? statusKelas(g).toLowerCase() : 'belum ditanda'})`;
}
// Gabung bahagian yang bukan sifar: "2 sudah diganti, 1 menunggu"
const senaraiKira = a => a.filter(x => x[0]).map(x => x.join(' ')).join(', ');
const kadReport = j => [
  ['Hadir', j.hadir, `daripada ${j.hadir + j.tidak} kelas ditanda`],
  ['Tidak hadir', j.tidak, senaraiKira([[j.reschedule, 'reschedule'], [j.tidakGanti, 'tidak reschedule'], [j.belumPutus, 'belum diputuskan']])],
  ['Reschedule', j.reschedule, senaraiKira([[j.gantiHadir, 'sudah diganti'], [j.menunggu, 'menunggu'], [j.terlepas, 'ganti tidak hadir']])],
  ['Kehadiran', peratus(j.peratus), j.gantiHadir ? `termasuk ${j.gantiHadir} kelas ganti` : '']
];
function lukisReport() {
  if (!guru) { $('report-isi').innerHTML = ''; return; }
  if (!cari(report.murid)) report.murid = '';
  const pil = (v, t, on) => `<option value="${v}"${on ? ' selected' : ''}>${selamat(t)}</option>`, bulan = REPORT.bulan(rekod, isoTarikh(new Date()).slice(0, 7));
  if (!bulan.includes(report.bulan)) report.bulan = bulan[0];
  $('p-bulan').innerHTML = bulan.map(b => pil(b, namaBulan(b), b === report.bulan)).join('');
  $('p-murid').innerHTML = pil('', 'Semua murid', !report.murid) + senarai.map(m => pil(m.id, m.nama, m.id === report.murid)).join('');
  const a = kiraReport(), j = REPORT.jumlah(a), satu = report.murid && a[0];
  $('p-excel').disabled = $('p-pdf').disabled = !a.length;
  const kad = (tajuk, nilai, nota) => `<div><dt>${tajuk}</dt><dd><b>${nilai}</b><span>${nota}</span></dd></div>`;
  $('report-isi').innerHTML = `<h2>${satu ? selamat(satu.m.nama) : 'Semua murid'}, ${namaBulan(report.bulan)}</h2>
    <dl class="angka">${kadReport(j).map(x => kad(...x)).join('')}</dl>
    ${j.belum ? `<p class="ingat">${j.belum} kelas yang sudah lepas belum ditanda. Kelas ini tidak masuk dalam peratus.</p>` : ''}
    ${!a.length ? '<p class="kosong">Belum ada murid.</p>' : satu ? `<h3>Kemajuan bacaan</h3><p>${kemajuan(satu)}</p><h3>Setiap kelas</h3>
    ${satu.baris.length ? `<ul class="kelas-report" style="--w:${satu.m.warna}">${satu.baris.map(x => { const r = x.r, asal = asalGanti(r), g = statusGanti(r); return `<li>
        <div><b>${tarikhPendek(r.tarikh)}</b><span>${waktuKelas(x)}</span>${r.slot ? `<span>Kelas ganti${asal ? ' untuk ' + tarikhPendek(asal.tarikh) : ''}</span>` : ''}</div>
        <strong class="${r.hadir ? 'ya' : r.hadir === false ? 'tak' : ''}">${statusKelas(r)}</strong>
        <div>${r.modul ? `<p>${bacaan(r)}</p>` : ''}${g ? `<p>${g}</p>` : ''}${r.catatan ? `<p class="catatan">${selamat(r.catatan)}</p>` : ''}</div></li>`; }).join('')}</ul>` : '<p class="kosong">Tiada rekod kelas pada bulan ini.</p>'}`
    : `<table><thead><tr><th scope="col">Murid</th><th scope="col">Hadir</th><th scope="col">Tidak hadir</th><th scope="col">Reschedule</th><th scope="col">Ganti hadir</th><th scope="col">Kehadiran</th></tr></thead>
      <tbody>${a.map(x => `<tr style="--w:${x.m.warna}"><th scope="row"><button id="p-m-${x.m.id}" data-report="${x.m.id}" aria-label="Lihat report ${selamat(x.m.nama)}">${selamat(x.m.nama)}</button><small>${x.baris.length ? `Bacaan: ${x.bacaAkhir ? kemajuan(x) : 'belum direkod'}` : 'Tiada rekod bulan ini'}${x.belum ? `. ${x.belum} belum ditanda` : ''}</small></th>
        ${[['Hadir', x.hadir], ['Tidak hadir', x.tidak], ['Reschedule', x.reschedule], ['Ganti hadir', x.gantiHadir], ['Kehadiran', peratus(x.peratus)]].map(([t, n]) => `<td data-t="${t}">${n}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <p class="kosong">Tekan nama murid untuk melihat setiap kelas, bacaan dan catatannya.</p>`}`;
}
const CARA_KIRA = [
  'Hadir dan Tidak hadir ialah kelas mingguan yang ditanda dalam bulan ini.',
  'Reschedule ialah kelas Tidak hadir yang diberi waktu ganti. Ganti hadir ialah kelas ganti yang dihadiri.',
  'Kelas yang diganti kekal dikira sebagai Tidak hadir, tetapi menaikkan peratus Kehadiran apabila kelas gantinya dihadiri.',
  'Kehadiran = (Hadir + Ganti hadir) / (Hadir + Tidak hadir).',
  'Kelas ganti dikira pada bulan kelas asal, walaupun diadakan pada bulan lain.',
  'Belum ditanda dikira daripada jadual mingguan semasa dan tidak masuk dalam peratus.'
];
const failReport = jenis => ['report-mengaji', report.bulan, report.murid && cari(report.murid).nama.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-')].filter(Boolean).join('-') + jenis;
const kelasReport = a => a.flatMap(x => x.baris.map(b => [x.m, b])).sort((p, q) => p[1].r.tarikh.localeCompare(q[1].r.tarikh));
async function muatPdf() {
  const a = kiraReport(), j = REPORT.jumlah(a), satu = report.murid && a[0], W = PDF.WARNA, tajuk = `Report kehadiran ${namaBulan(report.bulan)}`;
  // Kanvas tidak menunggu fon sendiri
  await Promise.all(['400 10px Figtree', '600 10px Figtree'].map(f => document.fonts.load(f).catch(() => {})));
  const p = PDF.kertas(`${NAMA_KELAS}. ${tajuk}`), L = (nama, lebar, tengah) => ({ nama, lebar, tengah });
  p.teks(tajuk, { saiz: 20, tebal: true, warna: W.hijau });
  p.teks(satu ? satu.m.nama : 'Semua murid', { saiz: 13, tebal: true });
  p.teks(`${NAMA_KELAS}. Dimuat turun ${tarikhPendek(isoTarikh(new Date()))} ${new Date().getFullYear()}`, { saiz: 9, warna: W.lembut });
  p.kad(kadReport(j));
  if (j.belum) p.teks(`${j.belum} kelas yang sudah lepas belum ditanda. Kelas ini tidak masuk dalam peratus.`, { atas: 4, warna: W.merah });
  if (satu) p.teks(`Bacaan: ${kemajuan(satu)}`, { atas: 4 });
  else {
    const angka = x => [x.hadir, x.tidak, x.reschedule, x.gantiHadir, peratus(x.peratus)];
    p.jadual([L('Murid', 90), L('Hadir', 44, 1), L('Tidak hadir', 62, 1), L('Reschedule', 64, 1), L('Ganti hadir', 62, 1), L('Kehadiran', 60, 1), L('Bacaan', 150)],
      [...a.map(x => [{ t: x.m.nama, tebal: true }, ...angka(x), kemajuan(x)]), ['Jumlah', ...angka(j), '']], { jumlah: true });
  }
  const baris = kelasReport(a);
  p.teks('Setiap kelas', { saiz: 13, tebal: true, atas: 14 });
  if (!baris.length) p.teks('Tiada rekod kelas pada bulan ini.', { warna: W.lembut });
  else p.jadual([L('Tarikh', 130), ...(satu ? [] : [L('Murid', 80)]), L('Status', 76), L('Bacaan, reschedule dan catatan', 250)], baris.map(([m, b]) => {
    const r = b.r, asal = asalGanti(r);
    return [[tarikhPendek(r.tarikh), waktuKelas(b), r.slot && 'Kelas ganti' + (asal ? ' untuk ' + tarikhPendek(asal.tarikh) : '')].filter(Boolean).join('\n'), ...(satu ? [] : [{ t: m.nama, tebal: true }]),
      { t: statusKelas(r), tebal: true, warna: r.hadir ? W.hijau : r.hadir === false ? W.merah : W.lembut }, [r.modul && bacaan(r), statusGanti(r), r.catatan].filter(Boolean).join('\n')];
  }));
  p.teks('Cara kira', { saiz: 9, tebal: true, warna: W.lembut, atas: 12 });
  for (const t of CARA_KIRA) p.teks(t, { saiz: 8.5, warna: W.lembut });
  EXCEL.muatTurun(p.siap(), failReport('.pdf'));
}
function muatExcel() {
  const a = kiraReport(), j = REPORT.jumlah(a), kep = s => s.map(n => ({ n, g: 'kepala' })), t = n => ({ n, g: 'teks' }), no = n => ({ n, g: 'nombor' });
  const nama = report.murid ? cari(report.murid).nama : 'Semua murid', mula = 6, akhir = mula + a.length - 1;
  const rumus = b => `IF(B${b}+C${b}=0,"–",(B${b}+E${b})/(B${b}+C${b}))`, kosong = n => n === null ? '–' : n;
  const kiraan = x => [x.hadir, x.tidak, x.reschedule, x.gantiHadir, x.menunggu, x.terlepas, x.tidakGanti, x.belumPutus, x.belum];
  const ringkasan = [
    [{ n: `Report kehadiran ${namaBulan(report.bulan)}`, g: 'tajuk' }], [NAMA_KELAS], [`Murid: ${nama}`], [{ n: `Dimuat turun ${tarikhPendek(isoTarikh(new Date()))} ${new Date().getFullYear()}`, g: 'kecil' }],
    kep(['Murid']).concat(['Hadir', 'Tidak hadir', 'Reschedule', 'Ganti hadir', 'Ganti menunggu', 'Ganti tidak hadir', 'Tidak reschedule', 'Belum diputuskan', 'Belum ditanda', 'Kehadiran'].map(n => ({ n, g: 'kepalaTengah' })), kep(['Bacaan awal bulan', 'Bacaan akhir bulan'])),
    ...a.map((x, i) => [t(x.m.nama), ...kiraan(x).map(no), { n: kosong(x.peratus), g: 'peratus', f: rumus(mula + i) }, t(x.bacaMula ? bacaan(x.bacaMula) : ''), t(x.bacaAkhir ? bacaan(x.bacaAkhir) : '')]),
    ...(a.length > 1 ? [[{ n: 'Jumlah', g: 'jumlahTeks' }, ...kiraan(j).map((n, i) => ({ n, g: 'jumlah', f: `SUM(${EXCEL.lajur(i + 1)}${mula}:${EXCEL.lajur(i + 1)}${akhir})` })), { n: kosong(j.peratus), g: 'jumlahPeratus', f: rumus(akhir + 1) }]] : []),
    [], [{ n: 'Cara kira', g: 'kecil' }], ...CARA_KIRA.map(n => [{ n, g: 'kecil' }])
  ];
  const baris = kelasReport(a);
  const kelas = [
    kep(['Tarikh', 'Hari', 'Waktu kelas', 'Murid', 'Jenis kelas', 'Status', 'Waktu direkod', 'Reschedule', 'Bacaan', 'Catatan']),
    ...baris.map(([m, b]) => { const r = b.r, asal = asalGanti(r); return [{ n: EXCEL.tarikh(r.tarikh), g: 'tarikh' }, t(HARI[hariTarikh(r.tarikh)]), t(waktuKelas(b)), t(m.nama),
      t(r.slot ? 'Kelas ganti' + (asal ? ' untuk ' + tarikhPendek(asal.tarikh) : '') : 'Kelas mingguan'), t(statusKelas(r)),
      r.hadir !== null && r.hadirPada ? { n: EXCEL.masa(new Date(r.hadirPada)), g: 'masa' } : t(''), t(statusGanti(r)), t(r.modul ? bacaan(r) : ''), t(r.catatan)]; })
  ];
  EXCEL.muatTurun(EXCEL.bina([
    { nama: 'Ringkasan', lebar: [22, 9, 9, 12, 9, 11, 11, 12, 12, 10, 11, 30, 30], baris: ringkasan },
    { nama: 'Setiap kelas', lebar: [12, 10, 21, 18, 26, 14, 21, 44, 32, 44], baris: kelas, beku: 1, tapis: `A1:J${kelas.length}` }
  ]), failReport('.xlsx'));
}
$('view-report').addEventListener('change', e => {
  if (e.target.id === 'p-bulan') report.bulan = e.target.value;
  if (e.target.id === 'p-murid') report.murid = e.target.value;
  lukis();
});

function lukis() {
  const fokus = document.activeElement && document.activeElement.id;
  pilihMurid();
  for (const e of document.querySelectorAll('[data-guru]')) e.hidden = !guru;
  for (const e of document.querySelectorAll('[data-urus]')) e.hidden = !urus();
  $('kelas-baru').hidden = !urus() || !senarai.length;
  $('ke-kalendar').hidden = !SLOT.flat().length;
  $('akaun').hidden = !DB.aktif;
  $('akaun').textContent = guru ? 'Log keluar' : 'Log masuk guru';
  $('mod').textContent = !DB.aktif ? 'Mock up. Rekod belum disimpan.' : guru ? '' : 'Paparan umum. Guru perlu log masuk untuk merekod.';
  $('kaki').textContent = !DB.aktif ? 'Mock up. Rekod kehadiran, bacaan dan catatan hilang apabila halaman dimuat semula.'
    : guru ? 'Setiap perubahan disimpan terus dalam pangkalan data.' : 'Rekod kehadiran, bacaan dan catatan hanya boleh dilihat oleh guru.';
  lukisSenarai(); lukisHari(); lukisSlot(); lukisGanti(); lukisMurid(); lukisModul(); lukisCatatan(); lukisJadual(); lukisReport();
  if (fokus && $(fokus)) $(fokus).focus({ preventScroll: true });
}
// Pada telefon, jalur minggu ditatal supaya hari yang dipilih kelihatan
function tatal() {
  const j = $('minggu'), a = $('hari-' + hari);
  j.scrollLeft = a.offsetLeft - j.offsetLeft - (j.clientWidth - a.offsetWidth) / 2;
}

/* ---------- Tindakan ---------- */
const SUDAH_REKOD = 'Kelas ganti ini sudah direkod. Buang dahulu tanda, bacaan dan catatan pada kelas ganti itu.';
function tetap(r) {
  rekod[kunciRekod(r)] = r;
  simpan(() => DB.simpanRekod(r));
}
document.querySelector('main').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.id === 'cuba') return;
  const d = b.dataset;
  if (b.id === 'kelas-baru') return borangKelas();
  if (b.id === 'ke-kalendar') return borangKalendar();
  if (b.id === 'murid-baru') return borangMurid();
  if (b.id === 'p-excel') return muatExcel();
  if (b.id === 'p-pdf') return muatPdf().catch(() => nota('PDF tidak dapat dibina. Cuba lagi, atau muat turun Excel.'));
  if (d.report) { report.murid = d.report; lukis(); return $('p-murid').focus(); }
  if (d.ubah) return borangMurid(d.ubah);
  if (d.set) { murid = d.set; lukis(); return borangBacaan(d.set, d.slot); }
  if (d.catatan) { murid = d.catatan; lukis(); return borangCatatan(d.catatan, d.slot); }
  if (d.ganti) {
    const r = rekod[d.kunci];
    murid = r.murid;
    if (rekodGanti(r)) nota(SUDAH_REKOD);
    else if (d.ganti === 'ya') { lukis(); return borangGanti(r); }
    else tetap({ ...r, ...TANPA_GANTI, ganti: r.ganti === 'tidak' ? '' : 'tidak' });
    return lukis();
  }
  if (d.hari) {
    hari = +d.hari;
    const s = kelasHari(hari);
    if (s.length && !s.some(x => x[2] === murid)) murid = s[0][2];
  } else if (d.murid) murid = d.murid;
  else if (d.modul) pilih[d.modul] = +d.tahap;
  else if ('tapis' in d) tapis = d.tapis;
  else if (d.ke && urus()) return borangKelas(d.kelas);
  else if (d.ke) { hari = +d.ke; murid = d.siapa; location.hash = 'dashboard'; }
  else if (d.rekod) {
    const r = { ...ambil(hari, d.rekod, d.slot) }, k = kunciRekod(r);
    murid = d.rekod;
    if (rekodGanti(r)) { nota(SUDAH_REKOD); return lukis(); }
    // Tekan pilihan yang sama sekali lagi untuk membuang tanda
    const baru = d.nilai === 'hadir', lama = r.hadir;
    r.hadir = lama === baru ? null : baru;
    r.hadirPada = r.hadir === null ? null : new Date().toISOString();
    if (r.hadir) Object.assign(r, dibuang[k]);
    else if (r.modul) { dibuang[k] = { modul: r.modul, tahap: r.tahap, muka: r.muka }; Object.assign(r, KOSONG); }
    // Waktu ganti dilepaskan apabila Tidak hadir dibuang
    if (r.hadir !== false) Object.assign(r, TANPA_GANTI);
    tetap(r);
  }
  lukis();
});

/* ---------- Pangkalan data ---------- */
let masaNota;
function nota(teks) {
  clearTimeout(masaNota);
  $('nota').textContent = teks;
  $('nota').hidden = !teks;
  masaNota = setTimeout(() => { $('nota').hidden = true; }, 7000);
}
async function segar() {
  const d = await DB.muat();
  guru = d.guru;
  terima(d);
  rekod = Object.fromEntries(d.rekod.map(r => [kunciRekod(r), r]));
}
async function muat() {
  await segar();
  lukis();
  tukar(false);
}
// Rekod terus kelihatan pada skrin, kemudian disimpan satu demi satu mengikut turutan.
// Jika gagal, data sebenar dimuat semula supaya skrin tidak menunjukkan rekod yang tidak disimpan.
let giliran = Promise.resolve();
function simpan(kerja) {
  if (!DB.aktif) return;
  giliran = giliran.then(kerja).catch(async e => {
    nota(e.message);
    try { await muat(); } catch { gagal(e.message); }
  });
}
function gagal(teks) {
  $('muat').hidden = false;
  $('muat').innerHTML = `<h1>Data tidak dapat dimuat</h1><p>${selamat(teks)}</p><button class="utama" id="cuba">Cuba lagi</button>`;
  $('cuba').addEventListener('click', mula);
  for (const v of ['dashboard', 'jadual', 'murid', 'report', 'game', 'lain']) $('view-' + v).hidden = true;
}
async function mula() {
  $('muat').hidden = false;
  $('muat').innerHTML = '<p role="status">Memuat jadual...</p>';
  try { await muat(); $('muat').hidden = true; tukar(); } catch (e) { gagal(e.message); }
}

/* ---------- Borang ---------- */
// Satu <dialog> digunakan untuk login, bacaan, catatan, kelas ganti, murid dan kelas
function borang({ tajuk, isi, butang, hantar, padam, amaran }) {
  const d = $('borang');
  d.innerHTML = `<form method="dialog"><h2 id="borang-tajuk">${selamat(tajuk)}</h2>${isi}
    <p id="ralat" role="alert"></p>
    <div class="tindakan"><button class="utama">${butang}</button><button type="button" class="kedua" id="batal">Batal</button>
    ${padam ? '<button type="button" class="padam" id="padam">Padam</button>' : ''}</div></form>`;
  const f = d.querySelector('form');
  const jalan = async kerja => {
    const semua = f.querySelectorAll('button');
    $('ralat').textContent = '';
    semua.forEach(b => { b.disabled = true; });
    try { await giliran; await kerja(); }
    catch (e) { $('ralat').textContent = e.message; semua.forEach(b => { b.disabled = false; }); return; }
    d.close();
    if (!DB.aktif) return lukis();
    try { await muat(); } catch (e) { gagal(e.message); }
  };
  f.addEventListener('submit', e => { e.preventDefault(); jalan(() => hantar(Object.fromEntries(new FormData(f)))); });
  $('batal').addEventListener('click', () => d.close());
  if (padam) $('padam').addEventListener('click', () => {
    if ($('padam').dataset.pasti) return jalan(padam);
    $('padam').dataset.pasti = '1';
    $('padam').textContent = 'Ya, padam';
    $('ralat').textContent = amaran;
  });
  d.showModal();
}
function borangMasuk() {
  borang({
    tajuk: 'Log masuk guru', butang: 'Log masuk',
    isi: `<label for="b-emel">Emel</label><input id="b-emel" name="emel" type="email" autocomplete="username" required>
      <label for="b-kata">Kata laluan</label><input id="b-kata" name="kata" type="password" autocomplete="current-password" required>`,
    hantar: v => DB.masuk(v.emel.trim(), v.kata)
  });
}
function borangCatatan(id, slot) {
  const m = cari(id), r = ambil(hari, id, slot);
  const tulis = async catatan => {
    const baru = { ...r, catatan, catatanPada: !catatan ? null : catatan === r.catatan ? r.catatanPada : new Date().toISOString() };
    if (DB.aktif) await DB.simpanRekod(baru);
    rekod[kunciRekod(r)] = baru;
  };
  borang({
    tajuk: `Catatan ${m.nama}`, butang: 'Simpan',
    isi: `<p>${tarikhPendek(r.tarikh)}</p><label for="b-catatan">Catatan</label><textarea id="b-catatan" name="catatan" rows="4" maxlength="500" required>${selamat(r.catatan)}</textarea>
      <p>Hanya guru boleh melihat catatan ini.</p>`,
    hantar: v => {
      if (!v.catatan.trim()) throw new Error('Tulis catatan dahulu.');
      return tulis(v.catatan.trim().replace(/\r\n/g, '\n'));
    },
    padam: r.catatan && (() => tulis('')),
    amaran: 'Catatan untuk kelas ini akan dipadam.'
  });
  $('b-catatan').focus();
}
function borangBacaan(id, slot) {
  const m = cari(id), r = ambil(hari, id, slot), lalu = sejarah(id).find(x => x.modul && turutan(x) < turutan(r));
  // Borang bermula dengan bacaan hari itu, atau sambung daripada bacaan sebelumnya
  const asal = r.modul ? r : lalu || posisi(m), modul = asal.modul || 'iqra';
  const pil = (v, t, on) => `<option value="${v}"${on ? ' selected' : ''}>${t}</option>`;
  const pilTahap = (k, t) => Array.from({ length: MODUL[k].bil }, (_, i) => pil(i + 1, MODUL[k].label(i + 1), i + 1 === t)).join('');
  borang({
    tajuk: `Bacaan ${m.nama}`, butang: 'Simpan',
    isi: `<p>${tarikhPendek(r.tarikh)}</p>${lalu ? `<p>Kelas lepas: ${bacaan(lalu)}</p>` : ''}
      <label for="b-modul">Modul</label><select id="b-modul" name="modul">${Object.keys(MODUL).map(k => pil(k, MODUL[k].nama, k === modul)).join('')}</select>
      <div class="dua"><div><label for="b-tahap" id="b-buku">${MODUL[modul].buku}</label><select id="b-tahap" name="tahap">${pilTahap(modul, asal.tahap)}</select></div>
      <div><label for="b-muka">Muka surat</label><input id="b-muka" name="muka" type="number" inputmode="numeric" min="1" max="${MODUL[modul].muka}" required value="${asal.muka || ''}"></div></div>`,
    hantar: async v => {
      const baru = { ...r, hadir: true, hadirPada: r.hadir ? r.hadirPada : new Date().toISOString(), modul: v.modul, tahap: +v.tahap, muka: +v.muka };
      if (DB.aktif) await DB.simpanRekod(baru);
      rekod[kunciRekod(r)] = baru;
      pilih[baru.modul] = baru.tahap;
    },
    padam: r.modul && (async () => {
      const baru = { ...r, modul: '', tahap: null, muka: null };
      if (DB.aktif) await DB.simpanRekod(baru);
      rekod[kunciRekod(r)] = baru;
    }),
    amaran: 'Muka surat untuk kelas ini akan dipadam. Kehadiran dan catatan kekal.'
  });
  $('b-modul').addEventListener('change', e => {
    const k = e.target.value, sama = k === asal.modul;
    $('b-buku').textContent = MODUL[k].buku;
    $('b-tahap').innerHTML = pilTahap(k, sama ? asal.tahap : 1);
    $('b-muka').max = MODUL[k].muka;
    $('b-muka').value = sama && asal.muka || '';
  });
  $('b-muka').focus();
  $('b-muka').select();
}
// Pilih tarikh dan satu slot 15 minit untuk mengganti kelas r yang tidak dihadiri
function borangGanti(r) {
  const m = cari(r.murid), hariIni = isoTarikh(new Date());
  let dipilih = r.gantiSlot || '';
  const asal = turutan(r).slice(11);
  borang({
    tajuk: `Kelas ganti ${m.nama}`, butang: 'Simpan',
    isi: `<p>Tidak hadir ${tarikhPendek(r.tarikh)}${asal ? `, ${nombor(asal)} ${bahagian(asal)}` : ''}</p>
      <label for="b-tarikh">Tarikh</label><input id="b-tarikh" name="tarikh" type="date" required min="${hariIni}" value="${r.gantiTarikh || (r.tarikh > hariIni ? r.tarikh : hariIni)}">
      <p id="b-hari-ganti" aria-live="polite"></p>
      <div id="b-waktu" role="radiogroup" aria-label="Waktu kelas ganti"></div>`,
    hantar: async v => {
      if (!v.mula) throw new Error('Pilih satu waktu dahulu.');
      // Semak semula dengan data terkini, kerana jadual mungkin berubah selepas borang dibuka
      if (DB.aktif) await segar();
      const kini = rekod[kunciRekod(r)];
      if (!kini || kini.hadir !== false) throw new Error('Kelas ini tidak lagi ditanda Tidak hadir. Tutup borang ini dan semak semula.');
      if (rekodGanti(kini)) throw new Error(SUDAH_REKOD);
      const sebab = halangan(kini, v.tarikh, v.mula);
      if (sebab) { waktu(); throw new Error(`${sebab}. Pilih waktu lain.`); }
      const baru = { ...kini, ganti: 'ya', gantiTarikh: v.tarikh, gantiSlot: v.mula };
      if (DB.aktif) await DB.simpanRekod(baru);
      rekod[kunciRekod(r)] = baru;
    },
    padam: r.ganti === 'ya' && (async () => {
      const baru = { ...r, ...TANPA_GANTI };
      if (DB.aktif) await DB.simpanRekod(baru);
      rekod[kunciRekod(r)] = baru;
    }),
    amaran: 'Waktu kelas ganti ini akan dibuang.'
  });
  function waktu() {
    const t = $('b-tarikh').value, kotak = $('b-waktu');
    if (!t) { kotak.innerHTML = ''; $('b-hari-ganti').textContent = 'Pilih tarikh dahulu.'; return; }
    const semua = WAKTU.map(w => [w, halangan(rekod[kunciRekod(r)] || r, t, w)]);
    if (semua.some(([w, s]) => w === dipilih && s)) dipilih = '';
    $('b-hari-ganti').textContent = `${tarikhPendek(t)}: ${semua.filter(x => !x[1]).length} waktu kosong`;
    kotak.innerHTML = ['pagi', 'tengah hari', 'petang', 'malam'].map(b => `<h3>${b[0].toUpperCase() + b.slice(1)}</h3><div>${semua.filter(x => bahagian(x[0]) === b).map(([w, s]) =>
      `<label><input type="radio" name="mula" value="${w}"${s ? ' disabled' : ''}${w === dipilih ? ' checked' : ''}><span>${julat([w, tambahMinit(w, MINIT)])}${s ? `<small>${s}</small>` : ''}</span></label>`).join('')}</div>`).join('');
    // Mula pada waktu yang dipilih, atau sekitar waktu kelas asal
    const sasar = kotak.querySelector(`[value="${dipilih || WAKTU.filter(w => w <= (asal || '19:00')).pop()}"]`);
    if (sasar) kotak.scrollTop = sasar.parentElement.offsetTop - kotak.offsetTop - 60;
  }
  $('b-waktu').addEventListener('change', e => { dipilih = e.target.value; $('ralat').textContent = ''; });
  $('b-tarikh').addEventListener('change', waktu);
  waktu();
}
const WARNA = ['#fcdde8', '#dfeafb', '#dff1e2', '#ffedc8', '#e9e0f9', '#d5f1ee', '#fbdccb', '#e8ebc4'];
function borangMurid(id) {
  const m = cari(id);
  const guna = m ? m.warna : WARNA.find(w => !senarai.some(x => x.warna === w)) || WARNA[0];
  borang({
    tajuk: m ? 'Ubah murid' : 'Tambah murid', butang: 'Simpan',
    isi: `<label for="b-nama">Nama</label><input id="b-nama" name="nama" maxlength="60" required autocomplete="off" value="${selamat(m ? m.nama : '')}">
      <label for="b-warna">Warna kotak</label><input id="b-warna" name="warna" type="color" value="${guna}">
      <p>Nama ini dipaparkan kepada umum dalam jadual.</p>`,
    hantar: v => {
      if (!v.nama.trim()) throw new Error('Tulis nama murid.');
      return DB.simpanMurid(id, { nama: v.nama.trim(), warna: v.warna });
    },
    padam: m && (() => DB.padamMurid(id)),
    amaran: m && `Semua kelas dan rekod ${m.nama} turut dipadam dan tidak boleh dikembalikan.`
  });
}
function borangKelas(id) {
  const h = SLOT.findIndex(s => s.some(x => x[3] === id)), s = h < 0 ? null : SLOT[h].find(x => x[3] === id);
  const pil = (v, t, on) => `<option value="${v}"${on ? ' selected' : ''}>${selamat(t)}</option>`;
  borang({
    tajuk: s ? 'Ubah kelas' : 'Tambah kelas', butang: 'Simpan',
    isi: `<label for="b-murid">Murid</label><select id="b-murid" name="murid">${senarai.map(m => pil(m.id, m.nama, m.id === (s ? s[2] : tapis))).join('')}</select>
      <label for="b-hari">Hari</label><select id="b-hari" name="hari">${[1, 2, 3, 4, 5, 6, 0].map(i => pil(i, HARI[i], i === h)).join('')}</select>
      <div class="dua"><div><label for="b-mula">Mula</label><input id="b-mula" name="mula" type="time" required value="${s ? s[0] : '19:45'}"></div>
      <div><label for="b-tamat">Tamat</label><input id="b-tamat" name="tamat" type="time" required value="${s ? s[1] : '20:00'}"></div></div>`,
    hantar: v => {
      if (v.tamat <= v.mula) throw new Error('Waktu tamat mesti selepas waktu mula.');
      return DB.simpanKelas(id, { murid: v.murid, hari: +v.hari, mula: v.mula, tamat: v.tamat });
    },
    padam: s && (() => DB.padamKelas(id)),
    amaran: s && `Kelas ${cari(s[2]).nama} pada hari ${HARI[h]} akan dipadam. Rekod bacaan lama tidak terjejas.`
  });
}
/* ---------- Kalendar telefon ---------- */
function caraKalendar() {
  const ua = navigator.userAgent;
  const iphone = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  // Chrome, Firefox, Edge dan pelayar dalam aplikasi pada iPhone selalunya tidak boleh membuka fail kalendar
  if (iphone && (!/Safari/.test(ua) || /CriOS|FxiOS|EdgiOS|OPiOS|GSA/.test(ua))) return ['Buka laman ini dalam Safari dahulu. Pelayar lain pada iPhone mungkin tidak dapat membuka fail kalendar.'];
  if (iphone) return ['Tekan butang Tambah di bawah.', 'Jika fail dimuat turun, tekan ikon muat turun di Safari dan buka fail itu.', 'Tekan Tambah Semua (Add All).'];
  if (/Android/.test(ua)) return ['Tekan butang Tambah di bawah, kemudian buka fail yang dimuat turun.', 'Pilih aplikasi Kalendar dan sahkan.', 'Google Calendar mungkin tidak ikut masa peringatan di atas. Buka satu kelas dalam kalendar untuk menyemaknya. Masa lalai boleh ditukar dalam tetapan Google Calendar.'];
  return ['Muat turun fail, kemudian buka dengan aplikasi kalendar anda.', 'Untuk Google Calendar: Settings, Import & export, kemudian pilih fail itu.'];
}
function borangKalendar() {
  const d = $('borang'), semua = SLOT.flatMap((s, hari) => s.map(x => ({ id: x[3], hari, mula: x[0], tamat: x[1], murid: x[2], nama: cari(x[2]).nama })));
  const ada = senarai.filter(m => semua.some(k => k.murid === m.id));
  const pil = (v, t, on) => `<option value="${v}"${on ? ' selected' : ''}>${selamat(t)}</option>`;
  d.innerHTML = `<form method="dialog"><h2 id="borang-tajuk">Tambah ke kalendar</h2>
    <p>Kelas berulang setiap minggu dalam kalendar anda.</p>
    <label for="k-murid">Kelas</label><select id="k-murid">${pil('', 'Semua murid', !tapis)}${ada.map(m => pil(m.id, m.nama, m.id === tapis)).join('')}</select>
    <label for="k-minit">Peringatan</label><select id="k-minit">${[5, 10, 15, 30].map(n => pil(n, n + ' minit sebelum kelas', n === 10)).join('')}</select>
    <ol>${caraKalendar().map(t => `<li>${t}</li>`).join('')}</ol>
    <p>Jika jadual berubah, tambah semula. Kelas yang sudah dipadam perlu dibuang sendiri daripada kalendar.</p>
    <div class="tindakan"><a class="utama" id="k-fail" download="jadual-mengaji.ics">Tambah ke kalendar</a><button class="kedua">Tutup</button></div></form>`;
  // Pautan data: digunakan kerana Safari pada iPhone tidak membuka pautan blob: untuk fail kalendar dengan baik
  const kemas = () => {
    const kelas = semua.filter(k => !$('k-murid').value || k.murid === $('k-murid').value);
    $('k-fail').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(KALENDAR.bina(kelas, +$('k-minit').value));
    $('k-fail').textContent = `Tambah ${kelas.length} kelas`;
  };
  d.querySelector('form').addEventListener('change', kemas);
  kemas();
  d.showModal();
}
$('akaun').addEventListener('click', async () => {
  if (!guru) return borangMasuk();
  await giliran;
  await DB.keluar();
  mula();
});

/* ---------- Navigasi ---------- */
const HALAMAN = {
  dashboard: ['Dashboard', 'M3 11 12 4l9 7v9h-6v-6H9v6H3z'],
  jadual: ['Jadual', 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5'],
  report: ['Report', 'M4 20h16M7 16v-5M12 16V5M17 16v-8', 'Kehadiran murid setiap bulan.'],
  game: ['Game', 'M7 8h10a5 5 0 0 1 5 5v1a4 4 0 0 1-7 2.5H9A4 4 0 0 1 2 14v-1a5 5 0 0 1 5-5zM7 11v4M5 13h4M16 12h.01M18 14h.01'],
  modul: ['Modul', 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14'],
  murid: ['Murid', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-5 3-7 7-7s7 2 7 7M16 4a4 4 0 0 1 0 7M18 14c3 1 4 3 4 7', 'Profil setiap murid, kehadiran dan sejarah bacaan.']
};
let halamanLama = '';
function tukar(atas = true) {
  // #game-belon membuka game belon di atas halaman Game. #modul-3-2 membuka Iqra 3, pelajaran 2.
  const [h, main, sub] = location.hash.slice(1).split('-'), p = HALAMAN[h] ? h : 'dashboard';
  $('nav').innerHTML = Object.entries(HALAMAN).map(([k, [n, ikon]]) =>
    `<a href="#${k}"${k === p ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ikon}"/></svg>${n}</a>`).join('');
  const lain = !!HALAMAN[p][2] && !(p === 'murid' && urus()) && !(p === 'report' && guru);
  $('view-dashboard').hidden = p !== 'dashboard';
  $('view-jadual').hidden = p !== 'jadual';
  $('view-murid').hidden = p !== 'murid' || lain;
  $('view-report').hidden = p !== 'report' || lain;
  $('view-game').hidden = p !== 'game';
  if (p === 'game') GAME.senarai();
  if (p === 'game' && main) GAME.buka(main); else GAME.tutup();
  $('view-modul').hidden = p !== 'modul';
  if (p === 'modul') { if (main) IQRA.buka(main, sub); else IQRA.senarai(); }
  $('view-lain').hidden = !lain;
  if (lain) $('view-lain').innerHTML = `<h1>${HALAMAN[p][0]}</h1><p>${p === 'report' ? 'Guru perlu log masuk untuk melihat report kehadiran.' : DB.aktif ? 'Guru perlu log masuk untuk menambah, mengubah atau memadam murid.' : 'Halaman ini belum dibina. Rancangannya: ' + HALAMAN[p][2]}</p><a class="utama" href="#dashboard">Kembali ke dashboard</a>`;
  // Keluar daripada game tidak menatal senarai ke atas
  if (!atas || p === 'game' && p === halamanLama) return;
  halamanLama = p;
  scrollTo(0, 0);
  if (p === 'dashboard') tatal();
}
addEventListener('hashchange', () => { if ($('muat').hidden) tukar(); });

$('jenama').textContent = NAMA_KELAS;
if (DB.aktif) mula();
else { lukis(); tukar(); }
}
