// Menukar kelas mingguan kepada fail kalendar (.ics) untuk iPhone, Android dan komputer.
// Waktu kelas sentiasa waktu Malaysia (UTC+8), walaupun telefon berada di zon masa lain.
const KALENDAR = (() => {
  const HARI_ICS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  const MALAYSIA = 8 * 3600e3;
  const teks = s => String(s).replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
  const padat = d => d.toISOString().replace(/[-:]|\.\d+/g, '');

  // Satu baris .ics tidak boleh melebihi 75 bait. Baki disambung pada baris yang bermula dengan ruang.
  const lipat = baris => {
    let hasil = '', bait = 0;
    for (const c of baris) {
      const n = new TextEncoder().encode(c).length;
      if (bait + n > 74) { hasil += '\r\n '; bait = 1; }
      hasil += c; bait += n;
    }
    return hasil;
  };

  // Tarikh kelas yang akan datang, sebagai YYYYMMDD
  const tarikhMula = (hari, mula, kini) => {
    const d = new Date(kini.getTime() + MALAYSIA);
    let beza = (hari - d.getUTCDay() + 7) % 7;
    if (!beza && d.toISOString().slice(11, 16) >= mula) beza = 7;
    d.setUTCDate(d.getUTCDate() + beza);
    return padat(d).slice(0, 8);
  };

  return {
    // kelas: [{ id, hari, mula, tamat, nama }], minit: peringatan sebelum kelas
    // UID kekal sama bagi setiap kelas supaya aplikasi kalendar boleh mengenali kelas yang ditambah semula.
    bina(kelas, minit, kini = new Date()) {
      const waktu = (tarikh, t) => `;TZID=Asia/Kuala_Lumpur:${tarikh}T${t.replace(':', '')}00`;
      return [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dashboard Mengaji//MS', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
        'BEGIN:VTIMEZONE', 'TZID:Asia/Kuala_Lumpur', 'BEGIN:STANDARD', 'DTSTART:19820101T000000',
        'TZOFFSETFROM:+0800', 'TZOFFSETTO:+0800', 'TZNAME:+08', 'END:STANDARD', 'END:VTIMEZONE',
        ...kelas.flatMap(k => {
          const tarikh = tarikhMula(k.hari, k.mula, kini);
          return [
            'BEGIN:VEVENT', `UID:kelas-${k.id}@dashboard-mengaji`, `DTSTAMP:${padat(kini)}`,
            `SEQUENCE:${Math.floor(kini.getTime() / 60e3)}`,
            'DTSTART' + waktu(tarikh, k.mula), 'DTEND' + waktu(tarikh, k.tamat),
            `RRULE:FREQ=WEEKLY;BYDAY=${HARI_ICS[k.hari]}`, `SUMMARY:Mengaji: ${teks(k.nama)}`,
            'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:Mengaji: ${teks(k.nama)}`, `TRIGGER:-PT${minit}M`, 'END:VALARM',
            'END:VEVENT'
          ];
        }),
        'END:VCALENDAR'
      ].map(lipat).join('\r\n') + '\r\n';
    }
  };
})();
