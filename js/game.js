// ============================================================
//  10 GAME MENGAJI untuk kanak-kanak bawah 12 tahun.
//  Tiada login dan tiada data murid digunakan di sini.
//
//  Isi pelajaran (huruf, hukum, perkataan, adab) berada di bahagian
//  ISI PELAJARAN supaya ustazah mudah menyemak dan mengubahnya.
//  Susunan SENARAI menentukan giliran game setiap minggu.
// ============================================================
const GAME = (() => {

/* ---------- ISI PELAJARAN ---------- */
// Berhenti di Nun kerana susunan Wau dan Ha berbeza antara buku
const HIJAIYAH = [['ا', 'Alif'], ['ب', 'Ba'], ['ت', 'Ta'], ['ث', 'Tsa'], ['ج', 'Jim'], ['ح', 'Ha'], ['خ', 'Kha'], ['د', 'Dal'], ['ذ', 'Dzal'],
  ['ر', 'Ra'], ['ز', 'Zai'], ['س', 'Sin'], ['ش', 'Syin'], ['ص', 'Shad'], ['ض', 'Dhad'], ['ط', 'Tha'], ['ظ', 'Zha'], ['ع', 'Ain'], ['غ', 'Ghain'],
  ['ف', 'Fa'], ['ق', 'Qaf'], ['ك', 'Kaf'], ['ل', 'Lam'], ['م', 'Mim'], ['ن', 'Nun']];
const NAMA = { ...Object.fromEntries(HIJAIYAH), 'و': 'Wau', 'ه': 'Ha', 'ي': 'Ya', 'ء': 'Hamzah' };

// Huruf yang bunyinya jelas dalam tulisan rumi
const BUNYI = { 'ب': 'b', 'ت': 't', 'ن': 'n', 'م': 'm', 'ل': 'l', 'ر': 'r', 'س': 's', 'ك': 'k', 'ف': 'f', 'ج': 'j', 'د': 'd', 'ي': 'y', 'و': 'w' };
const BARIS = [['\u064E', 'a'], ['\u0650', 'i'], ['\u064F', 'u']];

// Huruf, badan huruf tanpa titik, titik di atas, titik di bawah
const TITIK = [['ب', 'ٮ', 0, 1], ['ت', 'ٮ', 2, 0], ['ث', 'ٮ', 3, 0], ['ن', 'ں', 1, 0], ['ي', 'ى', 0, 2], ['خ', 'ح', 1, 0], ['ذ', 'د', 1, 0],
  ['ز', 'ر', 1, 0], ['ش', 'س', 3, 0], ['ض', 'ص', 1, 0], ['ظ', 'ط', 1, 0], ['غ', 'ع', 1, 0], ['ف', 'ڡ', 1, 0], ['ق', 'ٯ', 2, 0]];

const QALQALAH = ['ق', 'ط', 'ب', 'ج', 'د'];
const BUKAN_QALQALAH = ['س', 'م', 'ن', 'ل', 'ف', 'ك', 'ر', 'ت', 'ه', 'ع', 'ش', 'ص'];

const NUN_MATI = {
  Izhar:  { huruf: ['ء', 'ه', 'ع', 'ح', 'غ', 'خ'], cara: 'nun dibaca jelas' },
  Idgham: { huruf: ['ي', 'ر', 'م', 'ل', 'و', 'ن'], cara: 'nun dimasukkan ke dalam huruf selepasnya' },
  Iqlab:  { huruf: ['ب'], cara: 'nun bertukar menjadi bunyi mim' },
  Ikhfa:  { huruf: ['ت', 'ث', 'ج', 'د', 'ذ', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ف', 'ق', 'ك'], cara: 'nun disamarkan dengan dengung' }
};

// Perkataan, bacaan rumi, huruf selepas alif lam
const BULAN = [['الْقَمَرُ', 'al-qamaru', 'ق'], ['الْحَمْدُ', 'al-hamdu', 'ح'], ['الْكِتَابُ', 'al-kitabu', 'ك'], ['الْفَلَقِ', 'al-falaqi', 'ف'],
  ['الْعَصْرِ', 'al-asri', 'ع'], ['الْبَيْتِ', 'al-baiti', 'ب'], ['الْجَنَّةُ', 'al-jannatu', 'ج'], ['الْمُلْكُ', 'al-mulku', 'م'], ['الْيَوْمَ', 'al-yauma', 'ي'], ['الْغَيْبِ', 'al-ghaibi', 'غ']];
const MATAHARI = [['الشَّمْسُ', 'asy-syamsu', 'ش'], ['النَّاسِ', 'an-nasi', 'ن'], ['الرَّحِيمِ', 'ar-rahimi', 'ر'], ['السَّمَاءِ', 'as-sama-i', 'س'],
  ['الصِّرَاطَ', 'ash-shirata', 'ص'], ['الدِّينِ', 'ad-dini', 'د'], ['التِّينِ', 'at-tini', 'ت'], ['الطَّارِقِ', 'ath-thariqi', 'ط'], ['الزَّيْتُونِ', 'az-zaituni', 'ز'], ['الذِّكْرَ', 'adz-dzikra', 'ذ']];

// Nama mad, harakat minimum dan maksimum, contoh
const MAD = [
  ['Mad asli', 2, 2, ['قَالَ', 'فِيهَا', 'قَالُوا', 'نُوحِيهَا']],
  ['Mad wajib muttasil', 4, 5, ['أُولَٰٓئِكَ', 'الْمَلَآئِكَةُ', 'قَآئِمًا', 'طَآئِفَةٌ']],
  ['Mad lazim', 6, 6, ['الْحَآقَّةُ', 'الطَّآمَّةُ', 'الصَّآخَّةُ', 'دَآبَّةٍ']]
];

// Label roda, cabaran untuk murid, panduan untuk ustazah
const RODA = [
  ['Salam', 'Beri salam kepada ustazah dengan senyuman.', 'Assalamualaikum, dengan suara jelas dan sopan.'],
  ['Wuduk', 'Lakonkan cara mengambil wuduk.', 'Kita berwuduk sebelum menyentuh Al-Quran.'],
  ['Duduk', 'Tunjukkan duduk yang sopan semasa mengaji.', 'Duduk tegak dan tenang. Elok jika menghadap kiblat.'],
  ['Taawuz', "Baca ta'awuz.", "A'uzu billahi minasy-syaitanir-rajim."],
  ['Basmalah', 'Baca basmalah perlahan-lahan.', 'Bismillahir-rahmanir-rahim.'],
  ['Pegang', 'Tunjukkan cara memegang Al-Quran.', 'Pegang dengan kedua-dua tangan dan jangan letak di lantai.'],
  ['Dengar', 'Kawan sedang mengaji. Apa kita buat?', 'Diam dan dengar dengan baik. Jangan ketawakan kesilapan kawan.'],
  ['Simpan', 'Selesai mengaji. Di mana kita simpan Al-Quran?', 'Di tempat yang bersih dan tinggi.']
];

const ADAB_BAIK = [['💧', 'Ambil wuduk dahulu'], ['👕', 'Pakai pakaian bersih dan menutup aurat'], ['🪥', 'Gosok gigi supaya mulut bersih'], ['⏰', 'Datang awal ke kelas'], ['📖', 'Bawa Iqra atau Al-Quran dengan cermat']];
const ADAB_GANGGU = [['📱', 'Simpan telefon dahulu semasa mengaji'], ['🍟', 'Habiskan makan sebelum mengaji'], ['📺', 'Tutup televisyen supaya boleh beri tumpuan']];

/* ---------- Alat ---------- */
const $ = id => document.getElementById(id);
const rawak = n => Math.floor(Math.random() * n);
const satu = a => a[rawak(a.length)];
const acak = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rawak(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ar = t => `<span class="ar" lang="ar" dir="rtl">${t}</span>`;
const cip = (tag, kelas, html = '') => { const e = document.createElement(tag); e.className = kelas; e.innerHTML = html; if (tag === 'button') e.type = 'button'; return e; };
// Sasaran yang bergerak bertindak sebaik disentuh. Papan kekunci masih menghasilkan click.
const sentuh = (e, buat) => { e.addEventListener('pointerdown', buat); e.addEventListener('click', x => { if (!x.detail) buat(x); }); };

let audio, senyap = false;
function bunyi(...nada) {
  if (senyap) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    nada.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .1;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .22);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .24);
    });
  } catch { /* peranti tanpa audio */ }
}

