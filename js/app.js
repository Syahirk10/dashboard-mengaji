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
  if (!cari(murid)) murid = slotHari(hari).length ? slotHari(hari)[0][2] : senarai.length ? senarai[0].id : '';
  if (tapis && !cari(tapis)) tapis = '';
}
let tapis = '';
let rekod = {};                         // rekod['tarikh|murid'] = { murid, tarikh, hadir, catatan, modul, tahap, muka }. hadir null bermaksud belum ditanda.
let dibuang = {};                       // bacaan yang hilang apabila tanda Hadir dibuang, dipulangkan jika Hadir ditekan semula
const pilih = { iqra: 1, quran: 1 };
const tarikh = i => { const d = minggu[i]; return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const kunci = (h, id) => tarikh(h) + '|' + id;
const KOSONG = { modul: '', tahap: null, muka: null };
const ambil = (h, id) => rekod[kunci(h, id)] || { murid: id, tarikh: tarikh(h), hadir: null, catatan: '', ...KOSONG };
// Rekod seorang murid, terbaru dahulu
const sejarah = id => Object.values(rekod).filter(r => r.murid === id && (r.hadir !== null || r.catatan || r.modul)).sort((a, b) => b.tarikh.localeCompare(a.tarikh));
// Bacaan terkini yang ada muka surat. Jika belum ada, guna tahap lama.
const posisi = m => sejarah(m.id).find(r => r.modul) || { modul: m.modul, tahap: m.tahap, muka: null };

/* ---------- Format ---------- */
const nombor = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}.${String(m).padStart(2, '0')}`; };
const julat = s => `${nombor(s[0])} – ${nombor(s[1])}`;
const bacaan = r => r.modul ? MODUL[r.modul].penuh(r.tahap) + (r.muka ? `, muka surat ${r.muka}` : '') : 'Bacaan belum direkod';
const tarikhPendek = t => { const [y, b, h] = t.split('-').map(Number); return `${HARI[new Date(y, b - 1, h).getDay()]}, ${h} ${BULAN[b - 1]}`; };
const status = s => {
  if (hari !== idxKini) return '';
  const n = new Date(), t = String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
  if (t >= s[0] && t < s[1]) return 'Sekarang';
  return slotHari(hari).find(x => x[0] > t) === s ? 'Seterusnya' : '';
};

/* ---------- Dashboard ---------- */
function lukisHari() {
  const d = minggu[hari], s = slotHari(hari), belum = s.filter(x => !ambil(hari, x[2]).modul && ambil(hari, x[2]).hadir !== false).length;
  $('tajuk').textContent = `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]}`;
  $('ringkas').textContent = s.length
    ? `${s.length} kelas malam, bermula ${nombor(s[0][0])}. ${!guru ? '' : belum ? belum + ' muka surat belum direkod.' : 'Semua sudah direkod.'}`
    : 'Cuti. Tiada kelas pada hari ini.';
  $('minggu').innerHTML = minggu.map((x, i) => {
    const n = slotHari(i).length;
    return `<button id="hari-${i}" data-hari="${i}" aria-pressed="${i === hari}"${i === idxKini ? ' aria-current="date"' : ''}>
      <span>${HARI[x.getDay()]}</span><b>${x.getDate()}</b><i>${n ? n + ' kelas' : 'Cuti'}</i></button>`;
  }).join('');
}

function lukisSlot() {
  const s = slotHari(hari), hadir = s.filter(x => ambil(hari, x[2]).hadir).length;
  $('tajuk-kelas').textContent = hari === idxKini ? 'Kelas malam ini' : 'Kelas malam ' + HARI[minggu[hari].getDay()];
  $('kira-hadir').textContent = guru && s.length ? `${hadir} daripada ${s.length} hadir` : '';
  $('slot').innerHTML = s.map(x => {
    const m = cari(x[2]), r = ambil(hari, m.id), st = status(x);
    const b = (nilai, teks, on) => `<button id="r-${m.id}-${nilai}" class="${nilai}" data-rekod="${m.id}" data-nilai="${nilai}" aria-pressed="${on}" aria-label="${selamat(m.nama)}: ${teks}">${teks}</button>`;
    return `<li><button id="m-${m.id}" class="orang" data-murid="${m.id}" aria-pressed="${m.id === murid}" style="--w:${m.warna}">
        <time>${julat(x)}</time><b>${selamat(m.nama)}</b>${st ? `<em>${st}</em>` : ''}</button>
      ${!guru ? '' : `<div class="pilihan">${b('hadir', 'Hadir', r.hadir === true)}${b('tidak', 'Tidak hadir', r.hadir === false)}
        <button id="c-${m.id}" class="${r.catatan ? 'ada' : ''}" data-catatan="${m.id}" aria-label="${selamat(m.nama)}: ${r.catatan ? 'ubah' : 'tambah'} catatan">Catatan</button></div>
      ${r.catatan ? `<p class="catatan">${selamat(r.catatan)}</p>` : ''}
      ${r.hadir === false ? '' : `<button id="s-${m.id}" class="set${r.modul ? ' ada' : ''}" data-set="${m.id}" aria-label="${selamat(m.nama)}: ${r.modul ? 'ubah bacaan, ' + bacaan(r) : 'set bacaan'}">${r.modul ? bacaan(r) : 'Set bacaan'}</button>`}`}</li>`;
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
    <h3>Bacaan terkini</h3><p>${bacaan(posisi(m))}</p>
    ${lepas.length ? `<h3>Rekod kelas</h3><ul class="lepas">${lepas.map(r => `<li><span>${tarikhPendek(r.tarikh)}</span><b>${r.modul ? bacaan(r) : r.hadir ? 'Hadir' : r.hadir === false ? 'Tidak hadir' : 'Belum ditanda'}</b>${r.catatan ? `<p class="catatan">${selamat(r.catatan)}</p>` : ''}</li>`).join('')}</ul>` : ''}`}`;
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
  const a = senarai.flatMap(m => sejarah(m.id).filter(r => r.catatan).map(r => [m, r])).sort((a, b) => b[1].tarikh.localeCompare(a[1].tarikh)).slice(0, 6);
  $('catatan').innerHTML = a.map(([m, r]) => `<li><b>${selamat(m.nama)}</b><span>${tarikhPendek(r.tarikh)}${r.hadir === false ? ', tidak hadir' : ''}</span><p class="catatan">${selamat(r.catatan)}</p></li>`).join('')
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
  lukisSenarai(); lukisHari(); lukisSlot(); lukisMurid(); lukisModul(); lukisCatatan(); lukisJadual();
  if (fokus && $(fokus)) $(fokus).focus({ preventScroll: true });
}
// Pada telefon, jalur minggu ditatal supaya hari yang dipilih kelihatan
function tatal() {
  const j = $('minggu'), a = $('hari-' + hari);
  j.scrollLeft = a.offsetLeft - j.offsetLeft - (j.clientWidth - a.offsetWidth) / 2;
}

/* ---------- Tindakan ---------- */
document.querySelector('main').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.id === 'cuba') return;
  const d = b.dataset;
  if (b.id === 'kelas-baru') return borangKelas();
  if (b.id === 'ke-kalendar') return borangKalendar();
  if (b.id === 'murid-baru') return borangMurid();
  if (d.ubah) return borangMurid(d.ubah);
  if (d.set) { murid = d.set; lukis(); return borangBacaan(d.set); }
  if (d.catatan) { murid = d.catatan; lukis(); return borangCatatan(d.catatan); }
  if (d.hari) {
    hari = +d.hari;
    if (slotHari(hari).length && !slotHari(hari).some(s => s[2] === murid)) murid = slotHari(hari)[0][2];
  } else if (d.murid) murid = d.murid;
  else if (d.modul) pilih[d.modul] = +d.tahap;
  else if ('tapis' in d) tapis = d.tapis;
  else if (d.ke && urus()) return borangKelas(d.kelas);
  else if (d.ke) { hari = +d.ke; murid = d.siapa; location.hash = 'dashboard'; }
  else if (d.rekod) {
    const r = { ...ambil(hari, d.rekod) }, k = kunci(hari, d.rekod);
    // Tekan pilihan yang sama sekali lagi untuk membuang tanda
    const baru = d.nilai === 'hadir', lama = r.hadir;
    r.hadir = lama === baru ? null : baru;
    if (r.hadir) Object.assign(r, dibuang[k]);
    else if (r.modul) { dibuang[k] = { modul: r.modul, tahap: r.tahap, muka: r.muka }; Object.assign(r, KOSONG); }
    rekod[k] = r;
    murid = d.rekod;
    const h = tarikh(hari);
    simpan(() => DB.simpanRekod(d.rekod, h, r));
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
async function muat() {
  const d = await DB.muat();
  guru = d.guru;
  terima(d);
  rekod = Object.fromEntries(d.rekod.map(r => [r.tarikh + '|' + r.murid, r]));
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
  for (const v of ['dashboard', 'jadual', 'murid', 'game', 'lain']) $('view-' + v).hidden = true;
}
async function mula() {
  $('muat').hidden = false;
  $('muat').innerHTML = '<p role="status">Memuat jadual...</p>';
  try { await muat(); $('muat').hidden = true; tukar(); } catch (e) { gagal(e.message); }
}

/* ---------- Borang ---------- */
// Satu <dialog> digunakan untuk login, bacaan, catatan, murid dan kelas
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
function borangCatatan(id) {
  const m = cari(id), h = hari, r = ambil(h, id);
  const tulis = async catatan => {
    const baru = { ...r, catatan };
    if (DB.aktif) await DB.simpanRekod(id, r.tarikh, baru);
    rekod[kunci(h, id)] = baru;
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
function borangBacaan(id) {
  const m = cari(id), h = hari, r = ambil(h, id), lalu = sejarah(id).find(x => x.modul && x.tarikh < tarikh(h));
  // Borang bermula dengan bacaan hari itu, atau sambung daripada bacaan sebelumnya
  const asal = r.modul ? r : lalu || posisi(m), modul = asal.modul || 'iqra';
  const pil = (v, t, on) => `<option value="${v}"${on ? ' selected' : ''}>${t}</option>`;
  const pilTahap = (k, t) => Array.from({ length: MODUL[k].bil }, (_, i) => pil(i + 1, MODUL[k].label(i + 1), i + 1 === t)).join('');
  borang({
    tajuk: `Bacaan ${m.nama}`, butang: 'Simpan',
    isi: `<p>${tarikhPendek(tarikh(h))}</p>${lalu ? `<p>Kelas lepas: ${bacaan(lalu)}</p>` : ''}
      <label for="b-modul">Modul</label><select id="b-modul" name="modul">${Object.keys(MODUL).map(k => pil(k, MODUL[k].nama, k === modul)).join('')}</select>
      <div class="dua"><div><label for="b-tahap" id="b-buku">${MODUL[modul].buku}</label><select id="b-tahap" name="tahap">${pilTahap(modul, asal.tahap)}</select></div>
      <div><label for="b-muka">Muka surat</label><input id="b-muka" name="muka" type="number" inputmode="numeric" min="1" max="${MODUL[modul].muka}" required value="${asal.muka || ''}"></div></div>`,
    hantar: async v => {
      const baru = { ...r, hadir: true, modul: v.modul, tahap: +v.tahap, muka: +v.muka };
      if (DB.aktif) await DB.simpanRekod(id, r.tarikh, baru);
      rekod[kunci(h, id)] = baru;
      pilih[baru.modul] = baru.tahap;
    },
    padam: r.modul && (async () => {
      const baru = { ...r, modul: '', tahap: null, muka: null };
      if (DB.aktif) await DB.simpanRekod(id, r.tarikh, baru);
      rekod[kunci(h, id)] = baru;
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
  game: ['Game', 'M7 8h10a5 5 0 0 1 5 5v1a4 4 0 0 1-7 2.5H9A4 4 0 0 1 2 14v-1a5 5 0 0 1 5-5zM7 11v4M5 13h4M16 12h.01M18 14h.01'],
  modul: ['Modul', 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14', 'Bahan pengajaran Iqra 1 hingga 6 dan Al-Quran 30 juzuk.'],
  murid: ['Murid', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-5 3-7 7-7s7 2 7 7M16 4a4 4 0 0 1 0 7M18 14c3 1 4 3 4 7', 'Profil setiap murid, kehadiran dan sejarah bacaan.']
};
let halamanLama = '';
function tukar(atas = true) {
  // #game-belon membuka game belon di atas halaman Game
  const [h, main] = location.hash.slice(1).split('-'), p = HALAMAN[h] ? h : 'dashboard';
  $('nav').innerHTML = Object.entries(HALAMAN).map(([k, [n, ikon]]) =>
    `<a href="#${k}"${k === p ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ikon}"/></svg>${n}</a>`).join('');
  const lain = !!HALAMAN[p][2] && !(p === 'murid' && urus());
  $('view-dashboard').hidden = p !== 'dashboard';
  $('view-jadual').hidden = p !== 'jadual';
  $('view-murid').hidden = p !== 'murid' || lain;
  $('view-game').hidden = p !== 'game';
  if (p === 'game') GAME.senarai();
  if (p === 'game' && main) GAME.buka(main); else GAME.tutup();
  $('view-lain').hidden = !lain;
  if (lain) $('view-lain').innerHTML = `<h1>${HALAMAN[p][0]}</h1><p>${DB.aktif && p === 'murid' ? 'Guru perlu log masuk untuk menambah, mengubah atau memadam murid.' : 'Halaman ini belum dibina. Rancangannya: ' + HALAMAN[p][2]}</p><a class="utama" href="#dashboard">Kembali ke dashboard</a>`;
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
