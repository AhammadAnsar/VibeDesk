/**
 * Builds BOTH redistributable school-neutral 5-page vector PDF templates from the immutable
 * reference PDF, without white-boxing or rasterizing:
 *
 * 1. public/assets/forms/student-admission-template-neutral.pdf (Bengali 5-page template):
 *    - Removes source school headers, logos, and repeated footers across all 5 pages.
 *    - Converts Page 3's 18 preprinted ☑ (<0580>) checkboxes to empty ☐ (<057F>).
 *    - Vertically aligns Page 1's 8 DOB rounded boxes (`507.43 Tm` -> `505.63 Tm`, -1.80 pt)
 *      to the exact center of the adjacent 17-cell BRN boxes (515.16 pt).
 *    - Updates Page 1's photo frame to true 35:45 passport portrait proportions
 *      (w = 81.90 pt / 28.89 mm, h = 105.30 pt / 37.15 mm) inside the existing top-right header cell.
 *    - Adds "☐ একক (Single)" cleanly to Page 1's Shift row and replaces "প্রযোজ্য নয়" with "একক"
 *      on Page 5's Admit Card Shift row.
 *
 * 2. public/assets/forms/student-admission-template-en.pdf (Verified English 5-page template):
 *    - Preserves 100% of vector borders, navy section bars, tables, digit grids, aligned DOB
 *      rounded boxes, checkbox squares (<057F>), portrait photo frames, and Page 5 cut line.
 *    - Strips all Bengali static text operators (zero text-on-text overlay!) and renders a
 *      complete, proofread English static text layer in SIL OFL NotoSans Regular/Bold aligned
 *      to the exact approved 595.44 × 841.68 pt geometry and field manifest.
 *
 * Usage: node scripts/build-admission-template.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import fontkit from '@pdf-lib/fontkit';
import {
  PDFDocument,
  PDFName,
  PDFDict,
  PDFRawStream,
  PDFArray,
  PDFRef,
  rgb,
  PDFOperator,
  PDFOperatorNames,
  PDFNumber,
  PDFHexString,
} from 'pdf-lib';

const ROOT = process.cwd();
const SOURCE_CANDIDATES = [
  path.join(ROOT, 'public/assets/aistudio/_______________________________________________-Final_01_merge_73b16081.pdf'),
  path.join(
    ROOT,
    '.aistudio/artifacts/brain/2e4010ca-f0a4-4c18-bd70-95cd7c0d7609/.system_generated/logs/media/step_1187_media_0.pdf'
  ),
  path.join(ROOT, '.qa-screenshots/admission/reference-original.pdf'),
];

const SOURCE_PDF = SOURCE_CANDIDATES.find((p) => fs.existsSync(p));
if (!SOURCE_PDF) {
  throw new Error('Reference 5-page admission PDF not found in expected locations.');
}

const OUT_BN_TEMPLATE = path.join(ROOT, 'public/assets/forms/student-admission-template-neutral.pdf');
const OUT_EN_TEMPLATE = path.join(ROOT, 'public/assets/forms/student-admission-template-en.pdf');
const OUT_FONTS_DIR = path.join(ROOT, 'public/fonts/admission');
const QA_DIR = path.join(ROOT, '.qa-screenshots/admission');

fs.mkdirSync(path.dirname(OUT_BN_TEMPLATE), { recursive: true });
fs.mkdirSync(OUT_FONTS_DIR, { recursive: true });
fs.mkdirSync(QA_DIR, { recursive: true });

const QA_REF_PDF = path.join(QA_DIR, 'reference-original.pdf');
if (!fs.existsSync(QA_REF_PDF)) {
  fs.copyFileSync(SOURCE_PDF, QA_REF_PDF);
}

// Copy SIL OFL fonts & harfbuzz.wasm
const FONT_COPIES = [
  ['/usr/share/fonts/truetype/noto/NotoSerifBengali-Regular.ttf', 'NotoSerifBengali-Regular.ttf'],
  ['/usr/share/fonts/truetype/noto/NotoSerifBengali-Bold.ttf', 'NotoSerifBengali-Bold.ttf'],
  ['/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf', 'NotoSans-Regular.ttf'],
  ['/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf', 'NotoSans-Bold.ttf'],
  [path.join(ROOT, 'node_modules/harfbuzzjs/dist/harfbuzz.wasm'), 'harfbuzz.wasm'],
];
for (const [src, name] of FONT_COPIES) {
  if (!fs.existsSync(src)) {
    throw new Error(`Required font/wasm asset missing: ${src}`);
  }
  fs.copyFileSync(src, path.join(OUT_FONTS_DIR, name));
}

function getStreamBytes(pdfDoc, page) {
  const contents = page.node.get(PDFName.of('Contents'));
  const streams = [];
  const collect = (obj) => {
    const resolved = pdfDoc.context.lookup(obj);
    if (resolved instanceof PDFRawStream) {
      streams.push(resolved);
    } else if (resolved instanceof PDFArray) {
      for (let i = 0; i < resolved.size(); i++) {
        collect(resolved.get(i));
      }
    }
  };
  collect(contents);
  const chunks = streams.map((s) => {
    const filter = s.dict.get(PDFName.of('Filter'));
    const raw = s.contents;
    if (filter && filter.toString().includes('FlateDecode')) {
      return zlib.inflateSync(raw);
    }
    return Buffer.from(raw);
  });
  return { streams, text: Buffer.concat(chunks).toString('latin1') };
}

function setPageStream(pdfDoc, page, newText) {
  const compressed = zlib.deflateSync(Buffer.from(newText, 'latin1'));
  const dict = pdfDoc.context.obj({
    Length: compressed.length,
    Filter: PDFName.of('FlateDecode'),
  });
  const stream = PDFRawStream.of(dict, compressed);
  const ref = pdfDoc.context.register(stream);
  page.node.set(PDFName.of('Contents'), ref);
}

function filterTextBlocks(streamText, shouldRemoveBlock) {
  let removed = 0;
  const result = streamText.replace(/BT[\s\S]*?ET/g, (block) => {
    const coords = [];
    const tmRegex =
      /[-+]?\d*\.?\d+\s+[-+]?\d*\.?\d+\s+[-+]?\d*\.?\d+\s+[-+]?\d*\.?\d+\s+([-+]?\d*\.?\d+)\s+([-+]?\d*\.?\d+)\s+Tm/g;
    let m;
    while ((m = tmRegex.exec(block)) !== null) {
      coords.push({ x: parseFloat(m[1]), y: parseFloat(m[2]) });
    }
    if (shouldRemoveBlock(block, coords)) {
      removed += 1;
      return '';
    }
    return block;
  });
  return { text: result, removed };
}

function removeImageDraw(streamText, imageName) {
  let count = 0;
  const escaped = imageName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`q\\s+(?:(?!\\bq\\b)[\\s\\S])*?/${escaped}\\s+Do\\s*Q`, 'g');
  const next = streamText.replace(re, () => {
    count += 1;
    return '';
  });
  return { text: next, count };
}

function extractAndRemoveXObject(pdfDoc, page, imageName, savePath) {
  const resources = pdfDoc.context.lookup(page.node.get(PDFName.of('Resources')));
  if (!(resources instanceof PDFDict)) return false;
  const xobj = pdfDoc.context.lookup(resources.get(PDFName.of('XObject')));
  if (!(xobj instanceof PDFDict)) return false;
  const key = PDFName.of(imageName);
  const imgRef = xobj.get(key);
  if (!imgRef) return false;
  const imgStream = pdfDoc.context.lookup(imgRef);
  if (savePath && imgStream instanceof PDFRawStream) {
    fs.writeFileSync(savePath, imgStream.contents);
  }
  xobj.delete(key);
  if (imgRef instanceof PDFRef) {
    pdfDoc.context.delete(imgRef);
  }
  return true;
}

/**
 * Removes Page 1's old landscape dashed photo box strokes & grey fill inside x=[474..551], y=[707..774]
 * so we can draw a crisp 35:45 portrait dashed photo frame centered in the top-right cell.
 */
function stripOldP1PhotoBox(streamText) {
  let next = streamText;
  // Remove old grey fill rects inside photo frame (475.18 707.62 74.904 65.064 re, 474.94 707.74 75.504 6.96 re)
  next = next.replace(/475\.18\s+707\.62\s+74\.904\s+65\.064\s+re\s*f\*?/g, '');
  next = next.replace(/474\.94\s+707\.74\s+75\.504\s+6\.96\s+re\s*f\*?/g, '');
  // Remove dashed stroke commands referencing the old 474.82/550.44/707.26/773.52 photo frame
  next = next.replace(/1\s+j\s+\[2\.16\s+0\.72\s*\]\s*0\s+d[\s\S]*?(?:474\.82|475\.18|550\.44|474\.46|550\.08)[\s\S]*?\bS\b/g, (m) => {
    if (m.length < 350 && /(?:707\.26|707\.62|773\.52|773\.16|765\.7)/.test(m)) {
      return '';
    }
    return m;
  });
  return next;
}