/* ---------- Game ---------- */
// Setiap main(p, s) melukis ke dalam pentas p dan menggunakan s untuk soalan, markah dan masa

function belon(p, s) {
  s.jumlah(9);
  const huruf = acak(Object.keys(BUNYI)).slice(0, 3);
  let sasar, lorong = 0, sejak = 0, masa = 9;
  const ada = [];
  const pusingan = () => {
    const h = huruf[s.skor / 3], b = satu(BARIS);
    sasar = { h, b };
    s.soal(`Letupkan bunyi <b>${BUNYI[h] + b[1]}</b>`);
  };
  const keluar = () => {
    const kena = ++sejak > 2 || Math.random() < .4;
    if (kena) sejak = 0;
    let h = sasar.h, b = sasar.b;
    while (!kena && h === sasar.h && b === sasar.b) { h = Math.random() < .6 ? sasar.h : satu(Object.keys(BUNYI)); b = satu(BARIS); }
    const e = cip('button', 'belon', ar(h + b[0])), n = p.clientWidth < 520 ? 3 : 5;
    lorong = (lorong + 1 + rawak(n - 1)) % n;
    e.style.left = (lorong + .5) * 100 / n + '%';
    e.style.setProperty('--c', satu(['#ffc83d', '#ff9fb4', '#8fd8ff', '#a9e08a', '#cdb6ff']));
    e.setAttribute('aria-label', BUNYI[h] + b[1]);
    const o = { e, y: 0 };
    sentuh(e, () => {
      if (o.pecah || s.tamat) return;
      if (h === sasar.h && b === sasar.b) {
        o.pecah = true; e.classList.add('pecah'); s.lepas(() => e.remove(), 250);
        s.betul(`Betul, ${BUNYI[h] + b[1]}. Sebut kuat-kuat!`);
        if (!s.tamat && s.skor % 3 === 0) pusingan();
      } else { e.classList.remove('goyang'); void e.offsetWidth; e.classList.add('goyang'); s.salah(`Itu bunyi ${BUNYI[h] + b[1]}. Cari ${BUNYI[sasar.h] + sasar.b[1]}.`); }
    });
    p.append(e); ada.push(o);
  };
  pusingan();
  s.bingkai(dt => {
    masa += dt;
    if (masa > 1.25) { masa = 0; keluar(); }
    for (let i = ada.length; i--;) {
      const o = ada[i];
      o.y += dt * (p.clientHeight + 140) / 8;
      o.e.style.transform = `translate(-50%,${-o.y}px)`;
      if (o.pecah || o.y > p.clientHeight + 140) { if (!o.pecah) o.e.remove(); ada.splice(i, 1); }
    }
  });
}

function katak(p, s) {
  s.jumlah(10);
  s.soal('Ketuk katak yang membawa huruf <b>qalqalah</b>');
  const kolam = cip('div', 'kolam');
  const daun = Array.from({ length: 6 }, () => { const d = cip('div', 'daun'); kolam.append(d); return d; });
  p.append(kolam);
  let baki = [], silih = 0;
  const muncul = () => {
    const d = satu(daun.filter(x => !x.firstChild));
    if (!d) return;
    if (!baki.length) baki = acak(QALQALAH);
    const q = silih++ % 2 === 0 ? true : Math.random() < .2, h = q ? baki.pop() : satu(BUKAN_QALQALAH);
    const e = cip('button', 'katak', KATAK + ar(h + '\u0652'));
    e.setAttribute('aria-label', NAMA[h] + ' mati');
    let sudah = false;
    sentuh(e, () => {
      if (sudah || s.tamat) return;
      sudah = true;
      if (q) { e.classList.add('lompat'); s.betul(`${NAMA[h]} memantul!`); }
      else { e.classList.add('selam'); s.salah(`${NAMA[h]} bukan qalqalah.`); }
      s.lepas(() => e.remove(), 400);
    });
    d.append(e);
    s.lepas(() => { if (!sudah) { sudah = true; e.classList.add('selam'); s.lepas(() => e.remove(), 400); } }, 3400);
  };
  muncul();
  s.ulang(muncul, 1150);
}

