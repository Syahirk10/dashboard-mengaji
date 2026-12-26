{
const $ = id => document.getElementById(id);
const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];

/* ---------- Semak js/data.js ---------- */
// Kesilapan biasa semasa mengubah jadual dipaparkan dengan jelas, bukan halaman kosong
const MASALAH = [];
function semak() {
  if (typeof MURID === 'undefined' || typeof JADUAL === 'undefined' || typeof TOPIK === 'undefined') {
    MASALAH.push("Fail js/data.js tidak dapat dibaca. Biasanya ada koma, tanda ' atau kurungan yang tertinggal.");
    return;
  }
  if (!MURID.length) MASALAH.push('Senarai MURID kosong. Perlu sekurang-kurangnya seorang murid.');
  MURID.forEach((m, i) => { if (MURID.findIndex(x => x.nama === m.nama) !== i) MASALAH.push(`Nama "${m.nama}" ditulis dua kali dalam MURID.`); });
  const had = { iqra: 6, quran: 30, tajwid: TOPIK.length };
  for (const m of MURID) {
    if (m.modul && !had[m.modul]) MASALAH.push(`Modul "${m.modul}" untuk ${m.nama} tidak dikenali. Guna iqra, quran atau tajwid.`);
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
  document.querySelector('main').innerHTML = '<div id="view-lain"><h1>Semak fail jadual</h1><ul id="masalah"></ul><p>Betulkan js/data.js, kemudian muat semula halaman ini.</p></div>';
  for (const t of MASALAH) $('masalah').append(Object.assign(document.createElement('li'), { textContent: t }));
  throw new Error(MASALAH.join(' '));
}
const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
const MODUL = {
  iqra:   { nama: 'Iqra',     bil: 6,  label: t => 'Jilid ' + t },
  quran:  { nama: 'Al-Quran', bil: 30, label: t => 'Juzuk ' + t },
  tajwid: { nama: 'Tajwid',   bil: TOPIK.length,  label: t => TOPIK[t - 1] }
};
const selamat = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
MURID.forEach((m, i) => { m.id = 'm' + i; m.warna = m.warna || '#dfeafb'; });
// Setiap slot menjadi [mula, tamat, id murid], disusun mengikut waktu
const SLOT = HARI.map(h => (JADUAL[h] || []).map(s => [s.mula, s.tamat, MURID.find(m => m.nama === s.murid).id]).sort((a, b) => a[0].localeCompare(b[0])));
const cari = id => MURID.find(m => m.id === id);
const kini = new Date();

/* ---------- Keadaan ---------- */
// Minggu bermula Isnin
const isnin = new Date(kini.getFullYear(), kini.getMonth(), kini.getDate() - (kini.getDay() + 6) % 7);
const minggu = [0, 1, 2, 3, 4, 5, 6].map(i => new Date(isnin.getFullYear(), isnin.getMonth(), isnin.getDate() + i));
const idxKini = (kini.getDay() + 6) % 7;
const slotHari = i => SLOT[minggu[i].getDay()];
let hari = idxKini;
let murid = slotHari(hari).length ? slotHari(hari)[0][2] : MURID[0].id;
let tapis = '';
let rekod = {};                         // rekod['hari|murid'] = { hadir, baca }
const pilih = { iqra: 1, quran: 1, tajwid: 1 };
const ambil = (h, id) => rekod[h + '|' + id] || { hadir: false, baca: '' };

/* ---------- Format ---------- */
const nombor = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}.${String(m).padStart(2, '0')}`; };
const julat = s => `${nombor(s[0])} – ${nombor(s[1])}`;
const tahap = m => m.modul ? `${MODUL[m.modul].nama}, ${MODUL[m.modul].label(m.tahap)}` : 'Tahap belum ditetapkan';
const status = s => {
  if (hari !== idxKini) return '';
  const n = new Date(), t = String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
  if (t >= s[0] && t < s[1]) return 'Sekarang';
  return slotHari(hari).find(x => x[0] > t) === s ? 'Seterusnya' : '';
};

/* ---------- Dashboard ---------- */
function lukisHari() {
  const d = minggu[hari], s = slotHari(hari), belum = s.filter(x => !ambil(hari, x[2]).baca).length;
  $('tajuk').textContent = `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]}`;
  $('ringkas').textContent = s.length
    ? `${s.length} kelas malam, bermula ${nombor(s[0][0])}. ${belum ? belum + ' bacaan belum direkod.' : 'Semua bacaan sudah direkod.'}`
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
  $('kira-hadir').textContent = s.length ? `${hadir} daripada ${s.length} hadir` : '';
  $('slot').innerHTML = s.map(x => {
    const m = cari(x[2]), r = ambil(hari, m.id), st = status(x);
    const b = (nilai, teks, on) => `<button id="r-${m.id}-${nilai}" class="${nilai}" data-rekod="${m.id}" data-nilai="${nilai}" aria-pressed="${on}" aria-label="${selamat(m.nama)}: ${teks}">${teks}</button>`;
    return `<li><button id="m-${m.id}" class="orang" data-murid="${m.id}" aria-pressed="${m.id === murid}" style="--w:${m.warna}">
        <time>${julat(x)}</time><b>${selamat(m.nama)}</b>${st ? `<em>${st}</em>` : ''}</button>
      <div class="pilihan">${b('hadir', 'Hadir', r.hadir)}${b('lancar', 'Lancar', r.baca === 'lancar')}${b('ulang', 'Ulang', r.baca === 'ulang')}</div></li>`;
  }).join('') || '<li class="kosong">Hari cuti. Pilih hari lain di atas untuk melihat kelasnya.</li>';
}

function lukisMurid() {
  const m = cari(murid);
  const waktu = minggu.flatMap((d, i) => slotHari(i).filter(s => s[2] === murid).map(s => `<li><span>${HARI[d.getDay()]}</span><b>${julat(s)}</b></li>`));
  const pil = (v, t, on) => `<option value="${v}"${on ? ' selected' : ''}>${t}</option>`;
  $('murid').style.setProperty('--w', m.warna);
  $('murid').innerHTML = `<h2>${selamat(m.nama)}</h2><p>${waktu.length} kelas seminggu</p><ul>${waktu.join('')}</ul>
    <label for="f-modul">Modul</label>
    <select id="f-modul">${pil('', 'Belum ditetapkan', !m.modul)}${Object.entries(MODUL).map(([k, x]) => pil(k, x.nama, m.modul === k)).join('')}</select>
    ${m.modul ? `<label for="f-tahap">Tahap</label><select id="f-tahap">${Array.from({ length: MODUL[m.modul].bil }, (_, i) => pil(i + 1, MODUL[m.modul].label(i + 1), m.tahap === i + 1)).join('')}</select>` : ''}`;
}

function lukisModul() {
  const kira = (k, t) => MURID.filter(m => m.modul === k && m.tahap === t);
  const belum = MURID.filter(m => !m.modul);
  $('belum').textContent = belum.length ? `Belum ditetapkan tahap: ${belum.map(m => m.nama).join(', ')}. Pilih murid di atas untuk menetapkannya.` : '';
  const butang = (k, t, isi) => `<button id="${k}-${t}" data-modul="${k}" data-tahap="${t}" aria-pressed="${pilih[k] === t}"
    class="${kira(k, t).length ? 'ada' : ''}" aria-label="${MODUL[k].label(t)}, ${kira(k, t).length} murid">${isi}</button>`;
  const isi = {
    iqra: t => `<b>${t}</b><span>${kira('iqra', t).length || ''}</span>`,
    quran: t => t,
    tajwid: t => `<span>${TOPIK[t - 1]}</span><b>${kira('tajwid', t).length || ''}</b>`
  };
  for (const k in MODUL) {
    $('n-' + k).textContent = MURID.filter(m => m.modul === k).length + ' murid';
    $(k).innerHTML = Array.from({ length: MODUL[k].bil }, (_, i) => butang(k, i + 1, isi[k](i + 1))).join('');
    const a = kira(k, pilih[k]);
    $('siapa-' + k).textContent = `${MODUL[k].label(pilih[k])}: ${a.length ? a.map(m => m.nama).join(', ') : 'tiada murid'}`;
  }
}

function lukisUlang() {
  // Rekod bacaan terkini setiap murid dalam minggu ini
  const a = MURID.map(m => {
    const h = [6, 5, 4, 3, 2, 1, 0].find(i => ambil(i, m.id).baca);
    return h !== undefined && ambil(h, m.id).baca === 'ulang' ? [m, h] : null;
  }).filter(Boolean);
  $('ulang').innerHTML = a.map(([m, h]) => `<li><b>${selamat(m.nama)}</b><span>${selamat(tahap(m))}</span><p>Ditanda Ulang pada ${HARI[minggu[h].getDay()]}</p></li>`).join('')
    || '<li class="kosong">Belum ada. Murid yang ditanda Ulang akan muncul di sini.</li>';
}

/* ---------- Halaman Jadual ---------- */
const MULA = [...new Set(SLOT.flat().map(s => s[0]))].sort();
function lukisJadual() {
  const semua = SLOT.flat();
  $('nota-jadual').textContent = NOTA_JADUAL;
  $('tapis').innerHTML = [{ id: '', nama: 'Semua', warna: '' }, ...MURID].map(m =>
    `<button id="t-${m.id || 'semua'}" data-tapis="${m.id}" aria-pressed="${tapis === m.id}">${selamat(m.nama)} <span>${m.id ? semua.filter(s => s[2] === m.id).length : semua.length}</span></button>`).join('');
  $('grid').style.setProperty('--n', MULA.length);
  $('grid').innerHTML = `<div class="masa" aria-hidden="true"><span></span>${MULA.map(t => `<span>${nombor(t)}</span>`).join('')}</div>` + minggu.map((d, i) =>
    `<div class="baris${i === idxKini ? ' kini' : ''}"><h2>${HARI[d.getDay()]}</h2>${slotHari(i).map(s => {
      const m = cari(s[2]);
      return `<button id="j-${i}-${m.id}" data-ke="${i}" data-siapa="${m.id}" class="${tapis && tapis !== m.id ? 'malap' : ''}" style="--w:${m.warna};--k:${MULA.indexOf(s[0]) + 2}"><b>${selamat(m.nama)}</b><time>${julat(s)}</time></button>`;
    }).join('') || '<p>Cuti</p>'}</div>`).join('');
}

function lukis() {
  const fokus = document.activeElement && document.activeElement.id;
  lukisHari(); lukisSlot(); lukisMurid(); lukisModul(); lukisUlang(); lukisJadual();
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
  if (!b) return;
  const d = b.dataset;
  if (d.hari) {
    hari = +d.hari;
    if (slotHari(hari).length && !slotHari(hari).some(s => s[2] === murid)) murid = slotHari(hari)[0][2];
  } else if (d.murid) murid = d.murid;
  else if (d.modul) pilih[d.modul] = +d.tahap;
  else if ('tapis' in d) tapis = d.tapis;
  else if (d.ke) { hari = +d.ke; murid = d.siapa; location.hash = 'dashboard'; }
  else if (d.rekod) {
    const r = { ...ambil(hari, d.rekod) };
    if (d.nilai === 'hadir') { r.hadir = !r.hadir; if (!r.hadir) r.baca = ''; }
    else { r.baca = r.baca === d.nilai ? '' : d.nilai; if (r.baca) r.hadir = true; }
    rekod[hari + '|' + d.rekod] = r;
    murid = d.rekod;
  }
  lukis();
});
$('murid').addEventListener('change', e => {
  const m = cari(murid);
  if (e.target.id === 'f-modul') { m.modul = e.target.value; m.tahap = m.modul ? 1 : 0; }
  else m.tahap = +e.target.value;
  if (m.modul) pilih[m.modul] = m.tahap;
  lukis();
});

/* ---------- Navigasi ---------- */
const HALAMAN = {
  dashboard: ['Dashboard', 'M3 11 12 4l9 7v9h-6v-6H9v6H3z'],
  jadual: ['Jadual', 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5'],
  modul: ['Modul', 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14', 'Bahan pengajaran Iqra 1 hingga 6, Al-Quran 30 juzuk dan topik Tajwid.'],
  murid: ['Murid', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-5 3-7 7-7s7 2 7 7M16 4a4 4 0 0 1 0 7M18 14c3 1 4 3 4 7', 'Profil setiap murid, kehadiran dan sejarah bacaan.']
};
function tukar() {
  const h = location.hash.slice(1), p = HALAMAN[h] ? h : 'dashboard';
  $('nav').innerHTML = Object.entries(HALAMAN).map(([k, [n, ikon]]) =>
    `<a href="#${k}"${k === p ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ikon}"/></svg>${n}</a>`).join('');
  const lain = !!HALAMAN[p][2];
  $('view-dashboard').hidden = p !== 'dashboard';
  $('view-jadual').hidden = p !== 'jadual';
  $('view-lain').hidden = !lain;
  if (lain) $('view-lain').innerHTML = `<h1>${HALAMAN[p][0]}</h1><p>Halaman ini belum dibina. Rancangannya: ${HALAMAN[p][2]}</p><a class="utama" href="#dashboard">Kembali ke dashboard</a>`;
  scrollTo(0, 0);
  if (p === 'dashboard') tatal();
}
addEventListener('hashchange', tukar);

$('jenama').textContent = NAMA_KELAS;
lukis();
tukar();
}