// HarfBuzz helper for rendering Bengali snippets into the Bengali template (e.g. "একক")
async function createBengaliDrawer(pdfDoc) {
  const hb = await import('harfbuzzjs');
  const bnRegBytes = fs.readFileSync(path.join(OUT_FONTS_DIR, 'NotoSerifBengali-Regular.ttf'));
  const bnBoldBytes = fs.readFileSync(path.join(OUT_FONTS_DIR, 'NotoSerifBengali-Bold.ttf'));
  const laRegBytes = fs.readFileSync(path.join(OUT_FONTS_DIR, 'NotoSans-Regular.ttf'));
  const laBoldBytes = fs.readFileSync(path.join(OUT_FONTS_DIR, 'NotoSans-Bold.ttf'));

  pdfDoc.registerFontkit(fontkit);
  const bnRegPdf = await pdfDoc.embedFont(bnRegBytes, { subset: false });
  const bnBoldPdf = await pdfDoc.embedFont(bnBoldBytes, { subset: false });
  const laRegPdf = await pdfDoc.embedFont(laRegBytes, { subset: false });
  const laBoldPdf = await pdfDoc.embedFont(laBoldBytes, { subset: false });

  const makeHb = (bytes, pdfFont) => {
    const blob = new hb.Blob(bytes);
    const face = new hb.Face(blob, 0);
    return { hbFont: new hb.Font(face), upem: face.upem || 1000, pdfFont };
  };
  const fonts = {
    bnReg: makeHb(bnRegBytes, bnRegPdf),
    bnBold: makeHb(bnBoldBytes, bnBoldPdf),
    laReg: makeHb(laRegBytes, laRegPdf),
    laBold: makeHb(laBoldBytes, laBoldPdf),
  };

  const drawBnShaped = (page, text, x, y, size, bold = false, color = [0.0667, 0.0941, 0.153]) => {
    const f = bold ? fonts.bnBold : fonts.bnReg;
    const dictKey = page.node.newFontDictionary(f.pdfFont.name, f.pdfFont.ref);
    const key = dictKey.asString().replace(/^\//, '');
    const buf = new hb.Buffer();
    buf.addText(text);
    buf.guessSegmentProperties();
    hb.shape(f.hbFont, buf);
    const infos = buf.getGlyphInfos();
    const positions = buf.getGlyphPositions();
    const scale = size / f.upem;

    const ops = [
      PDFOperator.of(PDFOperatorNames.PushGraphicsState),
      PDFOperator.of(PDFOperatorNames.NonStrokingColorRgb, [
        PDFNumber.of(color[0]),
        PDFNumber.of(color[1]),
        PDFNumber.of(color[2]),
      ]),
      PDFOperator.of(PDFOperatorNames.BeginText),
      PDFOperator.of(PDFOperatorNames.SetFontAndSize, [PDFName.of(key), PDFNumber.of(size)]),
    ];
    let cursorX = x;
    for (let i = 0; i < infos.length; i++) {
      const gx = cursorX + positions[i].xOffset * scale;
      const gy = y + positions[i].yOffset * scale;
      const hex = infos[i].codepoint.toString(16).toUpperCase().padStart(4, '0');
      ops.push(
        PDFOperator.of(PDFOperatorNames.SetTextMatrix, [
          PDFNumber.of(1),
          PDFNumber.of(0),
          PDFNumber.of(0),
          PDFNumber.of(1),
          PDFNumber.of(Number(gx.toFixed(2))),
          PDFNumber.of(Number(gy.toFixed(2))),
        ]),
        PDFOperator.of(PDFOperatorNames.ShowText, [PDFHexString.of(hex)])
      );
      cursorX += positions[i].xAdvance * scale;
    }
    ops.push(PDFOperator.of(PDFOperatorNames.EndText), PDFOperator.of(PDFOperatorNames.PopGraphicsState));
    page.pushOperators(...ops);
    if (typeof buf.destroy === 'function') buf.destroy();
    return cursorX - x;
  };

  return { bnRegPdf, bnBoldPdf, laRegPdf, laBoldPdf, drawBnShaped };
}

// Draw Page 1's upgraded 35:45 portrait dashed photo frame (81.90 × 105.30 pt = 28.89 × 37.15 mm)
const P1_PORTRAIT_PHOTO_BOX = { x: 472.16, y: 687.5, w: 81.9, h: 105.3 };

function drawP1PortraitFrame(page) {
  const { x, y, w, h } = P1_PORTRAIT_PHOTO_BOX;
  page.drawRectangle({
    x,
    y,
    width: w,
    height: h,
    color: rgb(0.975, 0.98, 0.985),
    borderColor: rgb(0.39, 0.45, 0.54),
    borderWidth: 0.75,
    borderDashArray: [2.4, 1.4],
  });
}

function drawCheckboxOutline(page, x, y, size = 6.2) {
  page.drawRectangle({
    x,
    y,
    width: size,
    height: size,
    borderColor: rgb(0.0667, 0.0941, 0.153),
    borderWidth: 0.65,
  });
}

// =====================================================================
// PART 1: Build Bengali 5-Page School-Neutral Template
// =====================================================================
async function buildBengaliTemplate() {
  const bytes = fs.readFileSync(SOURCE_PDF);
  const pdfDoc = await PDFDocument.load(bytes);
  const pages = pdfDoc.getPages();
  if (pages.length !== 5) throw new Error(`Expected 5 pages, found ${pages.length}`);

  // Page 1
  {
    const p1 = pages[0];
    let { text } = getStreamBytes(pdfDoc, p1);
    const imgRes = removeImageDraw(text, 'Image46');
    text = imgRes.text;
    extractAndRemoveXObject(pdfDoc, p1, 'Image46', path.join(QA_DIR, 'ref-school-logo.jpg'));

    // 1. Shift Page 1 DOB rounded boxes down by exact -1.80 pt (507.43 -> 505.63) so center === BRN center (515.16 pt)
    let dobShifted = 0;
    text = text.replace(/1\s+0\s+0\s+1\s+([\d.]+)\s+507\.43\s+Tm/g, (_m, x) => {
      dobShifted += 1;
      return `1 0 0 1 ${x} 505.63 Tm`;
    });

    // 2. Strip old landscape photo box strokes & old photo text so we draw the true 35:45 portrait frame
    text = stripOldP1PhotoBox(text);

    // 3. Remove school header lines (y in [742..806], x < 468), old photo text (x >= 468, y >= 705), and footer (y < 46)
    const filtered = filterTextBlocks(text, (_block, coords) => {
      if (coords.length === 0) return false;
      const allHeader = coords.every((c) => c.y >= 742 && c.y <= 806 && c.x < 468);
      const allOldPhotoText = coords.every((c) => c.x >= 468 && c.y >= 705 && c.y <= 775);
      const allFooter = coords.every((c) => c.y < 46);
      return allHeader || allOldPhotoText || allFooter;
    });
    setPageStream(pdfDoc, p1, filtered.text);
    console.log(`BN Page 1: removed ${imgRes.count} logo, shifted ${dobShifted} DOB Tm ops (-1.80pt), stripped ${filtered.removed} blocks`);
  }

  // Page 2
  {
    const p2 = pages[1];
    let { text } = getStreamBytes(pdfDoc, p2);
    const filtered = filterTextBlocks(text, (_block, coords) => coords.length > 0 && coords.every((c) => c.y < 46));
    setPageStream(pdfDoc, p2, filtered.text);
  }

  // Page 3
  {
    const p3 = pages[2];
    let { text } = getStreamBytes(pdfDoc, p3);
    let tickCount = 0;
    text = text.replace(/<0580>/g, () => {
      tickCount += 1;
      return '<057F>';
    });
    const filtered = filterTextBlocks(text, (_block, coords) => coords.length > 0 && coords.every((c) => c.y < 46));
    setPageStream(pdfDoc, p3, filtered.text);
    console.log(`BN Page 3: converted ${tickCount} preprinted ☑ ticks to ☐`);
  }

  // Page 4
  {
    const p4 = pages[3];
    let { text } = getStreamBytes(pdfDoc, p4);
    const filtered = filterTextBlocks(text, (_block, coords) => {
      if (coords.length === 0) return false;
      return coords.every((c) => c.y >= 764 && c.y <= 812) || coords.every((c) => c.y < 46);
    });
    setPageStream(pdfDoc, p4, filtered.text);
  }

  // Page 5
  {
    const p5 = pages[4];
    let { text } = getStreamBytes(pdfDoc, p5);
    removeImageDraw(text, 'Image32');
    text = removeImageDraw(text, 'Image32').text;
    extractAndRemoveXObject(pdfDoc, p5, 'Image32', null);

    // Remove upper/lower school headers, footer, AND old "প্রযোজ্য নয়" label at x in [480..530], y ~ 641.02
    const filtered = filterTextBlocks(text, (_block, coords) => {
      if (coords.length === 0) return false;
      const allUpperHeader = coords.every((c) => c.y >= 740 && c.y <= 802 && c.x < 470);
      const allLowerHeader = coords.every((c) => c.y >= 341 && c.y <= 402 && c.x < 470);
      const allFooter = coords.every((c) => c.y < 44);
      const oldShiftNa = coords.every((c) => Math.abs(c.y - 641.02) < 0.8 && c.x >= 479.5 && c.x <= 532);
      return allUpperHeader || allLowerHeader || allFooter || oldShiftNa;
    });
    setPageStream(pdfDoc, p5, filtered.text);
  }

  // Draw crisp new Bengali elements using embedded NotoSerifBengali + NotoSans
  const drawer = await createBengaliDrawer(pdfDoc);

  // Page 1: new 35:45 portrait photo frame + centered placeholder + "☐ একক (Single)" shift option
  {
    const p1 = pages[0];
    drawP1PortraitFrame(p1);
    const muted = [0.32, 0.38, 0.46];
    const cx = P1_PORTRAIT_PHOTO_BOX.x + P1_PORTRAIT_PHOTO_BOX.w / 2;
    const lines = [
      { t: 'শিক্ষার্থীর', y: 762 },
      { t: 'সদ্য তোলা', y: 750 },
      { t: 'পাসপোর্ট ছবি', y: 738 },
      { t: 'সত্যায়িত (২ কপি)', y: 726 },
    ];
    for (const ln of lines) {
      // Approximate centering via quick measure
      drawer.drawBnShaped(p1, ln.t, cx - ln.t.length * 1.9, ln.y, 7.2, true, muted);
    }
    p1.drawText('35 × 45 mm', {
      x: cx - 18.5,
      y: 711,
      size: 6.8,
      font: drawer.laBoldPdf,
      color: rgb(0.35, 0.42, 0.5),
    });

    // Shift option: "☐ একক (Single)" cleanly placed at x=186.5, y=627.58 before "ভার্সন:" (x=285)
    drawCheckboxOutline(p1, 186.5, 627.7, 6.1);
    drawer.drawBnShaped(p1, 'একক', 195.2, 627.6, 8.0, false, [0.0667, 0.0941, 0.153]);
    p1.drawText('(Single)', {
      x: 214.0,
      y: 627.6,
      size: 7.8,
      font: drawer.laRegPdf,
      color: rgb(0.0667, 0.0941, 0.153),
    });
  }

  // Page 5: replace removed "প্রযোজ্য নয়" with "একক" beside the existing ☐ at x=469.66
  {
    const p5 = pages[4];
    drawer.drawBnShaped(p5, 'একক', 481.2, 641.2, 9.6, true, [0.0667, 0.0941, 0.153]);
  }

  pdfDoc.setTitle('Student Admission & Registration Form Template (Bengali)');
  pdfDoc.setAuthor('');
  pdfDoc.setSubject('5-Page Bangladesh Secondary School Admission & Registration Form');
  pdfDoc.setCreator('VibeDesk');
  pdfDoc.setProducer('VibeDesk Vector PDF Engine');

  const outBytes = await pdfDoc.save({ useObjectStreams: false });
  fs.writeFileSync(OUT_BN_TEMPLATE, outBytes);
  console.log(`✓ Wrote Bengali template: ${OUT_BN_TEMPLATE} (${outBytes.length} bytes)`);
}

// =====================================================================
// PART 2: Build Verified English 5-Page School-Neutral Template
// =====================================================================
async function buildEnglishTemplate() {
  const bytes = fs.readFileSync(SOURCE_PDF);
  const pdfDoc = await PDFDocument.load(bytes);
  const pages = pdfDoc.getPages();

  // Strip ALL static text on Pages 1..5 EXCEPT checkbox glyphs (<057F>) and Page 3 verification boxes (<1D7C>)
  // so ZERO Bengali text remains underneath. Page 1 DOB boxes and mobile "01" prefixes are drawn cleanly below.
  for (let idx = 0; idx < 5; idx++) {
    const page = pages[idx];
    let { text } = getStreamBytes(pdfDoc, page);
    if (idx === 0) {
      text = removeImageDraw(text, 'Image46').text;
      extractAndRemoveXObject(pdfDoc, page, 'Image46', null);
      text = stripOldP1PhotoBox(text);
    }
    if (idx === 2) {
      text = text.replace(/<0580>/g, '<057F>');
    }
    if (idx === 4) {
      text = removeImageDraw(text, 'Image32').text;
      extractAndRemoveXObject(pdfDoc, page, 'Image32', null);
    }

    const filtered = filterTextBlocks(text, (block) => {
      // Preserve checkbox square glyphs (<057F>) on every page
      if (block.includes('<057F>')) return false;
      // Preserve Page 3 verification square boxes (<1D7C>)
      if (idx === 2 && block.includes('<1D7C>')) return false;
      // Strip every other static text block cleanly
      return true;
    });

    setPageStream(pdfDoc, page, filtered.text);
  }

  pdfDoc.registerFontkit(fontkit);
  const reg = await pdfDoc.embedFont(fs.readFileSync(path.join(OUT_FONTS_DIR, 'NotoSans-Regular.ttf')), { subset: false });
  const bold = await pdfDoc.embedFont(fs.readFileSync(path.join(OUT_FONTS_DIR, 'NotoSans-Bold.ttf')), { subset: false });

  const INK = rgb(0.067, 0.094, 0.153);
  const NAVY = rgb(0.059, 0.161, 0.259);
  const WHITE = rgb(1, 1, 1);
  const MUTED = rgb(0.32, 0.38, 0.46);
  const ACCENT = rgb(0.706, 0.325, 0.035);

  const T = (page, str, x, y, size = 8, isBold = false, color = INK) => {
    page.drawText(str, { x, y, size, font: isBold ? bold : reg, color });
  };
  const TC = (page, str, cx, y, size = 8, isBold = false, color = INK) => {
    const f = isBold ? bold : reg;
    const w = f.widthOfTextAtSize(str, size);
    page.drawText(str, { x: cx - w / 2, y, size, font: f, color });
  };
  // Width-clamped drawer: guarantees label never crosses maxX into an adjacent checkbox or border
  const Tfit = (page, str, x, maxX, y, size = 7.2, isBold = false, color = INK) => {
    const f = isBold ? bold : reg;
    const avail = Math.max(8, maxX - x);
    let s = size;
    const w = f.widthOfTextAtSize(str, s);
    if (w > avail) {
      s = Math.max(4.8, (s * avail) / w);
    }
    page.drawText(str, { x, y, size: s, font: f, color });
  };

  // ---------------- PAGE 1 ENGLISH ----------------
  {
    const p = pages[0];
    drawP1PortraitFrame(p);
    const pcx = P1_PORTRAIT_PHOTO_BOX.x + P1_PORTRAIT_PHOTO_BOX.w / 2;
    TC(p, 'Applicant', pcx, 760, 7.2, true, MUTED);
    TC(p, 'Recent Passport', pcx, 749, 7.0, true, MUTED);
    TC(p, 'Attested Photo', pcx, 738, 7.0, true, MUTED);
    TC(p, '(2 Copies)', pcx, 727, 6.8, false, MUTED);
    TC(p, '35 × 45 mm', pcx, 713, 6.8, true, MUTED);

    TC(p, 'STUDENT ADMISSION FORM', 290.5, 728, 12.8, true, WHITE);
    TC(p, 'Multipurpose Form: Education Board Registration (eSIF), Stipend (HSP-MIS) & UID', 290.5, 709.5, 7.4, true, NAVY);
    TC(p, 'Instructions: Complete clearly according to the Online Birth Registration Certificate,', 290.5, 686.5, 7.1, false, INK);
    TC(p, "previous institution's Testimonial/TC, and Parents' National ID (NID) cards.", 290.5, 674.5, 7.1, false, INK);

    // Application Metadata Bar
    Tfit(p, 'Form No.:', 40.2, 66.5, 647.8, 7.3, true, NAVY);
    Tfit(p, 'Year: 20', 162.5, 196.5, 647.8, 7.3, true, NAVY);
    Tfit(p, 'Class:', 285.1, 322.0, 647.8, 7.3, true, NAVY);
    Tfit(p, 'Date:', 449.5, 476.0, 647.8, 7.3, true, NAVY);
    T(p, '/', 495.6, 647.8, 7.3, true, NAVY);
    T(p, '/ 20', 515.2, 647.8, 7.3, true, NAVY);

    Tfit(p, 'Shift:', 40.2, 62.0, 628.2, 7.3, true, NAVY);
    // Existing ☐ at 63.5 (Morning), 137.3 (Day) + new ☐ at 186.5 (Single)
    Tfit(p, 'Morning', 72.5, 135.5, 628.2, 7.3, false, INK);
    Tfit(p, 'Day', 146.5, 184.5, 628.2, 7.3, false, INK);
    drawCheckboxOutline(p, 186.5, 627.7, 6.1);
    Tfit(p, 'Single', 195.2, 278.0, 628.2, 7.3, false, INK);

    // Version ☐ at 305.95 (Bangla) and 335.35 (English)
    Tfit(p, 'Ver:', 285.1, 304.5, 628.2, 7.2, true, NAVY);
    Tfit(p, 'BN', 314.8, 333.8, 628.2, 7.1, false, INK);
    Tfit(p, 'English', 344.2, 420.0, 628.2, 7.1, false, INK);
    Tfit(p, 'Sec:', 422.0, 440.5, 628.2, 7.1, true, NAVY);
    Tfit(p, 'Roll:', 474.5, 492.0, 628.2, 7.1, true, NAVY);

    // Section 1 Navy Header
    T(p, '1. Student Basic & Personal Information', 43.2, 600.8, 9.2, true, WHITE);

    T(p, "Student's Name (in Bengali) *", 40.7, 576.5, 8.0, true, NAVY);
    T(p, "Student's Name (in English — BLOCK LETTERS) *", 324.3, 576.5, 8.0, true, NAVY);
    T(p, 'Online Birth Registration Number (17 Digits) *', 40.7, 533.6, 8.0, true, NAVY);
    T(p, 'Date of Birth (DD-MM-YYYY) *', 324.3, 533.6, 8.0, true, NAVY);

    // Draw 8 crisp DOB boxes vertically centered with BRN boxes (BRN y=507.07, h=15.96, center=515.05 -> DOB y=506.05, h=18.0, center=515.05)
    const dobXs = [324.31, 347.69, 380.47, 403.85, 436.54, 459.92, 483.3, 506.68];
    for (const bx of dobXs) {
      p.drawRectangle({
        x: bx + 1.0,
        y: 506.05,
        width: 21.38,
        height: 18.0,
        borderColor: rgb(0.18, 0.24, 0.34),
        borderWidth: 0.75,
      });
    }
    TC(p, '-', 375.7, 511.2, 12, true, NAVY);
    TC(p, '-', 431.9, 511.2, 12, true, NAVY);

    // Gender ☐: 64.9, 99.3, 133.1 | Religion ☐: 216.9, 257.9, 289.9, 323.4 | Nationality ☐: 404.2, 453.5
    Tfit(p, 'Sex*:', 40.7, 63.5, 488.2, 7.1, true, NAVY);
    Tfit(p, 'Boy', 74.2, 97.8, 488.2, 7.0, false, INK);
    Tfit(p, 'Girl', 108.6, 131.6, 488.2, 7.0, false, INK);
    Tfit(p, 'Other', 142.4, 186.0, 488.2, 7.0, false, INK);

    Tfit(p, 'Relig*:', 189.0, 215.5, 488.2, 7.0, true, NAVY);
    Tfit(p, 'Islam', 226.2, 256.4, 488.2, 6.9, false, INK);
    Tfit(p, 'Hindu', 267.2, 288.4, 488.2, 6.8, false, INK);
    Tfit(p, 'Budd.', 299.2, 321.9, 488.2, 6.8, false, INK);
    Tfit(p, 'Christ.', 332.7, 369.0, 488.2, 6.8, false, INK);

    Tfit(p, 'Nation:', 373.0, 402.8, 488.2, 7.0, true, NAVY);
    Tfit(p, 'BD', 413.5, 452.0, 488.2, 7.0, false, INK);

    // Marital Status ☐: 94.1, 144.6 | Special Categories ☐: 198.3, 242.8, 348.6, 460.9, 497.3
    Tfit(p, 'Marital:', 40.7, 92.5, 469.0, 7.2, true, NAVY);
    Tfit(p, 'Single', 103.5, 143.0, 469.0, 7.0, false, INK);
    Tfit(p, 'Married', 154.0, 194.0, 469.0, 7.0, false, INK);
    T(p, 'Special Categories:', 198.3, 469.0, 7.3, true, NAVY);

    Tfit(p, 'Blood:', 40.7, 80.5, 453.8, 7.2, true, NAVY);
    Tfit(p, 'Work.', 207.8, 241.3, 453.8, 6.8, false, INK);
    Tfit(p, 'Landless', 252.3, 346.8, 453.8, 6.8, false, INK);
    Tfit(p, 'Freedom Fighter Ward', 358.0, 459.0, 453.8, 6.8, false, INK);
    Tfit(p, 'Orph.', 470.2, 495.8, 453.8, 6.7, false, INK);
    Tfit(p, 'Destitute', 506.8, 554.0, 453.8, 6.7, false, INK);

    // Disability ☐: 40.7 (None), 73.8 (Yes), 226.7 (Subarna) | Ethnic ☐: 369.3, 448.5 (FF), 494.1 (July)
    T(p, 'Physical / Mental Disability (if any):', 40.7, 434.5, 7.4, true, NAVY);
    Tfit(p, 'No', 50.0, 72.0, 419.5, 7.0, false, INK);
    Tfit(p, 'Yes (Type:', 83.2, 117.0, 419.5, 6.9, false, INK);
    T(p, ')', 214.0, 419.5, 7.0, false, INK);
    Tfit(p, 'Subarna Citizen Card', 236.2, 365.0, 419.5, 6.8, false, INK);

    Tfit(p, 'Ethnic Minority & Special Quota (attach proof)', 369.3, 555.0, 434.5, 7.1, true, NAVY);
    Tfit(p, 'Ethnic (', 378.8, 424.0, 419.5, 6.6, false, INK);
    T(p, ')', 444.2, 419.5, 6.6, false, INK);
    Tfit(p, 'FF Q.', 458.0, 492.5, 419.5, 6.6, false, INK);
    Tfit(p, 'July Fighter', 503.5, 555.0, 419.5, 6.6, false, INK);

    // Section 2 Navy Header
    T(p, '2. Parents & Legal Guardian Information', 43.2, 393.5, 9.2, true, WHITE);
    T(p, 'Field Description', 40.7, 370.0, 7.8, true, NAVY);
    TC(p, "Father's Details", 248.0, 370.0, 8.0, true, NAVY);
    TC(p, "Mother's Details", 455.0, 370.0, 8.0, true, NAVY);

    T(p, 'Name (in Bengali) *', 40.7, 348.5, 7.8, true, NAVY);
    T(p, 'Name (English — BLOCK) *', 40.7, 322.5, 7.8, true, NAVY);
    T(p, 'National ID (NID) *', 40.7, 300.8, 7.8, true, NAVY);
    T(p, '(10 or 17 Digits)', 40.7, 289.2, 6.8, false, MUTED);

    T(p, 'Date of Birth (per NID)', 40.7, 270.8, 7.6, true, NAVY);
    // Father DOB slots: day x=164..194, mo x=219..249, yr x=276..330
    T(p, 'D:', 150.0, 271.5, 7.2, false, INK);
    T(p, '/ M:', 199.0, 271.5, 7.2, false, INK);
    T(p, '/ Y:', 254.0, 271.5, 7.2, false, INK);
    T(p, 'D:', 357.0, 271.5, 7.2, false, INK);
    T(p, '/ M:', 406.0, 271.5, 7.2, false, INK);
    T(p, '/ Y:', 461.0, 271.5, 7.2, false, INK);

    // Preprinted "0" and "1" in mobile cells 0 & 1 (Father x=149.4, 166.51; Mother x=356.5, 373.61)
    T(p, 'Active Mobile Number *', 40.7, 248.0, 7.6, true, NAVY);
    TC(p, '0', 149.4 + 8.17, 247.1, 9.5, true, NAVY);
    TC(p, '1', 149.4 + 17.11 + 8.17, 247.1, 9.5, true, NAVY);
    TC(p, '0', 356.5 + 8.17, 247.1, 9.5, true, NAVY);
    TC(p, '1', 356.5 + 17.11 + 8.17, 247.1, 9.5, true, NAVY);

    T(p, 'Educational Qualification', 40.7, 219.2, 7.5, true, NAVY);
    // Father edu ☐: 148.7, 187.1, 228.8 (top), 148.7, 206.7 (bottom). Mother shifted +207.1
    for (const dx of [0, 207.1]) {
      Tfit(p, 'None', 158.0 + dx, 185.6 + dx, 226.5, 6.9, false, INK);
      Tfit(p, 'Primary', 196.4 + dx, 227.3 + dx, 226.5, 6.9, false, INK);
      Tfit(p, 'Secondary', 238.1 + dx, 345.0 + dx, 226.5, 6.9, false, INK);
      Tfit(p, 'Higher Sec.', 158.0 + dx, 205.0 + dx, 212.5, 6.9, false, INK);
      Tfit(p, 'Graduate+', 216.0 + dx, 345.0 + dx, 212.5, 6.9, false, INK);
    }

    // Occupation: Father ☐ 270.8 (Local), 299.8 (Abroad) | Mother ☐ 467.9 (Homemaker), 501.9 (Working)
    T(p, 'Occupation & Workplace *', 40.7, 191.5, 7.4, true, NAVY);
    Tfit(p, 'Occ:', 148.7, 169.0, 192.0, 7.0, false, INK);
    Tfit(p, 'Local', 280.0, 298.5, 192.0, 6.7, false, INK);
    Tfit(p, 'Abroad', 309.0, 352.0, 192.0, 6.7, false, INK);
    Tfit(p, 'Occ:', 355.8, 376.0, 192.0, 7.0, false, INK);
    Tfit(p, 'Home', 477.0, 500.5, 192.0, 6.7, false, INK);
    Tfit(p, 'Working', 511.2, 554.0, 192.0, 6.7, false, INK);

    T(p, 'Avg. Monthly Income (BDT)', 40.7, 170.0, 7.3, true, NAVY);
    T(p, 'BDT', 314.0, 170.5, 7.1, false, MUTED);
    T(p, 'BDT (0 if none)', 468.0, 170.5, 6.7, false, MUTED);

    // Vital status ☐: 148.7, 215.1, 285.4, 355.1 | Deceased cause ☐: 312.2, 356.0
    T(p, 'Parental Vital Status *', 40.7, 145.5, 7.5, true, NAVY);
    Tfit(p, 'Both Alive', 158.0, 213.5, 153.0, 7.0, false, INK);
    Tfit(p, 'Father Alive', 224.4, 283.8, 153.0, 7.0, false, INK);
    Tfit(p, 'Mother Alive', 294.7, 353.5, 153.0, 7.0, false, INK);
    Tfit(p, 'Neither Alive', 364.4, 460.0, 153.0, 7.0, false, INK);
    Tfit(p, 'If deceased, Yr:', 148.7, 203.5, 139.0, 6.9, false, INK);
    Tfit(p, 'Cause:', 285.0, 310.8, 139.0, 6.9, false, INK);
    Tfit(p, 'Natural', 321.5, 354.5, 139.0, 6.9, false, INK);
    Tfit(p, 'Accident', 365.3, 440.0, 139.0, 6.9, false, INK);

    // Funding Guardian ☐: 148.7, 185.1, 220.7
    T(p, 'Funding Guardian *', 40.7, 120.8, 7.5, true, NAVY);
    T(p, '(Bears education costs)', 40.7, 108.0, 6.5, false, MUTED);
    Tfit(p, 'Father', 158.0, 183.5, 114.7, 7.1, false, INK);
    Tfit(p, 'Mother', 194.4, 219.2, 114.7, 7.1, false, INK);
    Tfit(p, 'Other Legal Guardian (if parents absent: sibling / grandparent / relative)', 230.2, 553.0, 114.7, 7.0, false, INK);

    T(p, 'Other Guardian Details', 40.7, 85.8, 7.4, true, NAVY);
    T(p, '(If applicable only)', 40.7, 73.0, 6.6, false, MUTED);
    Tfit(p, 'Name:', 148.7, 164.0, 89.5, 6.8, false, INK);
    Tfit(p, 'Rel:', 430.0, 453.5, 89.5, 7.0, false, INK);
    Tfit(p, 'NID:', 148.7, 168.5, 70.0, 7.0, false, INK);
    Tfit(p, 'DOB:', 297.5, 316.0, 70.0, 6.8, false, INK);
    T(p, '/', 344.0, 70.0, 7.0, false, INK);
    T(p, '/', 386.0, 70.0, 7.0, false, INK);
    Tfit(p, 'Mob:', 434.0, 464.5, 70.0, 6.9, false, INK);
  }

  // ---------------- PAGE 2 ENGLISH ----------------
  {
    const p = pages[1];
    T(p, '3. Permanent & Present Address', 43.2, 786.5, 9.2, true, WHITE);
    Tfit(p, 'Permanent Address (per Birth Reg. / NID) *', 40.7, 294.0, 762.2, 7.6, true, NAVY);
    // Present same checkbox at x=356.4
    Tfit(p, 'Present (', 301.0, 354.8, 762.2, 7.6, true, NAVY);
    Tfit(p, 'Same as Permanent Address)', 366.0, 554.0, 762.2, 7.3, false, NAVY);

    const addrRows = [
      [744.4, 'House / Holding:', true],
      [725.8, 'Village / Road:', false],
      [707.5, 'Ward No.:', false],
      [689.0, 'Post Office / Code:', false],
      [670.6, 'Union / Poura.:', false],
      [652.3, 'Upazila / Thana:', false],
      [633.8, 'District:', false],
      [615.4, 'Division:', false],
    ];
    for (const [y, lbl, isHouse] of addrRows) {
      const maxLeft = isHouse ? 139.0 : 124.0;
      const maxRight = isHouse ? 399.0 : 384.0;
      Tfit(p, lbl, 40.7, maxLeft, y, 7.3, true, NAVY);
      Tfit(p, lbl, 301.0, maxRight, y, 7.3, true, NAVY);
    }

    T(p, '4. Previous Academic & Sibling Details', 43.2, 581.5, 9.2, true, WHITE);
    T(p, 'Previous Institution Name *', 40.7, 558.3, 7.8, true, NAVY);
    T(p, 'Board / Directorate *', 382.8, 558.3, 7.8, true, NAVY);
    // Board ☐ at 382.8 (DPE) and 456.0 (Edu Board); text at 502..555
    Tfit(p, 'DPE (Primary)', 392.2, 454.5, 543.2, 7.0, false, INK);
    Tfit(p, 'Board:', 465.4, 500.5, 543.2, 7.0, false, INK);

    Tfit(p, 'Class:', 40.7, 77.5, 521.5, 7.2, true, NAVY);
    Tfit(p, 'Yr: 20', 135.0, 173.5, 521.5, 7.2, true, NAVY);
    Tfit(p, 'Roll:', 206.0, 241.5, 521.5, 7.2, true, NAVY);
    Tfit(p, 'Reg:', 297.0, 324.0, 521.5, 7.2, true, NAVY);
    Tfit(p, 'TC / Cert No.:', 392.0, 476.5, 521.5, 7.2, true, NAVY);

    // Sibling ☐ at 227.4 (No), 252.2 (Yes)
    Tfit(p, 'Any sibling currently studying here?', 40.7, 225.5, 493.2, 7.5, true, NAVY);
    Tfit(p, 'No', 236.8, 250.8, 493.2, 7.3, false, INK);
    Tfit(p, 'Yes (if Yes, fill table below)', 261.8, 550.0, 493.2, 7.3, false, INK);

    T(p, 'SL', 48.0, 472.3, 7.8, true, NAVY);
    T(p, "Sibling's Name", 118.0, 472.3, 7.8, true, NAVY);
    T(p, 'Class', 258.0, 472.3, 7.8, true, NAVY);
    T(p, 'Group', 332.0, 472.3, 7.8, true, NAVY);
    T(p, 'Section', 416.0, 472.3, 7.8, true, NAVY);
    T(p, 'Roll', 506.0, 472.3, 7.8, true, NAVY);

    // Section 5 Stipend ☐: 124.3, 187.0, 284.1, 396.6, 449.5
    T(p, '5. Stipend & Financial Assistance (HSP-MIS / PMEAT)', 43.2, 379.2, 9.2, true, WHITE);
    Tfit(p, 'Assistance:', 40.7, 122.5, 356.0, 7.2, true, NAVY);
    Tfit(p, 'None', 133.8, 185.5, 356.0, 7.0, false, INK);
    Tfit(p, 'HSP Stipend', 196.5, 282.5, 356.0, 7.0, false, INK);
    Tfit(p, 'Full Free', 293.6, 395.0, 356.0, 7.0, false, INK);
    Tfit(p, 'Half Free', 406.0, 448.0, 356.0, 6.9, false, INK);
    Tfit(p, 'Poor Fund', 459.0, 554.0, 356.0, 7.0, false, INK);

    // Account Owner ☐: 40.7 (Father), 103.3 (Mother), 40.7 (Student row below)
    // Financial Service ☐: 252.3 (Online), 369.3 (Agent), 252.3 (MFS row below)
    T(p, 'Stipend Account Owner:', 40.7, 337.8, 7.6, true, NAVY);
    T(p, 'Financial Service Type (Tick):', 252.3, 337.8, 7.6, true, NAVY);
    Tfit(p, "Father's Acct.", 50.0, 101.8, 322.5, 7.0, false, INK);
    Tfit(p, "Mother's Account", 112.8, 244.0, 322.5, 7.0, false, INK);
    Tfit(p, "Student's Own (School Banking)", 50.0, 244.0, 308.3, 7.0, false, INK);

    Tfit(p, 'Online / School Bank', 261.8, 367.5, 322.5, 7.0, false, INK);
    Tfit(p, 'Agent Banking', 378.8, 554.0, 322.5, 7.0, false, INK);
    Tfit(p, "Mobile Banking (MFS registered to Guardian's NID)", 261.8, 554.0, 308.3, 7.0, false, INK);

    Tfit(p, 'Bank / MFS Provider Name:', 40.7, 176.5, 287.6, 7.4, true, NAVY);
    Tfit(p, 'Branch (if any):', 367.5, 441.5, 287.6, 7.2, true, NAVY);
    T(p, 'Account Holder Name (English):', 40.7, 266.1, 7.6, true, NAVY);
    T(p, 'Account Number (11–17 Digits):', 252.3, 266.1, 7.6, true, NAVY);

    // Section 6 Household Assessment (8 rows — every label clamped strictly between exact manifest checkboxes!)
    T(p, '6. Household Socioeconomic Assessment (Mandatory for Stipend Applicants)', 43.2, 221.3, 9.0, true, WHITE);
    T(p, 'SL', 43.8, 200.5, 7.5, true, NAVY);
    T(p, 'Assessment Indicator', 64.0, 200.5, 7.5, true, NAVY);
    T(p, 'Tick applicable box or write details', 242.1, 200.5, 7.5, true, NAVY);

    const hhRows = [
      [184.4, '01', 'Total household & earning members'],
      [168.2, '02', 'School-going siblings & other grants'],
      [152.0, '03', 'Annual household income & expense'],
      [135.6, '04', 'Total land ownership & microcredit'],
      [119.4, '05', 'Housing type, rooms & sanitation'],
      [103.1, '06', 'Drinking water & electronics'],
      [86.9, '07', 'Geographic terrain & chronic illness'],
      [70.6, '08', 'Govt. social safety-net cards (proof)'],
    ];
    for (const [y, sl, desc] of hhRows) {
      T(p, sl, 43.4, y, 7.1, true, NAVY);
      Tfit(p, desc, 62.0, 238.0, y, 7.0, false, INK);
    }

    // Row 01: members text x=279..333, earn ☐ 395.9, 428.1, 460.8
    Tfit(p, 'Members:', 242.3, 278.0, 184.4, 6.6, true, NAVY);
    Tfit(p, '| Earners:', 336.0, 394.5, 184.4, 6.6, true, NAVY);
    Tfit(p, '1', 404.5, 426.5, 184.4, 6.6);
    Tfit(p, '2', 436.7, 459.2, 184.4, 6.6);
    Tfit(p, '3+', 469.4, 540.0, 184.4, 6.6);

    // Row 02: sib ☐ 277.3, 310.0, 325.6, 341.5 | otherGrant ☐ 429.2, 449.3
    Tfit(p, 'Siblings:', 242.3, 276.0, 168.2, 6.5, true, NAVY);
    Tfit(p, 'None', 285.8, 308.8, 168.2, 6.4);
    Tfit(p, '1', 318.3, 324.6, 168.2, 6.4);
    Tfit(p, '2', 333.9, 340.5, 168.2, 6.4);
    Tfit(p, '2+', 349.8, 366.0, 168.2, 6.4);
    Tfit(p, '| Other grant:', 369.0, 427.8, 168.2, 6.4, true, NAVY);
    Tfit(p, 'Y', 437.5, 448.2, 168.2, 6.4);
    Tfit(p, 'No', 457.8, 520.0, 168.2, 6.4);

    // Row 03: inc ☐ 258.5, 309.6, 343.2, 382.4 | exp text x=439..474
    Tfit(p, 'Inc:', 242.3, 257.2, 152.0, 6.4, true, NAVY);
    Tfit(p, '<1L', 266.8, 308.4, 152.0, 6.4);
    Tfit(p, '1-2L', 318.0, 342.0, 152.0, 6.4);
    Tfit(p, '2-3L', 351.6, 381.2, 152.0, 6.4);
    Tfit(p, '3L+', 390.8, 412.0, 152.0, 6.4);
    Tfit(p, '| Exp:', 414.0, 438.0, 152.0, 6.4, true, NAVY);
    T(p, 'BDT', 478.0, 152.0, 6.4, false, MUTED);

    // Row 04: land ☐ 258.9, 292.0, 332.9, 378.6 | loan ☐ 460.2, 480.1
    Tfit(p, 'Land:', 242.3, 257.6, 135.6, 6.4, true, NAVY);
    Tfit(p, '0', 267.3, 290.8, 135.6, 6.4);
    Tfit(p, '1-5d', 300.4, 331.6, 135.6, 6.4);
    Tfit(p, '6-10d', 341.3, 377.3, 135.6, 6.4);
    Tfit(p, '10+d', 387.0, 418.0, 135.6, 6.4);
    Tfit(p, '| Loan:', 422.0, 458.8, 135.6, 6.4, true, NAVY);
    Tfit(p, 'Y', 468.5, 479.0, 135.6, 6.4);
    Tfit(p, 'No', 488.5, 540.0, 135.6, 6.4);

    // Row 05: house ☐ 255.5, 281.3, 320.9, 342.4 | rooms x=387.5..400.5 | toilet ☐ 440.9, 466.7, 506.4
    Tfit(p, 'Hse:', 242.3, 254.2, 119.4, 6.2, true, NAVY);
    Tfit(p, 'Puc', 263.8, 280.2, 119.4, 6.2);
    Tfit(p, 'Semi', 289.6, 319.6, 119.4, 6.2);
    Tfit(p, 'Tin', 329.2, 341.3, 119.4, 6.1);
    Tfit(p, 'Mud', 350.8, 369.0, 119.4, 6.2);
    Tfit(p, 'Rm:', 371.0, 386.8, 119.4, 6.1, true, NAVY);
    Tfit(p, '| WC:', 405.0, 439.5, 119.4, 6.2, true, NAVY);
    Tfit(p, 'Puc', 449.2, 465.5, 119.4, 6.2);
    Tfit(p, 'Semi', 475.0, 505.0, 119.4, 6.2);
    Tfit(p, 'Mud', 514.8, 553.0, 119.4, 6.2);

    // Row 06: water ☐ 260.1, 303.8, 333.6 | elec ☐ 397.9, 422.0, 446.7, 487.9
    Tfit(p, 'Wtr:', 242.3, 258.8, 103.1, 6.3, true, NAVY);
    Tfit(p, 'Tube', 268.5, 302.5, 103.1, 6.3);
    Tfit(p, 'Pipe', 312.2, 332.4, 103.1, 6.2);
    Tfit(p, 'Other', 342.0, 376.0, 103.1, 6.3);
    Tfit(p, '| El:', 378.5, 396.5, 103.1, 6.2, true, NAVY);
    Tfit(p, 'TV', 406.2, 420.8, 103.1, 6.2);
    Tfit(p, 'Frg', 430.3, 445.5, 103.1, 6.2);
    Tfit(p, 'PC', 455.0, 486.5, 103.1, 6.2);
    Tfit(p, 'None', 496.3, 553.0, 103.1, 6.2);

    // Row 07: geo ☐ 266.7, 297.8, 329.0, 356.6, 376.0 | illness ☐ 474.1, 494.0
    Tfit(p, 'Area:', 242.3, 265.4, 86.9, 6.3, true, NAVY);
    Tfit(p, 'Plain', 275.0, 296.6, 86.9, 6.2);
    Tfit(p, 'Hill', 306.1, 327.8, 86.9, 6.2);
    Tfit(p, 'Haor', 337.3, 355.4, 86.9, 6.1);
    Tfit(p, 'Ch', 364.9, 374.8, 86.9, 6.0);
    Tfit(p, 'Coast', 384.3, 424.0, 86.9, 6.2);
    Tfit(p, '| Illness:', 428.0, 472.8, 86.9, 6.2, true, NAVY);
    Tfit(p, 'Y', 482.4, 492.8, 86.9, 6.2);
    Tfit(p, 'No', 502.4, 553.0, 86.9, 6.2);

    // Row 08: cards ☐ 242.3, 277.3, 316.5, 379.8, 451.8, 495.2
    Tfit(p, 'VGD', 250.6, 276.0, 70.6, 6.3);
    Tfit(p, 'VGF', 285.6, 315.2, 70.6, 6.3);
    Tfit(p, 'Old/Widow', 324.8, 378.5, 70.6, 6.3);
    Tfit(p, 'TCB Card', 388.1, 450.5, 70.6, 6.3);
    Tfit(p, 'Farmer', 460.1, 493.8, 70.6, 6.3);
    Tfit(p, 'None', 503.5, 553.0, 70.6, 6.3);
  }

  // ---------------- PAGE 3 ENGLISH ----------------
  {
    const p = pages[2];
    T(p, '7. Admission Fee Details', 43.9, 805.6, 9.2, true, WHITE);
    T(p, 'Fee Category', 66.0, 783.3, 7.8, true, NAVY);
    T(p, 'Amount (BDT)', 158.0, 783.3, 7.6, true, NAVY);
    T(p, 'Admission Form Fee', 43.1, 769.6, 7.5);
    T(p, 'Admission Fee', 43.1, 754.7, 7.5);
    T(p, 'ICT, Scout & Misc. Fees', 43.1, 739.9, 7.5);
    T(p, 'Total Payable Fee', 43.1, 724.7, 7.5, true, NAVY);

    Tfit(p, 'Amount Paid:', 231.9, 294.0, 779.4, 7.6, true, NAVY);
    T(p, 'BDT', 420.0, 779.4, 7.6, false, MUTED);
    // Payment ☐: 295.6 (Cash), 328.5 (Bank), 365.2 (MFS)
    Tfit(p, 'Pay Mode:', 231.9, 294.0, 761.5, 7.4, true, NAVY);
    Tfit(p, 'Cash', 305.0, 327.0, 761.5, 7.1);
    Tfit(p, 'Bank', 337.9, 363.8, 761.5, 7.1);
    Tfit(p, 'Mobile Banking', 374.6, 540.0, 761.5, 7.1);
    Tfit(p, 'Receipt / Trx:', 231.9, 307.0, 743.2, 7.5, true, NAVY);
    Tfit(p, 'Accountant / Collector Signature', 430.0, 553.0, 724.7, 6.9, true, NAVY);

    T(p, '8. Subjects with Board Registration Codes', 43.2, 700.1, 9.2, true, WHITE);
    TC(p, 'Secondary Level Subject Selection (Board Codes)', 297.7, 677.9, 7.8, true, NAVY);
    T(p, 'Compulsory Subjects', 68.0, 662.9, 7.6, true, NAVY);
    T(p, 'Group / Elective Subjects', 240.0, 662.9, 7.6, true, NAVY);
    T(p, 'Continuous / Optional (4th Subject)', 390.0, 662.9, 7.6, true, NAVY);

    // Col 1: Compulsory + Religion (☐ at 40.68 and 49.68)
    T(p, 'Bangla [101]', 49.2, 647.7, 7.2);
    T(p, 'English [107]', 49.2, 635.2, 7.2);
    T(p, 'Mathematics [109]', 49.2, 622.7, 7.2);
    T(p, 'ICT [154]', 49.2, 610.1, 7.2);
    T(p, 'General Science [127]', 49.2, 597.6, 7.2);
    Tfit(p, 'Bangladesh & Global Studies [150]', 49.2, 196.0, 585.2, 7.1);
    T(p, 'Religion & Moral Education:', 40.7, 570.9, 7.3, true, NAVY);
    T(p, 'Islam [111]', 58.2, 556.3, 7.2);
    T(p, 'Hindu [112]', 58.2, 542.0, 7.2);
    T(p, 'Buddhist [113]', 58.2, 527.4, 7.2);
    T(p, 'Christian [114]', 58.2, 512.9, 7.2);

    // Col 2: Class 9 Groups & Electives (exact manifest ☐ x: 204.65, 213.65, 263.45, 278.93, 279.65, 280.61, 281.93)
    T(p, 'Group & Electives (Class 9):', 204.7, 647.7, 7.3, true, NAVY);
    T(p, 'Science', 213.2, 634.0, 7.3, true, NAVY);
    Tfit(p, 'Physics [136]', 222.2, 262.0, 621.5, 6.6);
    Tfit(p, 'Chemistry [137]', 272.0, 364.0, 621.5, 6.6);
    Tfit(p, 'Biology [138]', 222.2, 262.0, 609.0, 6.6);
    Tfit(p, 'BGS [150]', 272.0, 364.0, 609.0, 6.6);

    T(p, 'Humanities', 213.2, 593.3, 7.3, true, NAVY);
    Tfit(p, 'History of BD & World Civ. [153]', 222.2, 364.0, 580.8, 6.7);
    Tfit(p, 'Civics [140]', 222.2, 277.5, 568.3, 6.6);
    Tfit(p, 'Economics [141]', 287.5, 364.0, 568.3, 6.6);
    Tfit(p, 'Geography [110]', 222.2, 278.0, 555.9, 6.6);
    Tfit(p, 'Gen. Science [127]', 288.2, 364.0, 555.9, 6.6);

    T(p, 'Business Studies', 213.2, 537.3, 7.3, true, NAVY);
    Tfit(p, 'Accounting [146]', 222.2, 279.0, 524.8, 6.5);
    Tfit(p, 'Finance & Bank. [152]', 289.2, 364.0, 524.8, 6.5);
    Tfit(p, 'Bus. Intro', 222.2, 280.5, 512.3, 6.5);
    Tfit(p, 'Bus. Ent. [143]', 290.5, 364.0, 512.3, 6.5);
    Tfit(p, 'General Science [127]', 222.2, 364.0, 499.7, 6.6);

    // Col 3: Continuous + Optional 4th (☐ at 371.47, 406.63, 440.02)
    Tfit(p, 'Physical Ed. & Health [147]', 380.0, 553.0, 647.7, 7.0);
    Tfit(p, 'Work & Life-Oriented Ed. [155]', 380.0, 553.0, 635.2, 7.0);
    Tfit(p, 'Arts & Crafts [148]', 380.0, 553.0, 622.7, 7.0);
    Tfit(p, 'Agriculture Studies [134]', 380.0, 553.0, 610.1, 7.0);
    Tfit(p, 'Home Science [151]', 380.0, 553.0, 597.6, 7.0);
    Tfit(p, 'Music', 380.0, 405.2, 585.2, 6.6);
    Tfit(p, 'Arabic', 415.2, 438.6, 585.2, 6.6);
    Tfit(p, 'Pali/Sans.', 448.6, 553.0, 585.2, 6.6);
    T(p, 'Optional / 4th Subject (Class 9):', 371.5, 563.2, 7.2, true, NAVY);
    Tfit(p, 'Agriculture Studies [134]', 380.0, 553.0, 550.8, 7.0);
    Tfit(p, 'Home Science [151]', 380.0, 553.0, 538.3, 7.0);
    Tfit(p, 'Higher Mathematics [126]', 380.0, 553.0, 523.8, 7.0);
    Tfit(p, 'Accounting / Elective [146]', 380.0, 553.0, 509.3, 7.0);
    Tfit(p, 'Biology [138]', 380.0, 553.0, 494.8, 7.0);

    // Declaration
    T(p, 'Declaration & Undertaking:', 40.2, 465.4, 8.8, true, NAVY);
    T(p, 'I hereby declare that all information provided above is true and accurate. If any detail is found false or incomplete,', 40.2, 448.1, 7.5);
    T(p, 'the admission, Board Registration (eSIF), and Stipend application shall stand cancelled. I shall not hold the institution', 40.2, 434.4, 7.5);
    T(p, 'responsible for administrative issues arising from mismatched documents and agree to abide by all school rules.', 40.2, 420.6, 7.5);

    // Attachments & Verification (Verification boxes at x=375.7, 432.6, 485.0)
    T(p, 'Attachments (Tick):', 40.2, 395.3, 8.4, true, NAVY);
    T(p, 'Online Birth Registration Certificate', 49.5, 380.8, 7.3);
    T(p, "Father's NID Photocopy", 49.5, 366.6, 7.3);
    T(p, "Mother's NID Photocopy", 49.5, 352.6, 7.3);
    T(p, 'Previous School TC / Testimonial', 49.5, 338.5, 7.3);
    T(p, 'Passport Photos (2 Copies)', 49.5, 324.5, 7.3);

    T(p, 'Student Document Verification & Attestation Report', 265.0, 393.1, 8.2, true, NAVY);
    for (const [y, lbl] of [
      [378.3, '1. BRN (Bangla & English):'],
      [363.4, "2. BRN vs Father's NID:"],
      [347.5, "3. BRN vs Mother's NID:"],
    ]) {
      Tfit(p, lbl, 230.8, 366.0, y, 7.1, true, INK);
      Tfit(p, 'Matched', 386.0, 429.0, y, 6.5);
      Tfit(p, 'Mismatch', 442.8, 482.0, y, 6.5);
      Tfit(p, 'Pending', 495.2, 536.0, y, 6.5);
    }
    T(p, 'If any discrepancy exists between BRN and Parent NID, inform the guardian before Board/Stipend entry.', 227.0, 332.0, 6.2, false, MUTED);

    T(p, '................................................................', 47.5, 272.0, 8.0, false, MUTED);
    T(p, '................................................................', 407.7, 272.0, 8.0, false, MUTED);
    T(p, "Applicant Student's Signature & Date", 47.5, 259.1, 7.6, true, NAVY);
    T(p, "Parent / Legal Guardian's Signature & Date", 398.0, 259.1, 7.6, true, NAVY);

    // Official Use Section (Light background -> NAVY text!)
    TC(p, 'FOR OFFICIAL USE ONLY (To be completed by Office & Admission Committee)', 297.7, 229.8, 8.3, true, NAVY);
    T(p, 'Admission Test / Lottery Result:', 47.5, 212.9, 7.8, true, NAVY);
    T(p, 'Roll No.', 53.2, 199.2, 7.4, true, NAVY);
    T(p, 'Marks', 53.2, 184.3, 7.4, true, NAVY);
    T(p, 'Merit Pos.', 53.2, 169.4, 7.4, true, NAVY);
    T(p, 'Remark', 53.2, 154.5, 7.4, true, NAVY);

    // Committee ☐ at 300.8 (Eligible), 364.9 (Ineligible), class roll at 490..545
    T(p, 'Admission Committee Recommendation:', 245.0, 209.4, 7.8, true, NAVY);
    Tfit(p, 'Decision:', 245.0, 299.0, 197.0, 7.1, true, NAVY);
    Tfit(p, 'Eligible', 309.5, 363.0, 197.0, 7.0);
    Tfit(p, 'Ineligible', 373.5, 418.0, 197.0, 7.0);
    Tfit(p, 'Assigned Roll:', 422.0, 488.0, 197.0, 7.0, true, NAVY);
    Tfit(p, 'Class Teacher / Verifier Signature', 245.0, 412.0, 154.5, 6.9, true, NAVY);
    Tfit(p, 'Admission Chair Signature', 425.0, 550.0, 154.5, 6.9, true, NAVY);

    // Head approval blanks aligned to manifest: year x=426.5..463.5 y=117, class x=496.5..529.5 y=117, group x=37.5..65.5 y=104, section x=92.5..120.5 y=104
    T(p, 'Approval & Attestation by Head of Institution', 37.4, 130.8, 8.0, true, NAVY);
    Tfit(p, 'Based on the Admission Test/Lottery result & document verification, approved for Academic Year', 37.4, 424.0, 115.4, 7.3);
    T(p, '_________', 426.5, 114.8, 7.3, false, MUTED);
    T(p, ', Class', 466.0, 115.4, 7.3);
    T(p, '________', 496.5, 114.8, 7.3, false, MUTED);
    T(p, '_______', 37.5, 102.0, 7.3, false, MUTED);
    T(p, 'Group,', 67.5, 102.5, 7.3);
    T(p, '_______', 92.5, 102.0, 7.3, false, MUTED);
    T(p, 'Section as a regular student of this institution.', 123.5, 102.5, 7.3);

    T(p, '..........................................................', 415.2, 79.3, 8.0, false, MUTED);
    T(p, 'Head of Institution Signature & Seal', 414.0, 67.4, 7.4, true, NAVY);
  }

  // ---------------- PAGE 4 ENGLISH ----------------
  {
    const p = pages[3];
    TC(p, 'UNIQUE ID (UID) SUPPLEMENTARY INFORMATION FORM', 297.7, 748.5, 13.5, true, NAVY);
    TC(p, '(Additional mandatory BANBEIS IEIMS fields not covered in Pages 1–3)', 297.7, 729.5, 8.5, false, MUTED);

    T(p, '2. Current Institution Enrollment, Scholarship & Extra Categories', 41.3, 701.0, 9.0, true, WHITE);
    Tfit(p, 'First Admission at School', 40.7, 168.0, 679.8, 7.2, true, NAVY);
    Tfit(p, 'First Class:', 175.7, 232.0, 679.8, 7.4, true, NAVY);
    // Date slots: d=384..408, m=413..437, y=456.5..478.5
    Tfit(p, 'First Date:', 318.0, 382.0, 679.8, 7.4, true, NAVY);
    T(p, '/', 409.5, 679.8, 7.5, true, NAVY);
    T(p, '/ 20', 439.5, 679.8, 7.5, true, NAVY);

    // Status ☐: transfer(218.0, 241.1), repeater(304.3, 327.6), merit(411.9, 435.1), other(513.6, 536.9)
    Tfit(p, 'Student Status & Grants', 40.7, 168.0, 658.6, 7.2, true, NAVY);
    Tfit(p, 'Transfer:', 175.7, 216.5, 658.6, 6.9, true, NAVY);
    Tfit(p, 'Y', 227.2, 239.8, 658.6, 6.8);
    Tfit(p, 'No', 250.3, 265.0, 658.6, 6.8);
    Tfit(p, '| Rep:', 266.5, 303.0, 658.6, 6.9, true, NAVY);
    Tfit(p, 'Y', 313.5, 326.2, 658.6, 6.8);
    Tfit(p, 'No', 336.8, 358.0, 658.6, 6.8);
    Tfit(p, '| Merit:', 362.0, 410.5, 658.6, 6.9, true, NAVY);
    Tfit(p, 'Y', 421.1, 433.8, 658.6, 6.8);
    Tfit(p, 'No', 444.3, 464.0, 658.6, 6.8);
    Tfit(p, '| Other:', 467.0, 512.2, 658.6, 6.9, true, NAVY);
    Tfit(p, 'Y', 522.8, 535.5, 658.6, 6.8);
    Tfit(p, 'No', 546.0, 557.0, 658.6, 6.8);

    // Shift/Stream ☐: evening(198.9), voc(262.1), gen(305.6), hifz(345.9), muj(417.7)
    Tfit(p, 'Additional Shift & Stream', 40.7, 168.0, 637.3, 7.2, true, NAVY);
    Tfit(p, 'Shift:', 175.7, 197.5, 637.3, 7.0, true, NAVY);
    Tfit(p, 'Evening', 208.2, 234.0, 637.3, 6.9);
    Tfit(p, '| Str:', 236.5, 260.8, 637.3, 6.9, true, NAVY);
    Tfit(p, 'Voc.', 271.5, 304.2, 637.3, 6.9);
    Tfit(p, 'Gen.', 315.0, 344.5, 637.3, 6.9);
    Tfit(p, 'Hifzul Quran', 355.2, 416.2, 637.3, 6.8);
    Tfit(p, 'Mujabbid', 427.0, 520.0, 637.3, 6.9);

    T(p, '3. Previous Class Exam Results & Subject-Wise Marks', 41.3, 601.6, 9.0, true, WHITE);
    T(p, 'Class / Exam', 52.0, 580.5, 7.4, true, NAVY);
    T(p, 'Roll No.', 138.0, 580.5, 7.4, true, NAVY);
    T(p, 'Previous Institution Name', 214.0, 580.5, 7.4, true, NAVY);
    T(p, 'EIIN', 348.0, 580.5, 7.4, true, NAVY);
    T(p, 'Board', 410.0, 580.5, 7.4, true, NAVY);
    T(p, 'GPA', 459.0, 580.5, 7.4, true, NAVY);
    T(p, 'Pass Year', 504.0, 580.5, 7.4, true, NAVY);

    const exams = [
      [561.5, 'PEC / Equivalent'],
      [542.3, 'Class 6'],
      [523.0, 'Class 7'],
      [503.7, 'JSC / Equivalent'],
      [484.5, 'Class 9 / 9 Voc.'],
    ];
    for (const [y, lbl] of exams) T(p, lbl, 39.5, y, 7.3, true, INK);

    T(p, 'Previous Exam Subjects (1–5)', 38.5, 453.3, 7.1, true, NAVY);
    T(p, 'Marks', 202.0, 453.3, 7.1, true, NAVY);
    T(p, 'GP', 258.0, 453.3, 7.1, true, NAVY);
    T(p, 'Previous Exam Subjects (6–10 / Opt.)', 299.2, 453.3, 7.1, true, NAVY);
    T(p, 'Marks', 463.0, 453.3, 7.1, true, NAVY);
    T(p, 'GP', 518.0, 453.3, 7.1, true, NAVY);
    const markYs = [435.0, 415.9, 396.8, 377.8, 358.7];
    markYs.forEach((y, i) => {
      T(p, `${i + 1}.`, 38.5, y, 7.4, true, NAVY);
      T(p, `${i + 6}.`, 299.2, y, 7.4, true, NAVY);
    });

    // Section 4 Co-Curricular / Hobbies / Participation — clamped strictly between manifest checkboxes!
    T(p, '4. Co-Curricular Activities, Hobbies & Achievements', 43.8, 326.2, 9.0, true, WHITE);
    Tfit(p, 'Co-Curricular (Tick)', 42.7, 165.0, 305.0, 7.1, true, NAVY);
    // Row 1 ☐: 169.0, 198.4, 244.7, 286.0, 335.6, 401.9, 443.0, 486.7
    Tfit(p, 'Scout', 177.2, 197.2, 305.0, 6.2);
    Tfit(p, 'Girl Guide', 206.6, 243.5, 305.0, 6.2);
    Tfit(p, 'BNCC', 252.9, 284.8, 305.0, 6.2);
    Tfit(p, 'Red Cresc.', 294.2, 334.4, 305.0, 6.2);
    Tfit(p, 'Cabinet', 343.8, 400.7, 305.0, 6.2);
    Tfit(p, 'Health', 410.1, 441.8, 305.0, 6.2);
    Tfit(p, 'Counsel', 451.2, 485.5, 305.0, 6.2);
    Tfit(p, 'Annual Sp.', 494.9, 553.0, 305.0, 6.2);
    // Row 2 ☐: 218.4, 367.0, 414.6, 456.1, 490.2
    Tfit(p, 'Culture', 169.0, 217.0, 291.2, 6.2);
    Tfit(p, 'Football/Cricket/Volley/Indoor', 226.6, 365.5, 291.2, 6.2);
    Tfit(p, 'Sci. Fair', 375.2, 413.4, 291.2, 6.2);
    Tfit(p, 'Tree Pl.', 422.8, 454.8, 291.2, 6.2);
    Tfit(p, 'Blood', 464.3, 489.0, 291.2, 6.2);
    Tfit(p, 'Debate', 498.4, 553.0, 291.2, 6.2);
    // Row 3 ☐: 169.0
    Tfit(p, 'Hamd-Naat / Qiraat / Azan', 177.2, 340.0, 277.0, 6.4);

    Tfit(p, "Student's Hobbies (Tick)", 43.0, 165.0, 258.0, 7.1, true, NAVY);
    // Hobbies Row 1 ☐: 169.0, 207.3, 239.7, 274.5, 332.1, 364.1, 388.6, 418.2, 444.9, 487.5
    Tfit(p, 'Agri.', 177.2, 206.1, 258.0, 6.1);
    Tfit(p, 'Read', 215.5, 238.5, 258.0, 6.1);
    Tfit(p, 'Art', 247.9, 273.3, 258.0, 6.1);
    Tfit(p, 'Poetry', 282.7, 330.9, 258.0, 6.1);
    Tfit(p, 'Recite', 340.3, 362.9, 258.0, 6.0);
    Tfit(p, 'Dnc', 372.3, 387.4, 258.0, 5.9);
    Tfit(p, 'Music', 396.8, 417.0, 258.0, 5.9);
    Tfit(p, 'Essay', 426.4, 443.7, 258.0, 5.9);
    Tfit(p, 'Garden', 453.1, 486.3, 258.0, 6.0);
    Tfit(p, 'Service', 495.7, 553.0, 258.0, 6.1);
    // Hobbies Row 2 ☐: 169.0, 203.4, 235.6, 262.6, 293.6, 323.8
    Tfit(p, 'Acting', 177.2, 202.2, 244.0, 6.1);
    Tfit(p, 'Riding', 211.6, 234.4, 244.0, 6.1);
    Tfit(p, 'Travel', 243.8, 261.4, 244.0, 6.0);
    Tfit(p, 'Trek', 270.8, 292.4, 244.0, 6.0);
    Tfit(p, 'Swim', 301.8, 322.6, 244.0, 6.0);
    Tfit(p, 'Other', 332.0, 420.0, 244.0, 6.2);

    Tfit(p, 'Highest Participation / Award', 43.0, 165.0, 224.9, 6.9, true, NAVY);
    // Lit/Culture ☐: 222.8, 270.9, 307.9, 334.9, 363.1, 392.7 | Award ☐: 480.5, 499.1
    Tfit(p, 'Lit./Culture:', 169.0, 221.5, 225.0, 6.2, true, NAVY);
    Tfit(p, 'School', 231.0, 269.6, 225.0, 6.0);
    Tfit(p, 'Upazila', 279.1, 306.6, 225.0, 6.0);
    Tfit(p, 'Dist.', 316.1, 333.6, 225.0, 5.9);
    Tfit(p, 'Div.', 343.1, 361.8, 225.0, 5.9);
    Tfit(p, 'Natl.', 371.3, 391.4, 225.0, 5.9);
    Tfit(p, 'Intl.', 400.9, 434.0, 225.0, 6.0);
    Tfit(p, 'Award:', 445.0, 479.0, 225.0, 6.0, true, NAVY);
    Tfit(p, 'Y', 488.7, 498.0, 225.0, 6.0);
    Tfit(p, 'No', 507.4, 553.0, 225.0, 6.0);

    // Sports/Creativity ☐: 231.5, 279.8, 316.6, 343.6, 371.8, 401.6 | Award ☐: 489.3, 507.8
    Tfit(p, 'Sports/Creat.:', 169.0, 230.2, 211.0, 6.2, true, NAVY);
    Tfit(p, 'School', 239.7, 278.5, 211.0, 6.0);
    Tfit(p, 'Upazila', 288.0, 315.3, 211.0, 6.0);
    Tfit(p, 'Dist.', 324.8, 342.3, 211.0, 5.9);
    Tfit(p, 'Div.', 351.8, 370.5, 211.0, 5.9);
    Tfit(p, 'Natl.', 380.0, 400.3, 211.0, 5.9);
    Tfit(p, 'Intl.', 409.8, 444.0, 211.0, 6.0);
    Tfit(p, 'Award:', 454.0, 488.0, 211.0, 6.0, true, NAVY);
    Tfit(p, 'Y', 497.5, 506.6, 211.0, 6.0);
    Tfit(p, 'No', 516.0, 553.0, 211.0, 6.0);
  }

  // ---------------- PAGE 5 ENGLISH ----------------
  {
    const p = pages[4];
    // Upper Admit Card
    TC(p, 'Applicant', 510.3, 769, 6.8, true, MUTED);
    TC(p, 'Passport Photo', 510.3, 758, 6.6, true, MUTED);
    TC(p, '(Attested)', 510.3, 748, 6.6, false, MUTED);

    TC(p, 'ADMISSION TEST ADMIT CARD', 290.5, 724.0, 12.5, true, WHITE);
    Tfit(p, 'Roll No.:', 48.2, 98.0, 695.1, 8.2, true, NAVY);
    Tfit(p, 'Form:', 217.5, 251.5, 695.1, 8.2, true, NAVY);
    Tfit(p, 'Year: 20', 372.2, 418.0, 695.1, 8.2, true, NAVY);
    T(p, "Student's Name (Bengali):", 48.2, 676.0, 8.2, true, NAVY);
    Tfit(p, 'Class:', 372.2, 418.0, 676.0, 8.2, true, NAVY);
    T(p, '__________________________________________________________', 48.2, 660.7, 8.4, false, MUTED);

    // Shift ☐: 398.4 (Morning), 436.9 (Day), 469.7 (Single)
    T(p, "Student's Name (English — BLOCK):", 48.2, 641.6, 8.2, true, NAVY);
    Tfit(p, 'Shift:', 372.2, 396.8, 642.0, 7.6, true, NAVY);
    Tfit(p, 'Morn.', 408.2, 435.5, 642.0, 7.2);
    Tfit(p, 'Day', 446.8, 468.2, 642.0, 7.2);
    Tfit(p, 'Single', 479.8, 540.0, 642.0, 7.4, true, INK);

    // Version ☐: 398.1 (Bangla), 435.1 (English)
    T(p, '__________________________________________________________', 48.2, 626.3, 8.4, false, MUTED);
    Tfit(p, 'Ver.:', 372.2, 396.5, 626.8, 7.6, true, NAVY);
    Tfit(p, 'Bangla', 408.0, 433.8, 626.8, 7.2);
    Tfit(p, 'English', 445.0, 540.0, 626.8, 7.2);

    T(p, "Father's Name:", 48.2, 607.1, 8.2, true, NAVY);
    T(p, "Mother's Name:", 217.5, 607.1, 8.2, true, NAVY);
    T(p, 'Mobile No.:', 372.2, 607.1, 8.2, true, NAVY);
    T(p, '_____________________________', 48.2, 591.9, 8.4, false, MUTED);
    T(p, '_____________________________', 217.5, 591.9, 8.4, false, MUTED);
    // Preprinted 01 before p5_admit_mobile (x=386.5)
    T(p, '01', 372.5, 591.9, 9.8, true, NAVY);

    Tfit(p, 'Exam Date & Day:', 48.2, 130.0, 569.7, 8.0, true, NAVY);
    Tfit(p, 'Exam Time:', 217.5, 270.0, 569.7, 8.0, true, NAVY);
    Tfit(p, 'Centre & Room:', 372.2, 458.0, 569.7, 8.0, true, NAVY);

    T(p, 'Instructions for Examinees:', 41.8, 546.6, 7.4, true, NAVY);
    T(p, '(1) Take your assigned seat with this Admit Card at least 30 minutes before the examination begins.', 41.8, 532.6, 7.2);
    T(p, '(2) Bring pens, pencils, and a geometry box. Mobile phones and electronic devices are strictly prohibited.', 41.8, 518.7, 7.2);
    T(p, '(3) No examinee will be permitted to sit for the examination without this Admit Card.', 41.8, 504.8, 7.2);

    T(p, '........................................', 88.2, 465.4, 7.6, false, MUTED);
    T(p, '........................................', 256.0, 465.4, 7.6, false, MUTED);
    T(p, '........................................', 423.8, 465.4, 7.6, false, MUTED);
    TC(p, "Examinee's Signature", 142.0, 454.5, 7.2, true, NAVY);
    TC(p, 'Exam Controller / Convener', 310.0, 454.5, 7.2, true, NAVY);
    TC(p, 'Head of Institution Signature & Seal', 478.0, 454.5, 7.2, true, NAVY);

    // Orange Cut Line
    TC(p, '--------------------------------------- CUT ALONG THIS LINE ---------------------------------------', 297.7, 425.2, 7.8, true, ACCENT);

    // Lower Admission Confirmation Slip
    TC(p, 'Applicant', 510.3, 370, 6.8, true, MUTED);
    TC(p, 'Passport Photo', 510.3, 359, 6.6, true, MUTED);
    TC(p, '(Attested)', 510.3, 349, 6.6, false, MUTED);

    TC(p, 'ADMISSION CONFIRMATION SLIP', 290.5, 325.2, 12.5, true, WHITE);
    // Align Academic Year 20___ directly with p5_confirm_year (x=474, y=299.6)
    Tfit(p, 'This is to confirm that the student named below has completed all admission formalities for Academic Year 20', 41.8, 472.5, 299.6, 7.4);
    T(p, '______', 474.0, 299.0, 7.4, false, MUTED);
    T(p, 'and is hereby finally admitted as a regular student of this institution.', 41.8, 285.6, 7.4);

    T(p, "Student's Name (Bengali):", 46.2, 261.8, 8.2, true, NAVY);
    T(p, "Student's Name (English):", 302.9, 261.8, 8.2, true, NAVY);
    T(p, '__________________________________________________', 46.2, 248.1, 8.0, false, MUTED);
    T(p, '__________________________________________________', 302.9, 248.1, 8.0, false, MUTED);
    Tfit(p, 'Father:', 46.2, 84.5, 226.3, 8.0, true, NAVY);
    Tfit(p, 'Mother:', 302.9, 340.5, 226.3, 8.0, true, NAVY);

    Tfit(p, 'Class:', 46.2, 94.5, 200.6, 7.8, true, NAVY);
    Tfit(p, '| Sec:', 192.0, 218.5, 200.6, 7.8, true, NAVY);
    Tfit(p, 'Class Roll:', 302.9, 350.5, 200.6, 7.8, true, NAVY);
    Tfit(p, '| Shift/Ver:', 424.0, 473.5, 200.6, 7.5, true, NAVY);

    Tfit(p, 'Student ID:', 46.2, 96.5, 174.9, 7.8, true, NAVY);
    Tfit(p, 'eSIF:', 194.0, 225.5, 174.9, 7.8, true, NAVY);
    Tfit(p, 'Paid Fee (BDT):', 302.9, 390.5, 174.9, 7.6, true, NAVY);
    Tfit(p, 'Receipt:', 446.0, 478.5, 174.9, 7.6, true, NAVY);

    T(p, 'Note: Present this Admission Confirmation Slip to the Class Teacher to collect the Student ID Card and textbooks.', 41.8, 148.8, 7.4);
    T(p, 'Regular class attendance is mandatory from the announced starting date.', 41.8, 135.3, 7.4);

    T(p, '........................................', 88.2, 94.8, 7.6, false, MUTED);
    T(p, '........................................', 256.0, 94.8, 7.6, false, MUTED);
    T(p, '........................................', 423.8, 94.8, 7.6, false, MUTED);
    TC(p, 'Accountant / Office Assistant', 142.0, 83.8, 7.2, true, NAVY);
    TC(p, 'Admission Convener / Class Teacher', 310.0, 83.8, 7.2, true, NAVY);
    TC(p, 'Head of Institution Signature & Seal', 478.0, 83.8, 7.2, true, NAVY);
  }

  pdfDoc.setTitle('Student Admission & Registration Form Template (English)');
  pdfDoc.setAuthor('');
  pdfDoc.setSubject('5-Page Bangladesh Secondary School Admission & Registration Form (English Edition)');
  pdfDoc.setCreator('VibeDesk');
  pdfDoc.setProducer('VibeDesk Vector PDF Engine');

  const outBytes = await pdfDoc.save({ useObjectStreams: false });
  fs.writeFileSync(OUT_EN_TEMPLATE, outBytes);
  console.log(`✓ Wrote English template: ${OUT_EN_TEMPLATE} (${outBytes.length} bytes)`);
}

async function main() {
  await buildBengaliTemplate();
  await buildEnglishTemplate();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