function roda(p, s) {
  s.jumlah(5);
  const n = RODA.length, warna = ['#ffc83d', '#ff9fb4', '#8fd8ff', '#a9e08a', '#cdb6ff', '#ffb27a', '#8be0d4', '#ffe38f'];
  const titik = (sudut, j) => [100 + j * Math.sin(sudut), 100 - j * Math.cos(sudut)].map(x => x.toFixed(1)).join(' ');
  const u = Math.PI * 2 / n;
  p.innerHTML = `<div class="roda"><div class="jarum"></div><svg id="g-roda" viewBox="0 0 200 200" aria-hidden="true">${RODA.map((r, i) =>
    `<g data-i="${i}"><path d="M100 100L${titik((i - .5) * u, 98)}A98 98 0 0 1 ${titik((i + .5) * u, 98)}Z" fill="${warna[i]}" stroke="#fff" stroke-width="2"/>
     <text x="100" y="32" transform="rotate(${i * 360 / n} 100 100)">${r[0]}</text></g>`).join('')}<circle cx="100" cy="100" r="15" fill="#fff"/></svg></div>
    <div class="kad-cabaran" id="g-cabaran"></div>`;
  const kad = $('g-cabaran'), baki = RODA.map((_, i) => i);
  let pusing = 0;
  const sedia = () => {
    s.soal('Pusing roda dan buat cabarannya');
    kad.innerHTML = '<button type="button" class="besar" id="g-pusing">Pusing!</button>';
    $('g-pusing').onclick = () => {
      const i = baki.splice(rawak(baki.length), 1)[0];
      pusing = Math.ceil(pusing / 360) * 360 + 360 * 3 - i * 360 / n;
      $('g-roda').style.transform = `rotate(${pusing}deg)`;
      $('g-pusing').disabled = true;
      for (let k = 0; k < 9; k++) s.lepas(() => bunyi(500 + k * 20), k * k * 28);
      s.lepas(() => {
        s.soal(`<b>${RODA[i][0]}</b>`);
        kad.innerHTML = `<p class="cabar">${RODA[i][1]}</p><details><summary>Panduan ustazah</summary><p>${RODA[i][2]}</p></details>
          <div class="dua-butang"><button type="button" class="besar" id="g-hebat">Hebat, berjaya!</button><button type="button" class="besar lain" id="g-bantu">Buat dengan bantuan</button></div>`;
        const selesai = bantu => {
          $('g-roda').querySelector(`[data-i="${i}"]`).classList.add('sudah');
          if (bantu) s.silap++;
          s.betul(bantu ? 'Bagus, sudah cuba bersama ustazah.' : 'Hebat!');
          if (!s.tamat) sedia();
        };
        $('g-hebat').onclick = () => selesai(false);
        $('g-bantu').onclick = () => selesai(true);
      }, 2500);
    };
  };
  sedia();
}

function kad(p, s) {
  s.jumlah(6);
  s.soal('Buka dua kad. Padankan <b>huruf</b> dengan <b>namanya</b>');
  const pilih = [];
  // Ha besar dan kecil mempunyai nama yang sama, jadi hanya satu boleh masuk
  for (const h of acak(Object.keys(NAMA).filter(x => x !== 'ء'))) if (pilih.length < 6 && !pilih.some(x => NAMA[x] === NAMA[h])) pilih.push(h);
  const papan = cip('div', 'papan-kad');
  let buka = [], kunci = false, tersilap = 0;
  for (const [h, muka] of acak(pilih.flatMap(h => [[h, ar(h)], [h, `<span>${NAMA[h]}</span>`]]))) {
    const e = cip('button', 'kad', `<i class="belakang"></i><i class="depan">${muka}</i>`);
    e.setAttribute('aria-label', 'Kad tertutup');
    e.onclick = () => {
      if (kunci || e.classList.contains('buka')) return;
      e.classList.add('buka'); e.setAttribute('aria-label', muka.includes('"ar"') ? 'Huruf ' + h : NAMA[h]); bunyi(440);
      buka.push([e, h]);
      if (buka.length < 2) return;
      const [[a, x], [b, y]] = buka;
      buka = [];
      if (x === y) { a.classList.add('padan'); b.classList.add('padan'); return s.betul(`${NAMA[x]}! Sebut namanya.`); }
      kunci = true;
      // Membuka kad secara meneka memang sebahagian game, jadi hanya setiap tiga silap dikira
      if (++tersilap % 3 === 0) s.silap++;
      s.kata('Belum sama. Ingat tempatnya.');
      s.lepas(() => { for (const k of [a, b]) { k.classList.remove('buka'); k.setAttribute('aria-label', 'Kad tertutup'); } kunci = false; }, 1100);
    };
    papan.append(e);
  }
  p.append(papan);
}

function langit(p, s) {
  s.jumlah(10);
  s.soal('Ke mana perkataan ini? <b>Bulan</b> atau <b>matahari</b>?');
  p.innerHTML = `<div class="kata-jatuh" id="g-kata"></div><div class="dua-langit">
    <button type="button" id="g-bulan"><i class="bulan"></i><b>Bulan</b><span>Lam dibaca jelas</span></button>
    <button type="button" id="g-matahari"><i class="matahari"></i><b>Matahari</b><span>Lam tidak dibaca</span></button></div>`;
  const k = $('g-kata'), baris = acak([...acak(BULAN).slice(0, 5).map(x => [...x, 'bulan']), ...acak(MATAHARI).slice(0, 5).map(x => [...x, 'matahari'])]);
  const sempit = matchMedia('(max-height:560px) and (orientation:landscape)');
  let kini, y = 0, tunggu = true;
  const baru = () => { kini = baris.shift(); y = 0; s.kata(''); tunggu = false; k.className = 'kata-jatuh'; k.innerHTML = ar(kini[0]); };
  const jawab = ke => {
    if (tunggu || s.tamat) return;
    tunggu = true;
    const t = kini[3], sebab = `${kini[1]}: huruf ${NAMA[kini[2]]} ialah huruf ${t}.`;
    if (ke === t) { k.classList.add('ke-' + t); s.betul(sebab); if (!s.tamat) s.lepas(baru, 1100); }
    else { s.salah(sebab); baris.push(kini); k.classList.add('pudar'); s.lepas(baru, 2400); }
  };
  $('g-bulan').onclick = () => jawab('bulan');
  $('g-matahari').onclick = () => jawab('matahari');
  s.kekunci({ ArrowLeft: () => jawab('bulan'), ArrowRight: () => jawab('matahari') });
  baru();
  s.bingkai(dt => {
    if (tunggu) return;
    // Telefon melintang: perkataan turun di antara dua butang
    const had = (sempit.matches ? p.clientHeight : $('g-bulan').parentNode.offsetTop - 6) - k.offsetHeight;
    y += dt / 10;
    k.style.top = Math.min(y, 1) * Math.max(had, 0) + 'px';
    // Jika sampai ke bawah, perkataan naik semula tanpa penalti
    if (y > 1) { y = 0; s.kata('Tidak mengapa, cuba lagi. Lihat huruf selepas alif lam.'); }
  });
}

