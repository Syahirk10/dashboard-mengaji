// Pengiraan report bulanan. Halaman dan fail Excel dilukis dalam js/app.js.
//
// CARA KIRA
//   Hadir, Tidak hadir : kelas mingguan yang ditanda dalam bulan itu.
//   Reschedule         : kelas Tidak hadir yang diberi waktu ganti.
//   Ganti hadir        : reschedule yang akhirnya dihadiri. Dikira pada bulan kelas ASAL,
//                        walaupun kelas gantinya pada bulan lain. Tidak hadir kekal dikira.
//   Kehadiran %        : (Hadir + Ganti hadir) / (Hadir + Tidak hadir).
//   Belum ditanda      : kelas dalam jadual semasa yang sudah lepas tanpa tanda, sejak rekod
//                        pertama murid itu. Tidak masuk dalam peratus.
const REPORT = (() => {
  const kunci = (murid, tarikh, slot) => `${tarikh}|${murid}|${slot}`;

  // Keputusan akhir satu kelas yang tidak dihadiri. Kelas ganti boleh diganti lagi, jadi rantainya diikut.
  function hasil(r, rekod) {
    const dilihat = new Set();
    for (let k = r; ;) {
      if (k.ganti !== 'ya') return k === r ? (k.ganti === 'tidak' ? 'tidakGanti' : 'belumPutus') : 'terlepas';
      const g = rekod[kunci(k.murid, k.gantiTarikh, k.gantiSlot)];
      if (!g || g.hadir === null || dilihat.has(g)) return 'menunggu';
      if (g.hadir) return 'gantiHadir';
      dilihat.add(g);
      k = g;
    }
  }
  const peratus = k => k.hadir + k.tidak ? (k.hadir + k.gantiHadir) / (k.hadir + k.tidak) : null;

  return {
    hasil,
    // rekod: objek rekod dalam app.js. slot: kelas mingguan bagi setiap hari. hariIni 'YYYY-MM-DD', jam 'HH:MM'.
    kira({ murid, bulan, rekod, slot, hariIni, jam }) {
      const semua = Object.values(rekod).filter(r => r.murid === murid && (r.hadir !== null || r.catatan || r.modul));
      const waktu = (t, s) => s ? null : slot[new Date(t + 'T00:00:00Z').getUTCDay()].find(x => x[2] === murid) || null;
      const baris = semua.filter(r => r.tarikh.startsWith(bulan)).map(r => ({ r, kelas: waktu(r.tarikh, r.slot) }));
      const mula = semua.reduce((a, r) => r.tarikh < a ? r.tarikh : a, '9999');
      const [y, b] = bulan.split('-').map(Number);
      for (let h = 1, n = new Date(Date.UTC(y, b, 0)).getUTCDate(); h <= n; h++) {
        const t = `${bulan}-${String(h).padStart(2, '0')}`, k = waktu(t, '');
        if (!k || t < mula || t > hariIni || t === hariIni && k[1] > jam || baris.some(x => x.r.tarikh === t && !x.r.slot)) continue;
        baris.push({ r: { murid, tarikh: t, slot: '', hadir: null, hadirPada: null, catatan: '', modul: '', ganti: '' }, kelas: k });
      }
      const turutan = x => x.r.tarikh + (x.r.slot || (x.kelas || [''])[0]);
      baris.sort((a, c) => turutan(a).localeCompare(turutan(c)));

      const j = { hadir: 0, tidak: 0, reschedule: 0, gantiHadir: 0, menunggu: 0, terlepas: 0, tidakGanti: 0, belumPutus: 0, belum: 0 };
      for (const { r } of baris) {
        if (r.slot) continue;
        if (r.hadir === null) j.belum++;
        else if (r.hadir) j.hadir++;
        else { j.tidak++; j[hasil(r, rekod)]++; if (r.ganti === 'ya') j.reschedule++; }
      }
      const baca = baris.filter(x => x.r.modul).map(x => x.r);
      return { murid, ...j, peratus: peratus(j), baris, bacaMula: baca[0] || null, bacaAkhir: baca[baca.length - 1] || null };
    },
    jumlah(a) {
      const j = {};
      for (const k of ['hadir', 'tidak', 'reschedule', 'gantiHadir', 'menunggu', 'terlepas', 'tidakGanti', 'belumPutus', 'belum']) j[k] = a.reduce((n, x) => n + x[k], 0);
      return { ...j, peratus: peratus(j) };
    },
    // Bulan yang boleh dipilih, terbaru dahulu: dari rekod pertama hingga bulan ini
    bulan(rekod, kini) {
      const ada = [kini, ...Object.values(rekod).map(r => r.tarikh.slice(0, 7))].sort(), a = [];
      for (let [y, b] = ada[ada.length - 1].split('-').map(Number), t; (t = `${y}-${String(b).padStart(2, '0')}`) >= ada[0]; --b || (b = 12, y--)) a.push(t);
      return a;
    }
  };
})();
