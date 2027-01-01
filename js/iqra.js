// ============================================================
//  MODUL IQRA 1 HINGGA 6: latihan membaca untuk kelas 15 minit.
//  Tiada login dan tiada data murid digunakan di sini.
//
//  Ini latihan asli yang mengikut kemahiran setiap jilid. Ia BUKAN
//  salinan buku Iqra, dan pelajarannya tidak mengikut muka surat buku.
//
//  UBAH LATIHAN: cari jilid dan pelajarannya dalam IQRA di bawah.
//    nama   : tajuk pelajaran
//    ajar   : panduan ringkas untuk ustazah
//    baris  : setiap '...' ialah satu baris, dan | memisahkan kotak
//
//  Semua perkataan dan ayat (selain latihan huruf) diambil daripada teks
//  Al-Quran Rasm Uthmani, Tanzil Project, https://tanzil.net (CC BY 3.0).
// ============================================================
const IQRA = (() => {

const A = '\u064E', I = '\u0650', U = '\u064F', AN = '\u064B', IN = '\u064D', UN = '\u064C', MATI = '\u0652';
// Letak satu baris pada setiap huruf: harakat('ا ب', A) menjadi 'اَ بَ'
const harakat = (t, b) => t.replace(/[\u0621-\u064A]/g, h => h + b);
const atas = (...baris) => baris.map(t => harakat(t, A));
// Satu huruf dengan beberapa baris, contohnya بَ بِ بُ
const ragam = (huruf, ...b) => huruf.split(' ').map(h => b.map(x => h + x).join(' ')).join(' | ');
// Bentuk huruf di awal, tengah dan hujung perkataan
const bentuk = huruf => huruf.split(' ').map(h => `${h + A} ${h + A}ـ ـ${h + A}ـ ـ${h + A}`).join(' | ');

const JILID = [
  { kemahiran: 'Huruf tunggal baris atas', warna: '#ff9fb4', sedia: 'Murid boleh membaca semua huruf berbaris atas tanpa dibantu dan tanpa memanjangkannya.', pelajaran: [
    { nama: 'Alif, Ba, Ta', ajar: 'Sebut terus a, ba, ta. Setiap huruf dibaca pendek, satu ketukan.', baris: atas('ا | ب | ت', 'ا ب | ب ا | ا ت', 'ت ا | ب ت | ت ب', 'ا ب ت | ت ب ا', 'ب ا ت | ت ا ب') },
    { nama: 'Tsa, Jim, Ha', ajar: 'Tsa: hujung lidah di hujung gigi atas. Ha keluar dari tengah kerongkong, tanpa titik.', baris: atas('ث | ج | ح', 'ث ج | ج ح | ح ث', 'ا ث | ب ج | ت ح', 'ج ا ث | ح ب ت', 'ث ت ح | ج ح ب') },
    { nama: 'Kha, Dal, Dzal', ajar: 'Bezakan kha yang ada titik di atas dengan ha. Dal tiada titik, dzal ada satu titik.', baris: atas('خ | د | ذ', 'خ د | د ذ | ذ خ', 'ح خ | ج خ | ا د', 'خ ب ا | ذ ت د', 'ج ح خ | د ا ذ') },
    { nama: 'Ra, Zai, Sin', ajar: 'Ra dibaca tebal apabila berbaris atas. Zai berdesing seperti z, sin berdesir seperti s.', baris: atas('ر | ز | س', 'ر ز | ز س | س ر', 'د ر | ذ ز | ث س', 'ر ا س | ز ج ر', 'س ح ر | د ر س') },
    { nama: 'Syin, Shad, Dhad', ajar: 'Shad dan dhad dibaca tebal. Dhad: tepi lidah bertemu geraham atas.', baris: atas('ش | ص | ض', 'ش س | ص ض | ض ش', 'س ص | د ض | ش ص', 'ش ر ح | ص ب ر', 'ض ر ب | ح ض ر') },
    { nama: 'Tha, Zha, Ain', ajar: 'Tha dan zha dibaca tebal. Ain keluar dari tengah kerongkong, jangan dibaca a biasa.', baris: atas('ط | ظ | ع', 'ط ظ | ظ ع | ع ط', 'ت ط | ذ ظ | ا ع', 'ط ب ع | ع ر ض', 'ظ ع ط | ع ص ر') },
    { nama: 'Ghain, Fa, Qaf', ajar: 'Ghain ada satu titik. Fa satu titik di atas, qaf dua titik dan dibaca tebal.', baris: atas('غ | ف | ق', 'غ ف | ف ق | ق غ', 'ع غ | خ غ | خ ق', 'ف ت ح | ق ر ا', 'غ ف ر | ط ف ق') },
    { nama: 'Kaf, Lam, Mim', ajar: 'Kaf lebih ringan daripada qaf. Bibir dirapatkan untuk mim.', baris: atas('ك | ل | م', 'ك ل | ل م | م ك', 'ق ك | ا ل | ب م', 'ك ت ب | م ل ك', 'ع م ل | ك م ل') },
    { nama: 'Nun, Wau, Ha', ajar: 'Ha ini ringan dan keluar dari pangkal kerongkong. Bandingkan dengan ha dalam pelajaran 2.', baris: atas('ن | و | ه', 'ن و | و ه | ه ن', 'ح ه | م ن | ف و', 'ن ز ل | و ج د', 'ذ ه ب | ه ل ك') },
    { nama: 'Hamzah, Ya', ajar: 'Hamzah dibaca sama seperti alif berbaris: a. Ya ada dua titik di bawah.', baris: atas('ء | ي', 'ء ي | ي ء | ا ء', 'ب ي | ن ي | و ي', 'ي د ك | ب د ء', 'ق ر ء | ي ه ب') },
    { nama: 'Huruf yang hampir sama', ajar: 'Baca sepasang demi sepasang. Ulang pasangan yang masih tertukar.', baris: atas('ا ع | ع ا', 'ح ه | ه ح | ح خ', 'ت ط | د ض | ك ق', 'ث س | س ش | س ص', 'ذ ز | ز ظ | ذ ظ') },
    { nama: 'Ulang semua huruf', ajar: 'Minta murid membaca ikut susunan, kemudian tunjuk huruf secara rawak.', baris: atas('ا | ب | ت | ث | ج | ح', 'خ | د | ذ | ر | ز | س', 'ش | ص | ض | ط | ظ | ع', 'غ | ف | ق | ك | ل | م', 'ن | و | ه | ء | ي') }
  ] },
  { kemahiran: 'Huruf bersambung dan bacaan panjang', warna: '#8fd8ff', sedia: 'Murid mengenal huruf di awal, tengah dan hujung, serta membezakan bacaan pendek dan panjang.', pelajaran: [
    { nama: 'Sambungan Ba, Ta, Tsa, Nun, Ya', ajar: 'Badan huruf sama. Lihat bilangan dan tempat titik. Bentuk pertama ialah huruf tunggal.', baris: [bentuk('ب ت'), bentuk('ث ن'), bentuk('ي'), 'كَتَبَ | نَبَأَ | نَبَذَ', 'بَعَثَ | نَزَلَ | يَدَكَ'] },
    { nama: 'Sambungan Jim, Ha, Kha', ajar: 'Di hujung perkataan, ekor huruf muncul semula.', baris: [bentuk('ج ح'), bentuk('خ'), 'فَخَرَجَ | جَمَعَ | مَرَجَ', 'فَتَحَ | شَرَحَ | حَكَمَ', 'خَلَقَ | دَخَلَ | خَتَمَ'] },
    { nama: 'Sambungan Sin, Syin, Shad, Dhad', ajar: 'Kira gigi pada sin dan syin. Shad dan dhad kekal tebal.', baris: [bentuk('س ش'), bentuk('ص ض'), 'كَسَبَ | عَبَسَ | بَسَطَ', 'شَكَرَ | عَشَرَ | صَبَرَ', 'فَصَلَ | حَضَرَ | فَرَضَ'] },
    { nama: 'Sambungan Tha, Zha, Ain, Ghain', ajar: 'Bentuk ain di tengah sangat berbeza. Biar murid menjejak bentuknya dengan jari.', baris: [bentuk('ط ظ'), bentuk('ع غ'), 'طَبَعَ | فَطَرَ | بَطَنَ', 'نَظَرَ | ظَهَرَ | جَعَلَ', 'رَفَعَ | بَلَغَ | فَعَلَ'] },
    { nama: 'Sambungan Fa, Qaf, Kaf, Lam', ajar: 'Di tengah perkataan, bezakan fa dan qaf melalui titiknya sahaja.', baris: [bentuk('ف ق'), bentuk('ك ل'), 'سَلَفَ | صَرَفَ | فَقَدَرَ', 'سَبَقَ | صَدَقَ | وَقَعَ', 'تَرَكَ | مَكَرَ | لَكَ'] },
    { nama: 'Sambungan Mim, Ha', ajar: 'Ha mempunyai bentuk yang paling banyak berubah. Ulang baris pertama beberapa kali.', baris: [bentuk('م ه'), 'عَمَلَ | أَمَرَ | مَنَعَ', 'زَعَمَ | كَتَمَ | قَدَمَ', 'ذَهَبَ | هَلَكَ | وَهَنَ', 'ظَهَرَ | مَعَكَ | جَمَعَ'] },
    { nama: 'Huruf yang tidak menyambung ke kiri', ajar: 'Alif, dal, dzal, ra, zai dan wau tidak menyambung dengan huruf selepasnya. Huruf itu bermula semula dalam bentuk awal.', baris: ['اَ ـاَ | دَ ـدَ | ذَ ـذَ', 'رَ ـرَ | زَ ـزَ | وَ ـوَ', 'أَخَذَ | وَرَدَ | وَعَدَ', 'وَجَدَ | وَلَدَ | عَدَدَ', 'حَذَرَ | رَجَعَ | سَرَقَ'] },
    { nama: 'Bacaan panjang dengan alif', ajar: 'Baris atas yang diikuti alif dibaca panjang dua harakat. Bandingkan pendek dan panjang.', baris: ['بَ بَا | تَ تَا | نَ نَا', 'قَالَ | كَانَ | تَابَ', 'خَافَ | قَامَ | عَادَ', 'أَرَادَ | عَذَابَ | ثَوَابَ', 'مَاذَا | ءَادَمَ | كَمَا'] },
    { nama: 'Campuran pendek dan panjang', ajar: 'Jangan tergesa-gesa. Ketuk jari dua kali pada huruf yang panjang.', baris: ['لَنَا | لَهَا | مَعَنَا', 'أَصَابَ | أَحَاطَ | أَطَاعَ', 'تَبَارَكَ | رَمَضَانَ | هَاجَرَ', 'وَجَدَهَا | أَصَابَكَ | وَعَدَنَا'] },
    { nama: 'Alif kecil', ajar: 'Alif kecil di atas huruf juga dibaca panjang dua harakat. Ya tanpa titik di hujung tidak dibaca ya.', baris: ['هَٰذَا | وَهَٰذَا | أَهَٰذَا', 'عَلَىٰ | بَلَىٰ | مَتَىٰ', 'هَدَىٰ | أَتَىٰ | سَعَىٰ', 'نَادَىٰ | تَعَٰلَىٰ | تَبَٰرَكَ'] }
  ] },
  { kemahiran: 'Baris bawah dan baris depan', warna: '#a9e08a', sedia: 'Murid menukar antara a, i dan u dengan lancar, dan memanjangkan bacaan pada tempatnya.', pelajaran: [
    { nama: 'Baris bawah', ajar: 'Baris bawah dibaca i, pendek. Bibir ditarik seperti tersenyum.', baris: [ragam('ب ت ث', A, I), ragam('ج ح خ', A, I), ragam('د ر س', A, I), ragam('ع ف ق', A, I), ragam('ل م ن', A, I)] },
    { nama: 'Perkataan berbaris bawah', ajar: 'Lihat baris setiap huruf sebelum membaca. Jangan meneka daripada bentuk perkataan.', baris: ['بِكَ | لِمَ | مِنَ', 'عَلِمَ | عَمِلَ | سَمِعَ', 'شَهِدَ | شَرِبَ | فَرِحَ', 'حَفِظَ | رَحِمَ | أَذِنَ', 'وَسِعَ | بِيَدِكَ | قِبَلَكَ'] },
    { nama: 'Bacaan panjang dengan ya', ajar: 'Baris bawah yang diikuti ya tanpa baris dibaca panjang dua harakat.', baris: ['بِ بِي | فِ فِي | دِ دِي', 'فِيهَا | فِينَا | قِيلَ', 'دِينِ | سِينِينَ | حِينَ', 'سَبِيلِ | شَدِيدِ | بَنِينَ', 'أَخِيهِ | ءَامِنِينَ | أَبَابِيلَ'] },
    { nama: 'Baris depan', ajar: 'Baris depan dibaca u, pendek. Bibir dimuncungkan.', baris: [ragam('ب ت ك', A, I, U), ragam('ج خ د', A, I, U), ragam('ر س ص', A, I, U), ragam('ط ع ق', A, I, U), ragam('ل م ه', A, I, U)] },
    { nama: 'Perkataan berbaris depan', ajar: 'Semua tiga baris kini bercampur. Baca satu demi satu dahulu, kemudian sambungkan.', baris: ['هُوَ | وَهُوَ | فَهُوَ', 'كُتِبَ | خُلِقَ | ذُكِرَ', 'جُعِلَ | وُلِدَ | نُفِخَ', 'رُسُلُ | صُحُفِ | سُبُلَ', 'مَثَلُ | تَجِدُ | كَبُرَ'] },
    { nama: 'Bacaan panjang dengan wau', ajar: 'Baris depan yang diikuti wau tanpa baris dibaca panjang dua harakat.', baris: ['بُ بُو | نُ نُو | قُ قُو', 'دُونِ | يَقُولُ | يَكُونُ', 'أَعُوذُ | رَسُولُ | قُلُوبِ', 'ثَمُودُ | يُوسُفُ | بُيُوتِ', 'يَقُولُونَ | تَقُولُونَ | يُوقِنُونَ'] },
    { nama: 'Wau kecil dan ya kecil', ajar: 'Tanda kecil selepas ha bermaksud ha itu dibaca panjang: hu atau hi, dua harakat.', baris: ['لَهُۥ | وَلَهُۥ | مَعَهُۥ', 'خَلَقَهُۥ | جَعَلَهُۥ | مَالَهُۥ', 'بِهِۦ | وَبِهِۦ | دُونِهِۦ', 'عِبَادِهِۦ | بِيَدِهِۦ | رَسُولِهِۦ'] },
    { nama: 'Ulang a, i, u', ajar: 'Minta murid menunjukkan huruf yang panjang sebelum membaca setiap perkataan.', baris: ['ذَٰلِكَ | كَذَٰلِكَ | هَٰذِهِ', 'يَخَافُونَ | يُقِيمُونَ | خَٰلِدُونَ', 'صَٰدِقِينَ | كَٰفِرُونَ | عَٰلِمُ', 'تُرِيدُونَ | سَاهُونَ | دَاخِرِينَ'] }
  ] },
  { kemahiran: 'Tanwin, huruf mati dan qalqalah', warna: '#ffc83d', sedia: 'Murid membaca an, in, un dengan betul dan tidak menambah bunyi pada huruf mati.', pelajaran: [
    { nama: 'Dua baris atas: an', ajar: 'Dua baris atas dibaca an. Alif di hujung tidak memanjangkan bacaan apabila disambung.', baris: ['بًا | تًا | دًا | رًا', 'أَحَدًا | أَبَدًا | بَلَدًا', 'نَارًا | كِتَٰبًا | عَذَابًا', 'حِسَابًا | لِبَاسًا | نَهَارًا', 'مَثَلًا | رِجَالًا | طَعَامًا'] },
    { nama: 'Dua baris bawah: in', ajar: 'Dua baris bawah dibaca in.', baris: [ragam('ب ت د ر', IN), 'أَحَدٍ | بَلَدٍ | كَبَدٍ', 'عَظِيمٍ | أَلِيمٍ | كَرِيمٍ', 'نُوحٍ | جُوعٍ | طِينٍ', 'حِسَابٍ | عَذَابٍ | سَبِيلٍ'] },
    { nama: 'Dua baris depan: un', ajar: 'Dua baris depan dibaca un. Baris pertama melatih ketiga-tiga tanwin.', baris: [ragam('ب س م', AN, IN, UN).replace(/([بسم])\u064B/g, '$1\u064Bا'), 'أَحَدٌ | وَلَدٌ | رَجُلٌ', 'عَلِيمٌ | غَفُورٌ | سَمِيعٌ', 'رَسُولٌ | نُوحٌ | كِتَٰبٌ', 'قَدِيرٌ | بَصِيرٌ | كَرِيمٌ'] },
    { nama: 'Bunyi ai dan au', ajar: 'Baris atas bertemu ya mati dibaca ai. Baris atas bertemu wau mati dibaca au.', baris: ['بَيْ | بَوْ | لَيْ | لَوْ', 'كَيْفَ | بَيْنَ | لَيْسَ', 'يَوْمَ | سَوْفَ | فَوْقَ', 'عَلَيْهِ | إِلَيْكَ | غَيْرُ', 'خَيْرُ | قَوْمِ | رَأَيْتَ'] },
    { nama: 'Mim mati dan nun mati', ajar: 'Mim mati: bibir rapat. Nun mati di sini dibaca jelas.', baris: ['أَمْ | كَمْ | لَمْ | هُمْ', 'لَهُمْ | لَكُمْ | أَلَمْ', 'عَلَيْهِمْ | عَلَيْكُمْ | بَيْنَهُمْ', 'مِنْهُمْ | عَنْهُمْ | مِنْهَا', 'أَنْعَمْتَ | أَنْعَمْنَا | أَمْرُ'] },
    { nama: 'Qalqalah', ajar: 'Ba, jim, dal, tha dan qaf yang mati dibaca memantul. Jangan sampai berbunyi seperti ada baris.', baris: [harakat('ق ط ب ج د', MATI).replace(/ /g, ' | ').replace(/([قطبجد])\u0652/g, 'أَ$1\u0652'), 'قَبْلِ | سَبْعَ | عَبْدُ', 'قَدْ | لَقَدْ | مَدْيَنَ', 'أَجْرُ | وَجْهَ | تَجْعَلْ', 'أَقْرَبُ | خَلَقْنَا | شَطْرَ'] },
    { nama: 'Huruf mati yang lain', ajar: 'Huruf ini tidak memantul. Tahan sekejap, kemudian terus ke huruf seterusnya.', baris: ['أَسْ | أَفْ | أَعْ | أَحْ', 'بَعْدِ | نَعْبُدُ | يَعْلَمُ', 'نَحْنُ | أَحْسَنُ | تَحْتِهَا', 'أَكْثَرَ | أَكْبَرُ | ذِكْرِ', 'يُؤْمِنُ | بِئْسَ | كَانَتْ'] },
    { nama: 'Ulang Iqra 4', ajar: 'Minta murid menyebut tanda yang dilihat: tanwin, huruf mati atau qalqalah.', baris: ['خَيْرٌ | قَوْمٌ | يَوْمٍ', 'صَدْرَكَ | ذِكْرَكَ | قَبْلِكَ', 'يَخْرُجُ | يَجْعَلُ | يَبْعَثُ', 'خَلَقْنَٰكُمْ | أَرْسَلْنَٰكَ | أَعْمَٰلَهُمْ'] }
  ] },
  { kemahiran: 'Alif lam, tasydid dan mad', warna: '#cdb6ff', sedia: 'Murid menekan huruf bertasydid, mendengungkan nun dan mim bertasydid, dan berhenti dengan betul.', pelajaran: [
    { nama: 'Alif lam yang dibaca jelas', ajar: 'Lam ada tanda mati, jadi ia dibaca: al. Ini alif lam qamariyah.', baris: ['ٱلْحَمْدُ | ٱلْقَمَرُ | ٱلْكِتَٰبُ', 'ٱلْأَرْضِ | ٱلْقَوْمِ | ٱلْفَلَقِ', 'ٱلْعَزِيزُ | ٱلْحَكِيمُ | ٱلْعَلِيمُ', 'ٱلْعَٰلَمِينَ | ٱلْمُؤْمِنِينَ | ٱلْيَوْمَ'] },
    { nama: 'Tasydid', ajar: 'Huruf bertasydid ditekan: seolah-olah ada dua huruf, yang pertama mati.', baris: ['رَبِّ | رَبَّنَا | رَبُّكَ', 'كُلُّ | كُلِّ | لَعَلَّكُمْ', 'كَلَّا | إِلَّا | حَقًّا', 'كَذَّبَ | قَدَّمَتْ | يُحِبُّ', 'يَتَّقُونَ | تَتَّقُونَ | أَيَّامٍ'] },
    { nama: 'Nun dan mim bertasydid', ajar: 'Dengungkan dua harakat sebelum pergi ke huruf seterusnya.', baris: ['إِنَّ | أَنَّ | ثُمَّ', 'إِنَّا | كُنَّا | ءَامَنَّا', 'إِنَّهُمْ | إِنَّكَ | أَنَّهُمْ', 'فَلَمَّا | مِمَّا | عَمَّ', 'أُمَّةٍ | جَهَنَّمَ | جَنَّٰتِ'] },
    { nama: 'Alif lam yang tidak dibaca', ajar: 'Lam tiada tanda, dan huruf selepasnya bertasydid. Terus ke huruf itu. Ini alif lam syamsiyah.', baris: ['ٱلنَّاسِ | ٱلنُّورِ | ٱلنَّارِ', 'ٱلرَّحِيمِ | ٱلرَّحْمَٰنِ | ٱلرَّسُولُ', 'ٱلشَّمْسَ | ٱلسَّمِيعُ | ٱلصَّٰبِرِينَ', 'ٱلدِّينِ | ٱلظَّٰلِمِينَ | ٱلطَّارِقُ'] },
    { nama: 'Menyebut nama Allah', ajar: 'Lam dibaca tebal selepas baris atas atau depan, dan nipis selepas baris bawah.', baris: ['ٱللَّهُ | ٱللَّهَ', 'هُوَ ٱللَّهُ | رَسُولُ ٱللَّهِ', 'نَصْرُ ٱللَّهِ | مِنَ ٱللَّهِ', 'لِلَّهِ | بِٱللَّهِ', 'بِسْمِ ٱللَّهِ | دِينِ ٱللَّهِ'] },
    { nama: 'Alif yang tidak dibaca', ajar: 'Bulatan kecil di atas huruf bermaksud huruf itu tidak dibaca. Di sini, alif selepas wau tidak dibaca.', baris: ['قَالُوا۟ | كَانُوا۟ | تَابُوا۟', 'ءَامَنُوا۟ | كَفَرُوا۟ | صَبَرُوا۟', 'وَعَمِلُوا۟ | كُلُوا۟ | تَقُولُوا۟'] },
    { nama: 'Mad dengan tanda layar', ajar: 'Tanda seperti ombak bermaksud lebih panjang. Di sini huruf mad bertemu hamzah dalam satu perkataan: 4 atau 5 harakat.', baris: ['جَآءَ | شَآءَ | سُوٓءَ', 'ٱلسَّمَآءِ | مَآءً | يَشَآءُ', 'أُو۟لَٰٓئِكَ | ٱلْمَلَٰٓئِكَةُ | جَآءَهُمْ', 'سَوَآءٌ | أَوْلِيَآءَ | يَتَسَآءَلُونَ'] },
    { nama: 'Lam dan ra selepas nun mati atau tanwin', ajar: 'Nun terus masuk ke lam atau ra tanpa dengung. Contohnya mir-rabbika.', baris: ['مِن رَّبِّكَ | مِن رَّبِّهِمْ', 'غَفُورٌ رَّحِيمٌ | رَءُوفٌ رَّحِيمٌ', 'فَإِن لَّمْ | أَن لَّا', 'خَيْرٌ لَّكُمْ | يَكُن لَّهُۥ'] },
    { nama: 'Cara berhenti di hujung', ajar: 'Baca seolah-olah selepas perkataan ini kita berhenti. Huruf akhir dimatikan. Baris 3: dua baris atas menjadi a panjang. Baris 4: ta marbutah menjadi ha.', baris: ['نَسْتَعِينُ | ٱلْعَٰلَمِينَ', 'ٱلْفَلَقِ | أَحَدٌ | ٱلصَّمَدُ', 'أَفْوَاجًا | لِبَاسًا | حِسَابًا', 'ٱلْقِيَٰمَةِ | ٱلْجَنَّةِ | حَسَنَةٌ'] }
  ] },
  { kemahiran: 'Hukum nun mati, waqaf dan ayat', warna: '#ffb27a', sedia: 'Murid membaca satu surah pendek dengan dengung dan tempat berhenti yang betul. Sedia untuk Al-Quran.', pelajaran: [
    { nama: 'Masuk dengan dengung', ajar: 'Nun mati atau tanwin bertemu ya, nun, mim atau wau: masuk ke huruf itu dengan dengung dua harakat. Ini idgham maal ghunnah.', baris: ['مَن يَقُولُ | خَيْرًا يَرَهُۥ', 'مِن نُّطْفَةٍ | مِن نَّارٍ', 'نَذِيرٌ مُّبِينٌ | صِرَٰطٍ مُّسْتَقِيمٍ', 'مِن وَلِىٍّ | إِلَٰهٌ وَٰحِدٌ'] },
    { nama: 'Nun bertukar menjadi mim', ajar: 'Nun mati atau tanwin bertemu ba: dibaca mim dengan dengung. Lihat mim kecil pada teks. Ini iqlab.', baris: ['مِنۢ بَعْدِ | مِنۢ بَيْنِ', 'سَمِيعٌۢ بَصِيرٌ | خَبِيرٌۢ بِمَا', 'عَلِيمٌۢ بِذَاتِ | جَزَآءًۢ بِمَا'] },
    { nama: 'Nun disamarkan, bahagian 1', ajar: 'Bunyi nun disembunyikan dengan dengung dua harakat, sambil lidah bersedia untuk huruf selepasnya. Ini ikhfa.', baris: ['مِن تَحْتِهَا | مِن ثَمَرَةٍ', 'مَن جَآءَ | خَلْقٍ جَدِيدٍ', 'مِن دُونِ | مِن ذَٰلِكَ', 'مَن زَكَّىٰهَا | عَن سَبِيلِ', 'إِن شَآءَ | عَذَابٌ شَدِيدٌ'] },
    { nama: 'Nun disamarkan, bahagian 2', ajar: 'Sama seperti tadi. Apabila huruf selepasnya tebal, dengungnya turut tebal.', baris: ['عَمَلًا صَٰلِحًا | وَمَن ضَلَّ', 'مِن طِينٍ | مَن ظَلَمَ', 'مِن فَضْلِهِۦ | كُن فَيَكُونُ', 'مِن قَبْلُ | شَىْءٍ قَدِيرٌ', 'مَن كَانَ | وَرِزْقٌ كَرِيمٌ'] },
    { nama: 'Mim mati bertemu mim dan ba', ajar: 'Mim bertemu mim: masukkan dengan dengung. Mim bertemu ba: samarkan dengan dengung, bibir rapat ringan.', baris: ['لَهُم مَّا | لَكُم مَّا', 'لَهُم مَّغْفِرَةٌ | قُلُوبِهِم مَّرَضٌ', 'لَكُم بِهِۦ | كُنتُم بِهِۦ', 'تَرْمِيهِم بِحِجَارَةٍ | رَبَّهُم بِهِمْ'] },
    { nama: 'Mad enam harakat', ajar: 'Huruf mad dengan tanda layar bertemu huruf bertasydid: panjangkan enam harakat, kemudian tekan.', baris: ['ٱلْحَآقَّةُ | ٱلطَّآمَّةُ | ٱلصَّآخَّةُ', 'دَآبَّةٍ | كَآفَّةً | حَآجَّكَ', 'وَلَا ٱلضَّآلِّينَ'] },
    { nama: 'Tanda waqaf', ajar: 'Kenalkan setiap tanda dan maksudnya. Bentuk dan set tanda boleh berbeza sedikit antara mushaf.', waqaf: [
      ['\u06D8', 'Mesti berhenti'], ['\u06D7', 'Boleh sambung, berhenti lebih baik'], ['\u06DA', 'Boleh berhenti atau sambung'],
      ['\u06D6', 'Boleh berhenti, sambung lebih baik'], ['\u06D9', 'Jangan berhenti'], ['\u06DB', 'Berhenti pada satu tempat sahaja daripada dua']] , baris: [] },
    { nama: 'Huruf pembuka surah', ajar: 'Sebut nama hurufnya. Contohnya alif, lam, mim. Huruf dengan tanda layar dibaca enam harakat, kecuali ain yang boleh empat atau enam.', baris: ['الٓمٓ | الٓر | حمٓ', 'طه | يسٓ | طسٓ', 'صٓ | قٓ | نٓ', 'الٓمٓصٓ | الٓمٓر', 'طسٓمٓ | كٓهيعٓصٓ'] },
    { nama: 'Surah Al-Ikhlas', ajar: 'Mulakan dengan taawuz dan basmalah. Berhenti di hujung setiap ayat, dan pantulkan dal. Mim kecil di hujung ayat terakhir hanya dibaca jika disambung terus dengan basmalah surah berikutnya.', baris: ['بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 'قُلْ هُوَ ٱللَّهُ أَحَدٌ', 'ٱللَّهُ ٱلصَّمَدُ', 'لَمْ يَلِدْ وَلَمْ يُولَدْ', 'وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ'] },
    { nama: 'Surah Al-Kauthar', ajar: 'Dengungkan nun bertasydid. Innaa pada ayat pertama dipanjangkan 4 atau 5 harakat. Syaniaka pada ayat ketiga hanya dua harakat.', baris: ['بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 'إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ', 'فَصَلِّ لِرَبِّكَ وَٱنْحَرْ', 'إِنَّ شَانِئَكَ هُوَ ٱلْأَبْتَرُ'] }
  ] }
];

/* ---------- Paparan ---------- */
const $ = id => document.getElementById(id);
const SAIZ = ['Biasa', 'Besar', 'Sangat besar'];
let saiz = 0, j = 0, p = 0;

// Senarai enam jilid
function senarai() {
  $('modul-isi').innerHTML = `<ul class="jilid">${JILID.map((x, i) => `<li><a href="#modul-${i + 1}-1" style="--c:${x.warna}">
    <span class="kulit"><b>Iqra ${i + 1}</b><i class="ar" lang="ar" dir="rtl" aria-hidden="true">${['بَ', 'كَتَبَ', 'هُوَ', 'أَحَدٌ', 'رَبِّ', 'مِنۢ بَعْدِ'][i]}</i></span>
    <strong>${x.kemahiran}</strong><small>${x.pelajaran.length} pelajaran</small></a></li>`).join('')}</ul>
    <p class="nota-iqra">Ini latihan tambahan yang mengikut kemahiran setiap jilid, bukan salinan buku Iqra. Nombor pelajaran di sini tidak sama dengan muka surat buku. Untuk <b>Set bacaan</b>, gunakan muka surat dalam buku murid.</p>`;
}

const pautan = (a, b) => b >= 0 && b < JILID[a].pelajaran.length ? [a, b] : b < 0 ? a > 0 ? [a - 1, JILID[a - 1].pelajaran.length - 1] : null : a < 5 ? [a + 1, 0] : null;
const ke = (x, kelas, teks) => x ? `<a class="${kelas}" href="#modul-${x[0] + 1}-${x[1] + 1}">${teks}${x[0] === j ? '' : ` Iqra ${x[0] + 1}`}</a>` : '<span></span>';
const jubin = t => `<button type="button" class="ar" lang="ar" dir="rtl" aria-pressed="false">${t}</button>`;

function buka(jilid, pelajaran) {
  j = Math.min(Math.max(Math.trunc(+jilid) || 1, 1), 6) - 1;
  const x = JILID[j];
  p = Math.min(Math.max(Math.trunc(+pelajaran) || 1, 1), x.pelajaran.length) - 1;
  const y = x.pelajaran[p], akhir = p === x.pelajaran.length - 1;
  $('modul-isi').innerHTML = `<div class="baca" style="--c:${x.warna}">
    <div class="alat"><a class="kedua" href="#modul">Semua Iqra</a>
      <label for="iq-pilih">Pelajaran</label><select id="iq-pilih">${x.pelajaran.map((z, i) => `<option value="${i + 1}"${i === p ? ' selected' : ''}>${i + 1}. ${z.nama}</option>`).join('')}</select>
      <button type="button" class="kedua" id="iq-saiz"></button></div>
    <h2 id="iq-tajuk" tabindex="-1">${y.nama}</h2>
    <p class="bilangan">Iqra ${j + 1}, pelajaran ${p + 1} daripada ${x.pelajaran.length}</p>
    <div class="helaian" id="iq-helaian">${y.waqaf ? `<dl class="waqaf">${y.waqaf.map(([t, m]) => `<div><dt class="ar" lang="ar" dir="rtl">ـ${t}</dt><dd>${m}</dd></div>`).join('')}</dl>` : y.baris.map(b => `<div class="larik" dir="rtl">${b.split(' | ').map(jubin).join('')}</div>`).join('')}</div>
    <div class="ajar"><h3>Panduan ustazah</h3><p>${y.ajar}</p>${akhir ? `<p><b>Sedia naik ${j < 5 ? 'Iqra ' + (j + 2) : 'Al-Quran'}?</b> ${x.sedia}</p>` : ''}</div>
    <div class="lompat" role="navigation" aria-label="Tukar pelajaran">${ke(pautan(j, p - 1), 'kedua', 'Sebelum')}${ke(pautan(j, p + 1), 'utama', 'Seterusnya')}</div></div>`;
  tulisSaiz();
}
function tulisSaiz() {
  $('iq-saiz').textContent = 'Tulisan: ' + SAIZ[saiz];
  $('iq-helaian').dataset.saiz = saiz;
}
document.addEventListener('change', e => { if (e.target.id === 'iq-pilih') location.hash = `modul-${j + 1}-${e.target.value}`; });
document.addEventListener('click', e => {
  const b = e.target.closest('#modul-isi button');
  if (!b) return;
  if (b.id === 'iq-saiz') { saiz = (saiz + 1) % SAIZ.length; return tulisSaiz(); }
  // Ketuk satu kotak untuk menunjukkan tempat yang sedang dibaca
  const hidup = b.getAttribute('aria-pressed') === 'true';
  for (const x of document.querySelectorAll('#iq-helaian [aria-pressed=true]')) x.setAttribute('aria-pressed', false);
  b.setAttribute('aria-pressed', !hidup);
});

return { senarai, buka, JILID };
})();