function biskut(p, s) {
  s.jumlah(8);
  p.innerHTML = `<div class="biskut"><button type="button" id="g-atas" class="cip"></button><div id="g-badan"></div><button type="button" id="g-bawah" class="cip"></button></div>
    <div class="dua-butang"><button type="button" class="besar" id="g-semak">Siap!</button><button type="button" class="besar lain" id="g-kosong">Buang titik</button></div>`;
  const soalan = acak(TITIK).slice(0, 8);
  let a = 0, b = 0, kunci = false;
  const lukis = () => {
    for (const [id, n, t] of [['g-atas', a, 'atas'], ['g-bawah', b, 'bawah']]) {
      $(id).innerHTML = n ? '<i></i>'.repeat(n) : `<span>Titik di ${t}</span>`;
      $(id).className = 'cip n' + n;
      $(id).setAttribute('aria-label', `Titik di ${t}: ${n}. Tekan untuk tambah`);
    }
  };
  const baru = () => {
    kunci = false; a = b = 0; s.kata('');
    const [h, badan] = soalan[0];
    s.soal(`Letak cip coklat untuk buat huruf <b>${NAMA[h]}</b>`);
    $('g-badan').innerHTML = ar(badan); $('g-atas').parentNode.classList.remove('siap'); lukis();
  };
  $('g-atas').onclick = () => { if (kunci) return; a = (a + 1) % 4; bunyi(480 + a * 60); lukis(); };
  $('g-bawah').onclick = () => { if (kunci) return; b = (b + 1) % 4; bunyi(380 + b * 60); lukis(); };
  $('g-kosong').onclick = () => { if (kunci) return; a = b = 0; lukis(); };
  $('g-semak').onclick = () => {
    if (kunci) return;
    const [h, , x, y] = soalan[0];
    if (a === x && b === y) {
      kunci = true;
      $('g-badan').innerHTML = ar(h); $('g-atas').parentNode.classList.add('siap');
      soalan.shift();
      s.betul(`Sedap! Ini huruf ${NAMA[h]}, ${x || y} titik di ${x ? 'atas' : 'bawah'}.`);
      if (!s.tamat) s.lepas(baru, 1700);
    } else s.salah(`Belum lagi. ${NAMA[h]} ada ${x || y} titik di ${x ? 'atas' : 'bawah'}.`);
  };
  baru();
}

function ulat(p, s) {
  s.jumlah(6);
  p.innerHTML = `<div class="contoh-mad" id="g-mad"></div><div class="ulat" id="g-ulat" aria-hidden="true"></div>
    <button type="button" class="besar tekan" id="g-tekan">Tekan dan tahan</button>`;
  const soalan = acak(MAD.flatMap(m => acak(m[3]).slice(0, 2).map(c => [m, c])));
  const t = $('g-tekan');
  let n = 0, jam, kunci = false;
  const badan = () => { $('g-ulat').innerHTML = '<i class="kepala"></i>' + Array.from({ length: n }, (_, i) => `<i>${i + 1}</i>`).join(''); };
  const baru = () => {
    kunci = false; n = 0; badan(); s.kata('');
    const [m, c] = soalan[0];
    s.soal(`<b>${m[0]}</b>. Berapa harakat?`);
    $('g-mad').innerHTML = ar(c);
  };
  const tambah = () => { if (n < 8) { n++; badan(); bunyi(300 + n * 50); } };
  const mula = e => { if (kunci || jam || s.tamat) return; if (e.pointerId !== undefined) t.setPointerCapture(e.pointerId); n = 0; tambah(); t.classList.add('aktif'); jam = s.ulang(tambah, 750); };
  const lepas = () => {
    if (!jam) return;
    clearInterval(jam); jam = 0; kunci = true; t.classList.remove('aktif');
    const [m] = soalan[0], had = m[1] === m[2] ? m[1] : `${m[1]} atau ${m[2]}`;
    if (n >= m[1] && n <= m[2]) { soalan.shift(); s.betul(`Tepat! ${m[0]} dibaca ${had} harakat.`); if (!s.tamat) s.lepas(baru, 1900); }
    else { s.salah(`${n} harakat. ${m[0]} perlu ${had} harakat.`); s.lepas(baru, 2000); }
  };
  t.addEventListener('pointerdown', mula);
  t.addEventListener('pointerup', lepas);
  t.addEventListener('pointercancel', lepas);
  t.addEventListener('contextmenu', e => e.preventDefault());
  t.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); mula(e); } });
  t.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); lepas(); } });
  t.addEventListener('blur', lepas);
  baru();
}

function labirin(p, s) {
  const N = 7, ARAH = { atas: [0, -1], kanan: [1, 0], bawah: [0, 1], kiri: [-1, 0] }, LAWAN = { atas: 'bawah', bawah: 'atas', kiri: 'kanan', kanan: 'kiri' };
  s.jumlah(6);
  // Labirin tanpa gelung: setiap petak boleh dicapai
  const petak = Array.from({ length: N * N }, () => new Set()), sah = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
  const timbun = [0], jumpa = new Set([0]);
  while (timbun.length) {
    const c = timbun[timbun.length - 1], x = c % N, y = (c - x) / N;
    const pil = Object.entries(ARAH).filter(([, [a, b]]) => sah(x + a, y + b) && !jumpa.has((y + b) * N + x + a));
    if (!pil.length) { timbun.pop(); continue; }
    const [d, [a, b]] = satu(pil), ke = (y + b) * N + x + a;
    petak[c].add(d); petak[ke].add(LAWAN[d]); jumpa.add(ke); timbun.push(ke);
  }
  const pintu = N * N - 1, hujung = acak(petak.map((_, i) => i).filter(i => i && i !== pintu && petak[i].size === 1));
  const isi = new Map();
  // Gangguan hanya di jalan mati supaya tidak pernah menghalang laluan
  ADAB_GANGGU.slice(0, Math.min(3, hujung.length)).forEach(g => isi.set(hujung.pop(), [...g, false]));
  const lapang = [...hujung, ...acak(petak.map((_, i) => i).filter(i => i && i !== pintu && !hujung.includes(i) && !isi.has(i)))];
  ADAB_BAIK.forEach(g => isi.set(lapang.shift(), [...g, true]));
  const dinding = petak.map((d, i) => { const x = i % N * 10, y = (i - i % N) / N * 10; return (d.has('atas') ? '' : `M${x} ${y}h10`) + (d.has('kiri') ? '' : `M${x} ${y}v10`) + (d.has('kanan') ? '' : `M${x + 10} ${y}v10`) + (d.has('bawah') ? '' : `M${x} ${y + 10}h10`); }).join('');
  const tengah = i => [i % N * 10 + 5, (i - i % N) / N * 10 + 5];
  p.innerHTML = `<div class="labirin"><svg viewBox="-1 -1 72 72" role="img" aria-label="Labirin"><path d="${dinding}" fill="none" stroke="#0b6b5d" stroke-width="1.3" stroke-linecap="round"/>
    <text id="g-pintu" x="65" y="65" class="jauh">🕌</text>
    ${[...isi].map(([i, g]) => `<text data-petak="${i}" x="${tengah(i)[0]}" y="${tengah(i)[1]}">${g[0]}</text>`).join('')}
    <g id="g-budak"><circle r="3.6" fill="#ffc83d" stroke="#08272d" stroke-width=".6"/><path d="M-3.5-1a3.6 3.6 0 0 1 7 0z" fill="#08272d"/><circle cx="-1.2" cy=".6" r=".5" fill="#08272d"/><circle cx="1.2" cy=".6" r=".5" fill="#08272d"/><path d="M-1.2 1.9q1.2 1 2.4 0" fill="none" stroke="#08272d" stroke-width=".5"/></g></svg></div>
    <div class="anak-panah">${Object.keys(ARAH).map(d => `<button type="button" class="${d}" aria-label="${d}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg></button>`).join('')}</div>`;
  let di = 0;
  const letak = () => { $('g-budak').style.transform = `translate(${tengah(di)[0]}px,${tengah(di)[1]}px)`; };
  const jalan = d => {
    if (s.tamat) return;
    if (!petak[di].has(d)) return bunyi(160);
    // Terus berjalan sehingga simpang, jalan mati atau sesuatu di petak itu
    do { const [a, b] = ARAH[d]; di += a + b * N; }
    while (!isi.has(di) && di !== pintu && petak[di].size === 2 && petak[di].has(d));
    letak(); bunyi(330);
    const g = isi.get(di);
    if (g) {
      isi.delete(di);
      const e = p.querySelector(`[data-petak="${di}"]`);
      e.classList.add('ambil'); s.lepas(() => e.remove(), 400);
      if (g[2]) { s.betul(g[1] + '.'); if (s.skor === 5) { $('g-pintu').classList.remove('jauh'); s.soal('Semua sudah siap. Pergi ke <b>masjid</b>!'); } }
      else s.salah(g[1] + '.');
    } else if (di === pintu) { if (s.skor === 5) s.betul('Sampai! Jom mengaji.'); else s.kata(`Belum siap. Ada ${5 - s.skor} persediaan lagi.`); }
  };
  s.soal('Kumpul 5 persediaan mengaji, elakkan gangguan');
  letak();
  for (const d in ARAH) p.querySelector('.anak-panah .' + d).onclick = () => jalan(d);
  s.kekunci({ ArrowUp: () => jalan('atas'), ArrowRight: () => jalan('kanan'), ArrowDown: () => jalan('bawah'), ArrowLeft: () => jalan('kiri') });
  let asal;
  const l = p.querySelector('.labirin');
  l.addEventListener('pointerdown', e => { asal = [e.clientX, e.clientY]; l.setPointerCapture(e.pointerId); });
  l.addEventListener('pointerup', e => {
    if (!asal) return;
    const x = e.clientX - asal[0], y = e.clientY - asal[1]; asal = null;
    if (Math.max(Math.abs(x), Math.abs(y)) > 18) jalan(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'kanan' : 'kiri') : y > 0 ? 'bawah' : 'atas');
  });
}

