// Membina fail PDF A4 dalam pelayar, tanpa perpustakaan luar.
// Setiap halaman dilukis pada kanvas dan disimpan sebagai gambar, supaya tulisan Arab dalam catatan keluar dengan betul.
const PDF = (() => {
  const L = 595, T = 842, TEPI = 36, SKALA = 2.6;   // A4 dalam titik, dan ketajaman gambar
  const W = { hijau: '#005a66', muda: '#e3f3f1', garis: '#bcdcd9', dakwat: '#08272d', lembut: '#48656a', merah: '#b8234a' };
  const fon = (saiz, tebal) => `${tebal ? 600 : 400} ${saiz}px Figtree, system-ui, sans-serif`;

  function kertas(kaki) {
    const halaman = [];
    let c, y;
    const baharu = () => {
      const k = Object.assign(document.createElement('canvas'), { width: Math.round(L * SKALA), height: Math.round(T * SKALA) });
      c = k.getContext('2d');
      c.scale(SKALA, SKALA);
      c.fillStyle = '#fff'; c.fillRect(0, 0, L, T);
      c.textBaseline = 'alphabetic';
      halaman.push(k);
      y = TEPI;
    };
    const muat = t => y + t <= T - TEPI - 14;
    // Pecahkan teks kepada baris yang muat. Perkataan yang terlalu panjang dipotong.
    const pecah = (teks, lebar) => String(teks).split('\n').flatMap(p => {
      const a = [];
      let b = '';
      for (let k of p.split(/\s+/)) {
        if (c.measureText(b ? b + ' ' + k : k).width <= lebar) { b = b ? b + ' ' + k : k; continue; }
        if (b) a.push(b);
        while (c.measureText(k).width > lebar) {
          const h = [...k]; let n = 1;
          while (c.measureText(h.slice(0, n + 1).join('')).width <= lebar) n++;
          a.push(h.slice(0, n).join('')); k = h.slice(n).join('');
        }
        b = k;
      }
      return [...a, b];
    });
    baharu();
    return {
      teks(t, { saiz = 10, tebal, warna = W.dakwat, atas = 0 } = {}) {
        y += atas;
        c.font = fon(saiz, tebal);
        for (const b of pecah(t, L - 2 * TEPI)) {
          if (!muat(saiz * 1.4)) { baharu(); c.font = fon(saiz, tebal); }
          c.fillStyle = warna; c.fillText(b, TEPI, y + saiz); y += saiz * 1.4;
        }
      },
      kad(a) {
        const g = 8, l = (L - 2 * TEPI - g * (a.length - 1)) / a.length;
        c.font = fon(8.5);
        const nota = a.map(x => pecah(x[2], l - 20)), t = 50 + Math.max(...nota.map(n => n.length)) * 11;
        y += 10;
        a.forEach(([tajuk, nilai], i) => {
          const x = TEPI + i * (l + g);
          c.fillStyle = W.muda; c.beginPath(); c.rect(x, y, l, t); c.fill();
          c.fillStyle = W.dakwat; c.font = fon(10, true); c.fillText(tajuk, x + 10, y + 17);
          c.font = fon(22, true); c.fillText(nilai, x + 10, y + 40);
          c.fillStyle = W.lembut; c.font = fon(8.5); nota[i].forEach((n, k) => c.fillText(n, x + 10, y + 54 + k * 11));
        });
        y += t + 4;
      },
      // lajur: [{ nama, lebar, tengah }], baris: [[teks atau { t, warna, tebal }]]. Kepala diulang pada halaman baharu.
      jadual(lajur, baris, { jumlah } = {}) {
        const S = 9, B = 12.5, P = 6, seluruh = lajur.reduce((n, l) => n + l.lebar, 0), skala = (L - 2 * TEPI) / seluruh;
        const lukis = (b, jenis) => {
          const tebal = jenis !== '';
          const sel = b.map((s, i) => { const o = typeof s === 'object' ? s : { t: s }; c.font = fon(S, tebal || o.tebal); return { ...o, a: pecah(o.t, lajur[i].lebar * skala - 2 * P) }; });
          const n = Math.max(...sel.map(s => s.a.length));
          return { t: n * B + 2 * P - 2, buat(dari = 0, hingga = n) {
            const t = (hingga - dari) * B + 2 * P - 2;
            if (jenis) { c.fillStyle = jenis === 'kepala' ? W.hijau : W.muda; c.fillRect(TEPI, y, L - 2 * TEPI, t); }
            let x = TEPI;
            sel.forEach((s, i) => {
              const l = lajur[i].lebar * skala;
              c.font = fon(S, tebal || s.tebal); c.fillStyle = jenis === 'kepala' ? '#fff' : s.warna || W.dakwat;
              c.textAlign = lajur[i].tengah ? 'center' : 'left';
              s.a.slice(dari, hingga).forEach((t, k) => c.fillText(t, lajur[i].tengah ? x + l / 2 : x + P, y + P + S - 1 + k * B));
              x += l;
            });
            c.textAlign = 'left'; y += t;
            c.fillStyle = W.garis; c.fillRect(TEPI, y - .5, L - 2 * TEPI, .5);
          }, n };
        };
        y += 8;
        const kepala = () => lukis(lajur.map(l => l.nama), 'kepala').buat();
        if (!muat(70)) baharu();
        kepala();
        baris.forEach((b, i) => {
          const r = lukis(b, jumlah && i === baris.length - 1 ? 'jumlah' : '');
          if (!muat(r.t)) { baharu(); kepala(); }
          // Catatan yang lebih panjang daripada satu halaman disambung pada halaman seterusnya
          for (let d = 0; d < r.n;) {
            const h = Math.min(r.n, d + Math.max(1, Math.floor((T - TEPI - 14 - y - 2 * P + 2) / B)));
            r.buat(d, h); d = h;
            if (d < r.n) { baharu(); kepala(); }
          }
        });
      },
      siap() {
        halaman.forEach((k, i) => {
          const x = k.getContext('2d'), n = `${i + 1} / ${halaman.length}`;
          x.font = fon(8); x.fillStyle = W.lembut;
          x.fillText(kaki, TEPI, T - 24); x.textAlign = 'right'; x.fillText(n, L - TEPI, T - 24);
        });
        return fail(halaman);
      }
    };
  }

  function fail(halaman) {
    const isi = [], letak = [];
    let n = 0;
    const tulis = b => { const d = typeof b === 'string' ? Uint8Array.from(b, x => x.charCodeAt(0)) : b; isi.push(d); n += d.length; };
    const objek = (i, ...b) => { letak[i] = n; tulis(`${i} 0 obj\n`); b.forEach(tulis); tulis('\nendobj\n'); };
    tulis('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');
    objek(1, '<</Type/Catalog/Pages 2 0 R>>');
    objek(2, `<</Type/Pages/Count ${halaman.length}/Kids[${halaman.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
    halaman.forEach((k, i) => {
      const a = 3 + i * 3, g = Uint8Array.from(atob(k.toDataURL('image/jpeg', .9).split(',')[1]), x => x.charCodeAt(0)), s = `q ${L} 0 0 ${T} 0 0 cm /G Do Q`;
      objek(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${L} ${T}]/Resources<</XObject<</G ${a + 2} 0 R>>>>/Contents ${a + 1} 0 R>>`);
      objek(a + 1, `<</Length ${s.length}>>stream\n${s}\nendstream`);
      objek(a + 2, `<</Type/XObject/Subtype/Image/Width ${k.width}/Height ${k.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${g.length}>>stream\n`, g, '\nendstream');
      k.width = k.height = 0;   // lepaskan memori, penting pada iPhone
    });
    const x = n;
    tulis(`xref\n0 ${letak.length}\n0000000000 65535 f \n${letak.slice(1).map(l => String(l).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${letak.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
    return new Blob(isi, { type: 'application/pdf' });
  }
  return { kertas, WARNA: W };
})();
