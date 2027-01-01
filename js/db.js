// Semua komunikasi dengan Supabase. Halaman dilukis dalam js/app.js.
const DB = (() => {
  const url = typeof SUPABASE_URL === 'string' ? SUPABASE_URL.trim() : '';
  const kunci = typeof SUPABASE_KEY === 'string' ? SUPABASE_KEY.trim() : '';
  if (!url && !kunci) return { aktif: false };

  let klien, ralatMula = '';
  if (kunci.startsWith('sb_secret_')) ralatMula = 'js/config.js mengandungi secret key. Buang segera, tukar kunci itu dalam Supabase, dan guna publishable key.';
  else if (!url || !kunci) ralatMula = 'js/config.js belum lengkap. Isi SUPABASE_URL dan SUPABASE_KEY.';
  else {
    try { klien = supabase.createClient(url, kunci); }
    catch { ralatMula = 'SUPABASE_URL dalam js/config.js tidak sah. Contoh yang betul: https://abcdefgh.supabase.co'; }
  }

  // Ralat Supabase ditukar kepada ayat yang boleh difahami guru
  const ayat = e => {
    if (e.code === '23505' && /rekod_ganti_waktu/.test(e.message)) return 'Ada kelas lain waktu ini. Pilih waktu lain.';
    if (e.code === '23505') return /nama/.test(e.message) ? 'Nama itu sudah ada dalam senarai murid.' : 'Murid ini sudah ada kelas pada hari itu.';
    if (e.code === '23514') return 'Maklumat itu tidak sah. Semak nama, waktu, muka surat atau panjang catatan.';
    if (e.code === '23503') return 'Murid itu sudah dipadam. Muat semula halaman.';
    if (e.code === '42501' || e.code === 'KOSONG' || /^PGRST30/.test(e.code || '')) return 'Perubahan tidak disimpan. Log masuk semula sebagai guru, atau muat semula halaman.';
    if (e.code === 'PGRST205') return 'Jadual data belum disediakan. Jalankan database/1-sediakan.sql dalam Supabase.';
    if (e.code === '42703' || e.code === 'PGRST204') return 'Ruangan baharu belum disediakan. Jalankan database/3-muka-surat.sql, database/4-catatan.sql dan database/5-ganti.sql dalam Supabase.';
    return 'Pangkalan data tidak dapat dihubungi. Semak internet, atau buka Supabase untuk melihat sama ada projek sedang dijeda.';
  };
  const semak = ({ data, error }) => {
    if (error) throw Object.assign(new Error(ayat(error)), { asal: error });
    return data;
  };
  // Perubahan yang ditolak peraturan akses memulangkan 0 baris tanpa ralat, jadi kiraan disemak
  const mestiAda = hasil => {
    const data = semak(hasil);
    if (!data.length) throw new Error(ayat({ code: 'KOSONG' }));
    return data;
  };
  const jam = t => t.slice(0, 5);
  // Supabase memulangkan paling banyak 1000 baris sekali, jadi rekod dibaca sehingga habis supaya report bulan lama lengkap
  const semuaRekod = async () => {
    const data = [];
    for (;;) {
      const a = semak(await klien.from('rekod').select('murid_id,tarikh,slot,hadir,hadir_pada,catatan,catatan_pada,modul,tahap,muka,ganti,ganti_tarikh,ganti_slot')
        .order('tarikh', { ascending: false }).order('murid_id').order('slot').range(data.length, data.length + 999));
      data.push(...a);
      if (a.length < 1000) return { data };
    }
  };

  return {
    aktif: true,
    ralatMula,

    // Pulangkan { guru, murid, jadual, rekod }. Tahap dan rekod kosong untuk pelawat.
    // Tahap ialah tetapan lama, digunakan hanya sehingga murid ada rekod muka surat.
    async muat() {
      const { data: { session } } = await klien.auth.getSession();
      const guru = !!session && semak(await klien.from('guru').select('user_id')).length > 0;
      const [murid, jadual, tahap, rekod] = (await Promise.all([
        klien.from('murid').select('id,nama,warna').order('id'),
        klien.from('jadual').select('id,murid_id,hari,mula,tamat').order('mula'),
        guru ? klien.from('tahap').select('murid_id,modul,tahap').in('modul', ['iqra', 'quran']) : { data: [] },
        guru ? semuaRekod() : { data: [] }
      ])).map(semak);
      const ikut = new Map(tahap.map(t => [t.murid_id, t]));
      return {
        guru,
        murid: murid.map(m => ({ id: String(m.id), nama: m.nama, warna: m.warna, modul: ikut.get(m.id)?.modul || '', tahap: ikut.get(m.id)?.tahap || 0 })),
        jadual: jadual.map(j => ({ id: String(j.id), murid: String(j.murid_id), hari: j.hari, mula: jam(j.mula), tamat: jam(j.tamat) })),
        rekod: rekod.map(r => ({ murid: String(r.murid_id), tarikh: r.tarikh, slot: r.slot, hadir: r.hadir, hadirPada: r.hadir_pada, catatan: r.catatan, catatanPada: r.catatan_pada, modul: r.modul, tahap: r.tahap, muka: r.muka,
          ganti: r.ganti, gantiTarikh: r.ganti_tarikh, gantiSlot: r.ganti_slot }))
      };
    },

    async masuk(email, password) {
      const { error } = await klien.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.code === 'invalid_credentials' ? 'Emel atau kata laluan salah.'
        : error.code === 'email_not_confirmed' ? 'Emel akaun ini belum disahkan dalam Supabase.' : ayat(error));
      const { data, error: ralat } = await klien.from('guru').select('user_id');
      if (ralat || !data.length) {
        await klien.auth.signOut({ scope: 'local' });
        throw new Error(ralat ? ayat(ralat) : 'Akaun ini belum didaftarkan sebagai guru. Jalankan database/2-daftar-guru.sql dalam Supabase.');
      }
    },
    keluar: () => klien.auth.signOut({ scope: 'local' }),

    async simpanMurid(id, m) {
      mestiAda(id ? await klien.from('murid').update(m).eq('id', id).select('id') : await klien.from('murid').insert(m).select('id'));
    },
    async padamMurid(id) { mestiAda(await klien.from('murid').delete().eq('id', id).select('id')); },
    async simpanKelas(id, k) {
      const baris = { murid_id: k.murid, hari: k.hari, mula: k.mula, tamat: k.tamat };
      mestiAda(id ? await klien.from('jadual').update(baris).eq('id', id).select('id') : await klien.from('jadual').insert(baris).select('id'));
    },
    async padamKelas(id) { mestiAda(await klien.from('jadual').delete().eq('id', id).select('id')); },
    // hadir: true, false (tidak hadir) atau null (belum ditanda)
    // r.slot kosong untuk kelas mingguan, atau waktu mula untuk kelas ganti
    async simpanRekod(r) {
      const { murid, tarikh, slot } = r;
      if (r.hadir !== null || r.catatan || r.modul) mestiAda(await klien.from('rekod').upsert({
        murid_id: murid, tarikh, slot, hadir: r.hadir, hadir_pada: r.hadirPada, catatan: r.catatan, catatan_pada: r.catatanPada,
        modul: r.modul, tahap: r.tahap, muka: r.muka, ganti: r.ganti, ganti_tarikh: r.gantiTarikh, ganti_slot: r.gantiSlot
      }).select('murid_id'));
      else mestiAda(await klien.from('rekod').delete().eq('murid_id', murid).eq('tarikh', tarikh).eq('slot', slot).select('murid_id'));
    }
  };
})();