function keretapi(p, s) {
  s.jumlah(6);
  p.innerHTML = '<div class="landasan"><div class="keretapi" id="g-kereta" dir="rtl"></div></div><div class="dulang" id="g-dulang" dir="rtl"></div>';
  let kunci = false, mulaLama = [];
  const baru = () => {
    kunci = false; s.kata('');
    let m; do m = rawak(HIJAIYAH.length - 4); while (mulaLama.includes(m));
    mulaLama.push(m);
    const urut = HIJAIYAH.slice(m, m + 5).map(x => x[0]), kosong = acak([1, 2, 3, 4]).slice(0, s.skor < 2 ? 2 : 3).sort();
    const lain = acak(HIJAIYAH.map(x => x[0]).filter(h => !urut.includes(h))).slice(0, 2);
    s.soal('Isi gerabak ikut susunan <b>alif, ba, ta</b>');
    const k = $('g-kereta');
    k.className = 'keretapi masuk';
    k.innerHTML = `<div class="kepala-kereta">${LOKO}</div>` + urut.map((h, i) => `<div class="gerabak${kosong.includes(i) ? ' kosong' : ''}" data-h="${h}">${kosong.includes(i) ? '' : ar(h)}</div>`).join('');
    const tanda = () => { const g = k.querySelector('.kosong'); if (g) g.classList.add('giliran'); return g; };
    tanda();
    $('g-dulang').innerHTML = '';
    for (const h of acak([...kosong.map(i => urut[i]), ...lain])) {
      const b = cip('button', 'jubin', ar(h));
      b.setAttribute('aria-label', NAMA[h]);
      b.onclick = () => {
        if (kunci) return;
        const g = k.querySelector('.giliran');
        if (g.dataset.h !== h) return s.salah(`Itu ${NAMA[h]}. Selepas ${NAMA[g.previousElementSibling.dataset.h]}, huruf apa?`);
        g.innerHTML = ar(h); g.className = 'gerabak'; b.disabled = true; bunyi(520, 620);
        if (tanda()) return s.kata(`Betul, ${NAMA[h]}.`);
        kunci = true;
        s.betul(urut.map(x => NAMA[x]).join(', ') + '.');
        if (s.tamat) return;
        s.lepas(() => { k.className = 'keretapi jalan'; }, 1300);
        s.lepas(baru, 2300);
      };
      $('g-dulang').append(b);
    }
  };
  baru();
}

