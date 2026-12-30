// Membuat file contoh untuk tes parser. Dijalankan: node scripts/make-fixtures.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import JSZip from "jszip";

const root = dirname(fileURLToPath(import.meta.url));
const fixturesDir = join(root, "..", "tests", "fixtures");
mkdirSync(fixturesDir, { recursive: true });

function write(name, content) {
  writeFileSync(join(fixturesDir, name), content, "utf8");
  console.log(`created: ${name}`);
}

function writeBuf(name, buf) {
  writeFileSync(join(fixturesDir, name), buf);
  console.log(`created: ${name} (${buf.length} bytes)`);
}

// Kosong: hanya whitespace
write("kosong.txt", "   \n\n  \n");

// Teks biasa: 5 paragraf
write(
  "contoh.txt",
  `Ini paragraf pertama tentang pembelajaran sejarah.

Ini paragraf kedua yang meneruskan pembahasan topik utama.

Ini paragraf ketiga tentang pentingnya memahami konteks.

Ini paragraf keempat berisi contoh konkret.

Ini paragraf kelima sebagai penutup.`
);

// Markdown: 3 heading
write(
  "contoh.md",
  `# Sejarah Nusantara

Isi bagian pertama tentang kerajaan-kerajaan kuno.

## Kerajaan Sriwijaya

Isi tentang Sriwijaya sebagai kekuatan maritim.

## Kerajaan Majapahit

Isi tentang Majapahit dan keemasannya.`
);

// Python: 65 baris kode
const pyLines = Array.from(
  { length: 65 },
  (_, i) => `def fungsi_${i}(x):\n    return x + ${i}`
).join("\n\n");
write("contoh.py", pyLines);

// PDF palsu: teks biasa dengan ekstensi .pdf (harus ditolak FILE_CORRUPT)
write("rusak.pdf", "Ini bukan PDF sungguhan.\nHanya teks biasa.\n");

// --- DOCX: minimal valid, heading + paragraf ---
{
  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`
  );
  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );
  zip.file(
    "word/styles.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/></w:style>
</w:styles>`
  );
  zip.file(
    "word/document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Bab Satu</w:t></w:r></w:p>
    <w:p><w:r><w:t>Isi bab satu yang menjelaskan dasar teori.</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>Sub Bab</w:t></w:r></w:p>
    <w:p><w:r><w:t>Isi sub bab yang lebih rinci.</w:t></w:r></w:p>
  </w:body>
</w:document>`
  );
  const buf = await zip.generateAsync({ type: "nodebuffer" });
  writeBuf("contoh.docx", buf);
}

// --- PPTX: 3 slide; urutan sldIdLst sengaja berbeda dari nama file ---
{
  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
</Types>`
  );
  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`
  );
  // sldIdLst order: slide2 -> slide3 -> slide1 (berbeda dari nama file)
  zip.file(
    "ppt/presentation.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <p:sldIdLst>
    <p:sldId id="256" r:id="rId2"/>
    <p:sldId id="257" r:id="rId3"/>
    <p:sldId id="258" r:id="rId1"/>
  </p:sldIdLst>
</p:presentation>`
  );
  zip.file(
    "ppt/_rels/presentation.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide3.xml"/>
</Relationships>`
  );
  const slide = (text) =>
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:cSld><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>${text}</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld>
</p:sld>`;
  zip.file("ppt/slides/slide1.xml", slide("Slide satu: Pendahuluan"));
  zip.file("ppt/slides/slide2.xml", slide("Slide dua: Metode"));
  zip.file("ppt/slides/slide3.xml", slide("Slide tiga: Kesimpulan"));
  const buf = await zip.generateAsync({ type: "nodebuffer" });
  writeBuf("contoh.pptx", buf);
}

// --- PDF minimal 2 halaman dengan teks ---
{
  const objects = [];
  const add = (body) => {
    objects.push(body);
    return objects.length; // 1-based id
  };

  // 1 katalog, 2 pages, 3 page1, 4 content1, 5 page2, 6 content2, 7 font
  add("<< /Type /Catalog /Pages 2 0 R >>");
  add("<< /Type /Pages /Kids [3 0 R 5 0 R] /Count 2 >>");
  add("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 7 0 R >> >> >>");
  const c1 = "BT /F1 24 Tf 72 720 Td (Halaman pertama bagian dokumen contoh) Tj ET";
  add(`<< /Length ${c1.length} >>\nstream\n${c1}\nendstream`);
  add("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 6 0 R /Resources << /Font << /F1 7 0 R >> >> >>");
  const c2 = "BT /F1 24 Tf 72 720 Td (Halaman kedua berisi lanjutan materi) Tj ET";
  add(`<< /Length ${c2.length} >>\nstream\n${c2}\nendstream`);
  add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");

  let pdf = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((body, i) => {
    offsets.push(Buffer.byteLength(pdf, "latin1"));
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += `0000000000 65535 f \n`;
  for (const off of offsets) {
    pdf += `${String(off).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  writeBuf("contoh.pdf", Buffer.from(pdf, "latin1"));
}

console.log(`\nFixtures dibuat di: ${fixturesDir}`);
