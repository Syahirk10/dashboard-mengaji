// Membina fail Excel (.xlsx) sebenar dalam pelayar, tanpa perpustakaan luar.
// Fail .xlsx ialah zip yang mengandungi beberapa fail XML.
const EXCEL = (() => {
  const xml = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const lajur = i => (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + i % 26);
  const KEPALA = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const NS = 'http://schemas.openxmlformats.org/';

  // Gaya sel. Nombor ialah kedudukannya dalam <cellXfs> di bawah.
  const GAYA = { biasa: 0, tajuk: 1, kepala: 2, teks: 3, nombor: 4, peratus: 5, tarikh: 6, masa: 7, jumlah: 8, jumlahPeratus: 9, kecil: 10, kepalaTengah: 11, jumlahTeks: 12 };
  const xf = (font, isi, garis, format, susun = '') => `<xf numFmtId="${format}" fontId="${font}" fillId="${isi}" borderId="${garis}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyNumberFormat="1" applyAlignment="1"><alignment vertical="top" ${susun}/></xf>`;
  const STYLES = `${KEPALA}<styleSheet xmlns="${NS}spreadsheetml/2006/main">
<numFmts count="2"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy\\ h:mm\\ AM/PM"/></numFmts>
<fonts count="5"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="16"/><color rgb="FF005A66"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><sz val="10"/><color rgb="FF48656A"/><name val="Calibri"/></font></fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF005A66"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE3F3F1"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFBCDCD9"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="13">${[
    xf(0, 0, 0, 0), xf(1, 0, 0, 0), xf(2, 2, 0, 0, 'wrapText="1"'), xf(0, 0, 1, 0, 'wrapText="1"'), xf(0, 0, 1, 1, 'horizontal="center"'), xf(0, 0, 1, 9, 'horizontal="center"'),
    xf(0, 0, 1, 164, 'horizontal="left"'), xf(0, 0, 1, 165, 'horizontal="left"'), xf(3, 3, 0, 0, 'horizontal="center"'), xf(3, 3, 0, 9, 'horizontal="center"'), xf(4, 0, 0, 0),
    xf(2, 2, 0, 0, 'horizontal="center" wrapText="1"'), xf(3, 3, 0, 0)].join('')}</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

  // Satu sel: teks, nombor, atau { n: nilai, g: gaya, f: formula }. Teks tidak pernah dibaca sebagai formula.
  const sel = (s, b, l) => {
    if (s === null || s === undefined) return '';
    const o = typeof s === 'object' ? s : { n: s }, r = `r="${lajur(l)}${b}" s="${GAYA[o.g || 'biasa']}"`;
    const f = o.f ? `<f>${xml(o.f)}</f>` : '';
    if (typeof o.n === 'number') return `<c ${r}>${f}<v>${o.n}</v></c>`;
    if (f) return `<c ${r} t="str">${f}<v>${xml(o.n)}</v></c>`;
    return o.n === '' || o.n === null || o.n === undefined ? `<c ${r}/>` : `<c ${r} t="inlineStr"><is><t xml:space="preserve">${xml(o.n)}</t></is></c>`;
  };
  // helaian: { nama, lebar: [..], baris: [[sel]], beku: bilangan baris atas yang kekal, tapis: 'A1:C9' }
  const helaianXml = h => `${KEPALA}<worksheet xmlns="${NS}spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0">${h.beku ? `<pane ySplit="${h.beku}" topLeftCell="A${h.beku + 1}" activePane="bottomLeft" state="frozen"/>` : ''}</sheetView></sheetViews>
<cols>${h.lebar.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>
<sheetData>${h.baris.map((b, i) => `<row r="${i + 1}">${b.map((s, l) => sel(s, i + 1, l)).join('')}</row>`).join('')}</sheetData>${h.tapis ? `<autoFilter ref="${h.tapis}"/>` : ''}
<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;

  /* ---------- Zip tanpa mampatan ---------- */
  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const bait = (...a) => { const d = new DataView(new ArrayBuffer(a.reduce((n, [s]) => n + s, 0))); let o = 0; for (const [s, v] of a) { s === 4 ? d.setUint32(o, v, true) : d.setUint16(o, v, true); o += s; } return new Uint8Array(d.buffer); };
  const zip = fail => {
    const isi = [], pusat = [], TARIKH = (2020 - 1980) << 9 | 1 << 5 | 1;
    let letak = 0, saizPusat = 0;
    for (const [nama, teks] of fail) {
      const n = new TextEncoder().encode(nama), d = new TextEncoder().encode(teks);
      const maklumat = [[2, 20], [2, 0x800], [2, 0], [2, 0], [2, TARIKH], [4, crc(d)], [4, d.length], [4, d.length], [2, n.length], [2, 0]];
      const atas = bait([4, 0x04034b50], ...maklumat);
      const p = bait([4, 0x02014b50], [2, 20], ...maklumat, [2, 0], [2, 0], [2, 0], [4, 0], [4, letak]);
      isi.push(atas, n, d); pusat.push(p, n);
      letak += atas.length + n.length + d.length; saizPusat += p.length + n.length;
    }
    return [...isi, ...pusat, bait([4, 0x06054b50], [2, 0], [2, 0], [2, fail.length], [2, fail.length], [4, saizPusat], [4, letak], [2, 0])];
  };

  const JENIS = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  return {
    lajur,
    // 'YYYY-MM-DD' dan Date (waktu peranti) kepada nombor tarikh Excel
    tarikh: t => Date.parse(t + 'T00:00:00Z') / 864e5 + 25569,
    masa: d => (d.getTime() - d.getTimezoneOffset() * 60e3) / 864e5 + 25569,
    bina(helaian) {
      const R = NS + 'officeDocument/2006/relationships', P = NS + 'package/2006/';
      const nama = h => `'${h.nama.replace(/'/g, "''")}'`, ada = helaian.map((h, i) => [h, i]).filter(([h]) => h.tapis);
      return new Blob(zip([
        ['[Content_Types].xml', `${KEPALA}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${JENIS}.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${helaian.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
        ['_rels/.rels', `${KEPALA}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
        ['xl/workbook.xml', `${KEPALA}<workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${R}"><sheets>${helaian.map((h, i) => `<sheet name="${xml(h.nama)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>${ada.length ? `<definedNames>${ada.map(([h, i]) => `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">${xml(nama(h))}!${h.tapis.replace(/([A-Z]+)(\d+)/g, '$$$1$$$2')}</definedName>`).join('')}</definedNames>` : ''}</workbook>`],
        ['xl/_rels/workbook.xml.rels', `${KEPALA}<Relationships xmlns="${P}relationships">${helaian.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId0" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
        ['xl/styles.xml', STYLES],
        ...helaian.map((h, i) => [`xl/worksheets/sheet${i + 1}.xml`, helaianXml(h)])
      ]), { type: JENIS });
    },
    muatTurun(blob, nama) {
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: nama });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60e3);
    }
  };
})();