function dadu(p, s) {
  const N = 18, nama = ['Murid', 'Ustazah'], letak = [0, 0], BINTANG = [4, 9, 14];
  s.jumlah(N - 1);
  // Jalan berliku: baris kedua bergerak dari kanan ke kiri
  p.innerHTML = `<div class="papan">${Array.from({ length: N }, (_, i) => {
    const b = Math.floor(i / 6), k = b % 2 ? 6 - i % 6 : i % 6 + 1;
    return `<div data-p="${i}" class="${BINTANG.includes(i) ? 'bintang' : ''}" style="grid-area:${b + 1}/${k}"><small>${i === 0 ? 'Mula' : i === N - 1 ? 'Tamat' : BINTANG.includes(i) ? '★' : i}</small></div>`;
  }).join('')}</div><div class="kad-cabaran" id="g-giliran"></div>`;
  const buah = nama.map((n, i) => cip('i', 'buah b' + i, n[0])), kad = $('g-giliran');
  const pindah = i => p.querySelector(`[data-p="${letak[i]}"]`).append(buah[i]);
  pindah(0); pindah(1);
  const semua = Object.keys(NUN_MATI);
  let siapa = 0, timbun = [];
  const ambil = () => {
    // Setiap hukum muncul sekali sebelum berulang, jadi iqlab tidak jarang keluar
    if (!timbun.length) timbun = acak(semua);
    const hukum = timbun.pop();
    return [hukum, satu(NUN_MATI[hukum].huruf)];
  };
  const maju = (i, n, siap) => {
    const arah = Math.sign(n);
    let baki = Math.abs(n);
    const tapak = () => {
      if (!baki-- || (arah > 0 && letak[i] === N - 1) || (arah < 0 && !letak[i])) return siap();
      letak[i] += arah; pindah(i); bunyi(arah > 0 ? 420 : 240);
      if (!i) s.set(letak[0]);
      s.lepas(tapak, 260);
    };
    tapak();
  };
  const habis = () => { s.siap(siapa ? 'Ustazah sampai dahulu. Cuba lawan sekali lagi!' : 'Murid menang!'); };
  const tukar = () => { if (letak[siapa] === N - 1) return habis(); siapa = 1 - siapa; giliran(); };
  const soalan = () => {
    const [hukum, h] = ambil();
    kad.innerHTML = `<p class="nun">${ar('نْ')}<span>bertemu</span>${ar(h)}</p><div class="empat">${semua.map(x => `<button type="button" class="besar lain">${x}</button>`).join('')}</div>`;
    const b = [...kad.querySelectorAll('button')];
    b.forEach((e, i) => { e.onclick = () => {
      b.forEach(x => { x.disabled = true; });
      b[semua.indexOf(hukum)].classList.add('tepat');
      const sebab = `${hukum}: ${NUN_MATI[hukum].cara}.`;
      if (semua[i] === hukum) { s.kata('Betul! ' + sebab, 'ya'); bunyi(520, 660, 780); s.lepas(tukar, 1900); }
      else { if (!siapa) s.salah(sebab + ' Undur 2.'); else { s.kata(sebab + ' Undur 2.', 'tidak'); bunyi(200); } s.lepas(() => maju(siapa, -2, tukar), 2300); }
    }; });
  };
  const giliran = () => {
    s.soal(`Giliran <b>${nama[siapa]}</b>`);
    kad.innerHTML = `<div class="dadu" id="g-dadu">${'<i></i>'.repeat(9)}</div><button type="button" class="besar" id="g-baling">Baling dadu</button>`;
    const muka = n => { const m = [[], [4], [2, 6], [2, 4, 6], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]][n]; [...$('g-dadu').children].forEach((e, i) => e.classList.toggle('ada', m.includes(i))); };
    muka(1);
    $('g-baling').onclick = () => {
      $('g-baling').disabled = true;
      const n = 1 + rawak(6);
      for (let k = 0; k < 7; k++) s.lepas(() => { muka(k === 6 ? n : 1 + rawak(6)); bunyi(300 + k * 30); }, k * 90);
      s.lepas(() => maju(siapa, n, () => {
        if (letak[siapa] === N - 1) return habis();
        if (BINTANG.includes(letak[siapa])) { s.kata('Bintang! Maju 2 petak percuma.', 'ya'); bunyi(600, 800); return s.lepas(() => maju(siapa, 2, tukar), 900); }
        soalan();
      }), 900);
    };
  };
  giliran();
}

/* ---------- Lukisan ---------- */
const KATAK = '<svg viewBox="0 0 100 90" aria-hidden="true"><ellipse cx="50" cy="58" rx="42" ry="30" fill="#4fae4a"/><circle cx="27" cy="26" r="15" fill="#4fae4a"/><circle cx="73" cy="26" r="15" fill="#4fae4a"/><circle cx="27" cy="25" r="9" fill="#fff"/><circle cx="73" cy="25" r="9" fill="#fff"/><circle cx="28" cy="26" r="4.5" fill="#08272d"/><circle cx="72" cy="26" r="4.5" fill="#08272d"/><ellipse cx="50" cy="64" rx="27" ry="22" fill="#f2fbd8"/></svg>';
const LOKO = '<svg viewBox="0 0 90 80" aria-hidden="true"><path d="M8 14h34v44H8z" fill="#b8234a"/><path d="M15 21h20v16H15z" fill="#d6f2ff"/><path d="M42 30h34q8 0 8 10v18H42z" fill="#e0476b"/><path d="M60 12h14l-3 18h-8z" fill="#08272d"/><path d="M4 8h42v7H4z" fill="#08272d"/><g fill="#08272d" stroke="#ffc83d" stroke-width="4"><circle cx="24" cy="62" r="11"/><circle cx="62" cy="62" r="11"/></g></svg>';
const huruf = (t, x, y, z = 30, c = '#08272d') => `<text x="${x}" y="${y}" font-size="${z}" fill="${c}" text-anchor="middle" lang="ar">${t}</text>`;
const kulit = (bg, isi) => `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h160v100H0z" fill="${bg}"/>${isi}</svg>`;
const bola = (x, y, c, t) => `<path d="M${x} ${y + 24}v40" stroke="#08272d" stroke-opacity=".4"/><ellipse cx="${x}" cy="${y}" rx="20" ry="24" fill="${c}"/>${huruf(t, x, y + 8, 28)}`;

// Giliran mingguan mengikut susunan ini, bermula Isnin 28 Disember 2026
const SENARAI = [
  { id: 'belon', jenis: 'Iqra', nama: 'Letup belon', main: belon, latar: '#c9eefb', cara: 'Baca bunyi yang diminta, kemudian letupkan belon dengan huruf dan baris yang betul.', akhir: 'Cuba sebut semua bunyi tadi sekali lagi.',
    nota: 'Baris atas berbunyi a, baris bawah berbunyi i, baris depan berbunyi u.',
    gambar: kulit('#c9eefb', bola(38, 40, '#ffc83d', 'بَ') + bola(82, 32, '#ff9fb4', 'تِ') + bola(124, 46, '#a9e08a', 'نُ')) },
  { id: 'katak', jenis: 'Tajwid', nama: 'Katak qalqalah', main: katak, latar: '#8fd6de', cara: 'Katak timbul membawa huruf mati. Ketuk hanya huruf qalqalah sebelum katak menyelam.', akhir: 'Cuba lantunkan bunyi aq, ath, ab, aj, ad.',
    nota: `Huruf qalqalah ada lima: ${ar(QALQALAH.join(' '))}. Apabila mati, bunyinya memantul.`,
    gambar: kulit('#8fd6de', '<ellipse cx="80" cy="84" rx="62" ry="13" fill="#2f8f5b"/><svg x="38" y="10" width="84" height="76" viewBox="0 0 100 90">' + KATAK.replace(/<\/?svg[^>]*>/g, '') + '</svg>' + huruf('قْ', 80, 70, 28)) },
  { id: 'roda', jenis: 'Adab', nama: 'Roda adab', main: roda, latar: '#fff0cf', cara: 'Pusing roda dan lakonkan adab mengaji yang keluar. Ustazah menjadi pengadil.', akhir: 'Adab mana yang akan kamu buat hari ini?',
    gambar: kulit('#fff0cf', ['#ff9fb4', '#8fd8ff', '#a9e08a', '#cdb6ff', '#ffc83d', '#8be0d4'].map((c, i) => `<path d="M80 54V14a40 40 0 0 1 34.6 20z" fill="${c}" stroke="#fff" stroke-width="2" transform="rotate(${i * 60} 80 54)"/>`).join('') + '<circle cx="80" cy="54" r="8" fill="#fff"/><path d="M72 4h16l-8 16z" fill="#b8234a"/>') },
  { id: 'kad', jenis: 'Iqra', nama: 'Kad ingatan huruf', main: kad, latar: '#e6dcfb', cara: 'Buka dua kad setiap kali. Cari huruf dan namanya yang sepadan.', akhir: 'Pilih tiga huruf tadi dan sebut namanya.',
    gambar: kulit('#e6dcfb', '<g stroke="#fff" stroke-width="3"><rect x="18" y="20" width="38" height="56" rx="6" fill="#6b5bd2" transform="rotate(-8 37 48)"/><rect x="62" y="18" width="38" height="56" rx="6" fill="#fff"/><rect x="106" y="20" width="38" height="56" rx="6" fill="#ffc83d" transform="rotate(8 125 48)"/></g>' + huruf('ج', 81, 52) + '<text x="125" y="54" font-size="16" font-weight="600" fill="#08272d" text-anchor="middle">Jim</text>') },
  { id: 'langit', jenis: 'Tajwid', nama: 'Bulan atau matahari', main: langit, latar: 'linear-gradient(90deg,#3c4d9b 20%,#ffd37a 80%)', cara: 'Perkataan turun dari langit. Hantar ke bulan jika lam dibaca jelas, ke matahari jika lam tidak dibaca.', akhir: 'Cuba baca al-qamaru dan asy-syamsu. Apa bezanya?',
    nota: `Huruf bulan: ${ar('ا ب غ ح ج ك و خ ف ع ق ي م ه')}. Huruf matahari: ${ar('ط ث ص ر ت ض ذ ن د س ظ ز ش ل')}.`,
    gambar: kulit('#3c4d9b', '<path d="M80 0h80v100H80z" fill="#ffd37a"/><path d="M48 24a26 26 0 1 0 14 42 22 22 0 0 1-14-42z" fill="#fff6d6"/><circle cx="120" cy="50" r="20" fill="#ff8a3d"/><path d="M120 16v9M120 75v9M86 50h9M145 50h9M96 26l6 6M138 68l6 6M144 26l-6 6M102 68l-6 6" stroke="#ff8a3d" stroke-width="5" stroke-linecap="round"/>') },
  { id: 'biskut', jenis: 'Iqra', nama: 'Biskut titik', main: biskut, latar: '#ffe3cf', cara: 'Huruf pada biskut kehilangan titik. Letak cip coklat di atas atau di bawah, kemudian tekan Siap.', akhir: 'Huruf mana yang ada tiga titik?',
    gambar: kulit('#ffe3cf', '<circle cx="80" cy="50" r="42" fill="#e2a869"/><circle cx="80" cy="50" r="42" fill="none" stroke="#c98847" stroke-width="4" stroke-dasharray="9 6"/>' + huruf('ٮ', 80, 62, 52) + '<g fill="#5a2d16"><circle cx="72" cy="30" r="6"/><circle cx="90" cy="30" r="6"/></g>') },
  { id: 'ulat', jenis: 'Tajwid', nama: 'Ulat panjang mad', main: ulat, latar: '#dff4c4', cara: 'Tekan dan tahan supaya ulat memanjang. Lepaskan apabila panjangnya sama dengan harakat mad itu.', akhir: 'Cuba baca satu contoh tadi dengan panjang yang betul.',
    nota: 'Mad asli 2 harakat. Mad wajib muttasil 4 atau 5 harakat. Mad lazim 6 harakat.',
    gambar: kulit('#dff4c4', '<path d="M0 76h160v24H0z" fill="#7cc35a"/>' + [0, 1, 2, 3].map(i => `<circle cx="${34 + i * 23}" cy="${i % 2 ? 58 : 64}" r="15" fill="${i % 2 ? '#3f9e5f' : '#59b874'}"/>`).join('') + '<circle cx="128" cy="52" r="20" fill="#ffc83d"/><circle cx="122" cy="48" r="3"/><circle cx="135" cy="48" r="3"/><path d="M121 58q7 6 14 0M120 34l-6-12M136 34l6-12" fill="none" stroke="#08272d" stroke-width="2.5" stroke-linecap="round"/>') },
  { id: 'labirin', jenis: 'Adab', nama: 'Labirin ke masjid', main: labirin, latar: '#d5f3ea', cara: 'Leret atau tekan anak panah untuk berjalan. Kumpul 5 persediaan mengaji, kemudian pergi ke masjid.', akhir: 'Sebut semula lima persediaan sebelum mengaji.',
    gambar: kulit('#d5f3ea', '<path d="M14 14h60v24M14 14v72h42M34 34v32h40M74 62v24h72V14H94v28h32v24H98" fill="none" stroke="#0b6b5d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="26" r="7" fill="#ffc83d"/><path d="M100 84v-8q10-12 20 0v8z" fill="#b8234a"/>') },
  { id: 'keretapi', jenis: 'Iqra', nama: 'Kereta api hijaiyah', main: keretapi, latar: '#ffdfe6', cara: 'Gerabak disusun dari kanan ke kiri. Pilih huruf yang hilang supaya kereta api boleh bergerak.', akhir: 'Cuba nyanyikan susunan huruf dari alif.',
    gambar: kulit('#ffdfe6', '<path d="M0 82h160" stroke="#08272d" stroke-width="4"/><svg x="98" y="26" width="58" height="56" viewBox="0 0 90 80">' + LOKO.replace(/<\/?svg[^>]*>/g, '') + '</svg><g fill="#8fd8ff"><path d="M54 40h38v32H54z"/><path fill="#ffc83d" d="M10 40h38v32H10z"/></g><g fill="#08272d"><circle cx="64" cy="75" r="6"/><circle cx="84" cy="75" r="6"/><circle cx="20" cy="75" r="6"/><circle cx="40" cy="75" r="6"/></g>' + huruf('ا', 73, 64, 26) + huruf('ب', 29, 62, 26)) },
  { id: 'dadu', jenis: 'Tajwid', nama: 'Dadu nun mati', main: dadu, latar: '#d9e6ff', cara: 'Murid lawan ustazah. Baling dadu, jawab hukum nun mati, dan jadi yang pertama sampai. Jawapan salah undur 2 petak.', akhir: 'Apakah satu-satunya huruf iqlab?',
    nota: Object.entries(NUN_MATI).map(([k, v]) => `${k}: ${ar(v.huruf.join(' '))}`).join('<br>') + '<br>Nun dan huruf itu berada dalam dua perkataan yang berasingan.',
    gambar: kulit('#d9e6ff', '<rect x="26" y="24" width="52" height="52" rx="11" fill="#fff" stroke="#08272d" stroke-width="3" transform="rotate(-10 52 50)"/><g fill="#b8234a"><circle cx="40" cy="40" r="5"/><circle cx="52" cy="50" r="5"/><circle cx="64" cy="60" r="5"/></g><rect x="92" y="30" width="44" height="44" rx="10" fill="#ffc83d" stroke="#08272d" stroke-width="3" transform="rotate(9 114 52)"/>' + huruf('نْ', 114, 60, 30)) }
];

/* ---------- Giliran mingguan ---------- */
const MULA_GILIRAN = Date.UTC(2026, 11, 28);
const mingguKe = d => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - MULA_GILIRAN) / 6048e5);
const giliran = (d = new Date()) => { const n = SENARAI.length; return ((mingguKe(d) % n) + n) % n; };
const BLN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'];

function senarai() {
  const kini = giliran(), g = SENARAI[kini], n = SENARAI.length;
  const bila = i => { const t = new Date(MULA_GILIRAN + (mingguKe(new Date()) + (i - kini + n) % n) * 6048e5); return `Giliran minggu ${t.getUTCDate()} ${BLN[t.getUTCMonth()]}`; };
  $('game-minggu').innerHTML = `<a href="#game-${g.id}" class="minggu-ini">${g.gambar}<div><span>Game minggu ini: ${g.jenis}</span><h2>${g.nama}</h2><p>${g.cara}</p><b class="utama">Main sekarang</b></div></a>`;
  $('game-semua').innerHTML = SENARAI.map((x, i) => `<li><a href="#game-${x.id}">${x.gambar}<div><span>${x.jenis}</span><h3>${x.nama}</h3><p>${i === kini ? 'Minggu ini' : bila(i)}</p></div></a></li>`).join('');
}

/* ---------- Ruang main ---------- */
let sesi = null, dibuka = '';
function hentikan() {
  if (!sesi) return;
  sesi.hidup = false;
  sesi.jam.forEach(clearTimeout); // clearTimeout turut menghentikan setInterval
  sesi = null;
}
function buka(id) {
  const g = SENARAI.find(x => x.id === id);
  if (!g) return tutup();
  if (dibuka === id) return;
  hentikan();
  dibuka = id;
  const r = $('ruang');
  r.hidden = false;
  r.style.setProperty('--latar', g.latar);
  r.innerHTML = `<div class="g-atas"><a class="g-butang" href="#game">Keluar</a><b id="g-nama">${g.nama}</b><button type="button" class="g-butang" id="g-bunyi" aria-pressed="${!senyap}"></button></div>
    <progress id="g-maju" max="1" value="0" aria-label="Kemajuan"></progress><p id="g-soal"></p><div id="g-pentas"></div><p id="g-maklum" role="status"></p>`;
  const b = $('g-bunyi'), tulis = () => { b.textContent = senyap ? 'Bunyi tutup' : 'Bunyi buka'; b.setAttribute('aria-pressed', !senyap); };
  b.onclick = () => { senyap = !senyap; tulis(); bunyi(520); };
  tulis();
  for (const e of document.querySelectorAll('aside,main')) e.inert = true;
  document.documentElement.classList.add('sedang-main');
  $('g-pentas').innerHTML = `<div class="g-kad">${g.gambar}<h2>${g.nama}</h2><p>${g.cara}</p>${g.nota ? `<p class="g-nota">${g.nota}</p>` : ''}<button type="button" class="besar" id="g-mula">Mula main</button></div>`;
  $('g-mula').onclick = () => mula(g);
  $('g-mula').focus();
}
function tutup() {
  hentikan();
  if (!dibuka) return;
  const id = dibuka;
  dibuka = '';
  $('ruang').hidden = true;
  $('ruang').innerHTML = '';
  for (const e of document.querySelectorAll('aside,main')) e.inert = false;
  document.documentElement.classList.remove('sedang-main');
  const a = document.querySelector(`#game-semua [href="#game-${id}"]`);
  if (a) a.focus({ preventScroll: true });
}
function mula(g) {
  hentikan();
  const p = $('g-pentas'), m = $('g-maklum');
  p.className = 'p-' + g.id; p.innerHTML = ''; m.textContent = ''; m.className = '';
  let sasaran = 1, kekunci = {};
  const s = sesi = {
    hidup: true, tamat: false, jam: [], skor: 0, silap: 0,
    jumlah(n) { sasaran = n; s.set(0); },
    set(n) { s.skor = n; $('g-maju').value = n / sasaran; },
    soal(t) { $('g-soal').innerHTML = t; },
    kata(t, jenis = '') { m.textContent = t; m.className = jenis; },
    betul(t) { s.kata(t, 'ya'); bunyi(520, 660, 780); s.set(s.skor + 1); if (s.skor >= sasaran) s.siap(); },
    salah(t) { s.silap++; s.kata(t, 'tidak'); bunyi(240, 200); },
    lepas(f, ms) { const t = setTimeout(() => { if (s.hidup) f(); }, ms); s.jam.push(t); return t; },
    ulang(f, ms) { const t = setInterval(() => { if (s.hidup && !s.tamat) f(); }, ms); s.jam.push(t); return t; },
    bingkai(f) { let lama = performance.now(); const x = t => { if (!s.hidup || s.tamat) return; f(Math.min((t - lama) / 1000, .05)); lama = t; requestAnimationFrame(x); }; requestAnimationFrame(x); },
    kekunci(k) { kekunci = k; },
    tekan(e) { if (!s.tamat && kekunci[e.key]) { e.preventDefault(); kekunci[e.key](); } },
    siap(t) { if (s.tamat) return; s.tamat = true; s.lepas(() => hadiah(g, s, t), 1300); }
  };
  g.main(p, s);
}
function hadiah(g, s, t) {
  const n = s.silap <= 1 ? 3 : s.silap <= 4 ? 2 : 1, p = $('g-pentas');
  p.className = ''; $('g-soal').textContent = ''; $('g-maklum').textContent = ''; $('g-maklum').className = ''; $('g-maju').value = 1;
  p.innerHTML = `<div class="g-kad akhir"><div class="bintang-akhir" role="img" aria-label="${n} daripada 3 bintang">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'dapat' : ''}" style="--i:${i}"><path d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>`).join('')}</div>
    <h2>${['Bagus, sudah mencuba!', 'Syabas!', 'Masya-Allah, hebat!'][n - 1]}</h2>${t ? `<p><b>${t}</b></p>` : ''}<p>${g.akhir}</p>
    <div class="dua-butang"><button type="button" class="besar" id="g-lagi">Main lagi</button><a class="besar lain" href="#game">Selesai</a></div></div>
    <div class="konfeti" aria-hidden="true">${Array.from({ length: 36 }, (_, i) => `<i style="left:${rawak(100)}%;--d:${(Math.random() * .8).toFixed(2)}s;--c:${['#ffc83d', '#f2617a', '#2fa7a0', '#6b5bd2', '#ff8a3d'][i % 5]}"></i>`).join('')}</div>`;
  bunyi(520, 660, 780, 1040);
  $('g-lagi').onclick = () => mula(g);
  $('g-lagi').focus();
}
addEventListener('keydown', e => {
  if (!dibuka) return;
  if (e.key === 'Escape') location.hash = 'game';
  else if (sesi) sesi.tekan(e);
});

return { senarai, buka, tutup, giliran, SENARAI };
})();
