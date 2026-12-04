import JSZip from 'jszip';
import { PDFDocument } from 'pdf-lib';
import { FormDefinition } from '../data/formRegistry';
import { getFieldsForFormSeed, SmartFormField } from '../data/bangladeshFormsCatalog';
import {
  BD_GOV_LOGO_URL,
  PMEAT_LOGO_URL,
  A4_LOGICAL_WIDTH,
  A4_LOGICAL_HEIGHT,
} from '../components/forms/UpobrittiVectorDocument';
import type { PdfExportProgressCallback } from './formVectorPdfExporter';
import { isMarriageDivorceTemplate } from '../data/marriageDivorceFormsData';
import {
  renderMarriageDivorceFormPages,
  exportMarriageDivorceDocx,
} from './marriageDivorceExporter';

export interface UniversalFormValues {
  fields: Record<string, string>;
  photoDataUrl?: string;
  signatureDataUrl?: string;
}

export interface UniversalExportResult {
  blob: Blob;
  filename: string;
  sizeBytes: number;
  pageCount: number;
}

const EXPORT_SCALE = 2480 / A4_LOGICAL_WIDTH;
const THUMB_SCALE = 480 / A4_LOGICAL_WIDTH;

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

function loadCachedImage(src?: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  const existing = imageCache.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
  imageCache.set(src, promise);
  return promise;
}

function drawImageFitted(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  mode: 'contain' | 'cover' = 'contain'
) {
  if (!img.naturalWidth || !img.naturalHeight) return;
  if (mode === 'cover') {
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const sw = w / scale;
    const sh = h / scale;
    const sx = (img.naturalWidth - sw) / 2;
    const sy = (img.naturalHeight - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  } else {
    const scale = Math.min(w / img.naturalWidth, h / scaleDivisor(img.naturalHeight, h));
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }
}

function scaleDivisor(natural: number, target: number): number {
  return natural > 0 ? natural : target;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  font: string
): string[] {
  ctx.font = font;
  const rawParagraphs = (text || '').split(/\r?\n/);
  const lines: string[] = [];

  for (const para of rawParagraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines.length > 0 ? lines : [''];
}

function yieldFrame(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => setTimeout(resolve, 12));
    } else {
      setTimeout(resolve, 16);
    }
  });
}

async function canvasToJpegBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  if (typeof canvas.toBlob === 'function') {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.94)
    );
    if (blob) {
      return new Uint8Array(await blob.arrayBuffer());
    }
  }
  const url = canvas.toDataURL('image/jpeg', 0.94);
  const base64 = url.split(',')[1] || '';
  const bin = atob(base64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

const BN_NUMS = ['১', '২', '৩', '৪', '৫'];

interface ComputedRow {
  field: SmartFormField;
  value: string;
  lines: string[];
  rowHeight: number;
}

export async function renderUniversalFormPages(
  form: FormDefinition,
  values: UniversalFormValues,
  mode: 'filled' | 'blank',
  scale: number
): Promise<HTMLCanvasElement[]> {
  if (isMarriageDivorceTemplate(form.templateVariant)) {
    return renderMarriageDivorceFormPages(form, values, mode, scale);
  }

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore
    }
  }

  const [bdLogo, pmeatLogo, photoImg, sigImg] = await Promise.all([
    form.logoMode === 'bd-govt' || form.logoMode === 'pmeat'
      ? loadCachedImage(BD_GOV_LOGO_URL)
      : Promise.resolve(null),
    form.logoMode === 'pmeat'
      ? loadCachedImage(PMEAT_LOGO_URL)
      : Promise.resolve(null),
    mode === 'filled' && form.supportsPhoto && values.photoDataUrl
      ? loadCachedImage(values.photoDataUrl)
      : Promise.resolve(null),
    mode === 'filled' && form.supportsSignature && values.signatureDataUrl
      ? loadCachedImage(values.signatureDataUrl)
      : Promise.resolve(null),
  ]);

  const fields = getFieldsForFormSeed(form.seed);
  const L = 44;
  const R = A4_LOGICAL_WIDTH - 44;
  const CW = R - L;
  const LABEL_W = 248;
  const VALUE_W = CW - LABEL_W;

  // Measure row heights using offscreen canvas
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d')!;
  const rows: ComputedRow[] = fields.map((field) => {
    const val = mode === 'filled' ? (values.fields[field.key] || '').trim() : '';
    const font = field.mono
      ? '700 14.5px "JetBrains Mono", monospace'
      : '700 14.5px "Noto Serif Bengali", "DM Sans", sans-serif';
    const lines = val ? wrapLines(mctx, val, VALUE_W - 22, font) : [''];
    const labelLines = wrapLines(
      mctx,
      field.labelBn,
      LABEL_W - 20,
      '600 13.5px "Noto Serif Bengali", sans-serif'
    );
    const neededLines = Math.max(
      lines.length,
      labelLines.length,
      field.type === 'textarea' ? 2 : 1
    );
    const minH = field.type === 'textarea' ? 54 : 38;
    const rowHeight = Math.max(minH, 16 + neededLines * 20);
    return { field, value: val, lines, rowHeight };
  });

  // Paginate rows cleanly across A4 sheets
  const headerBottomY = form.supportsPhoto ? 186 : 162;
  const maxBodyBottomPage1 = 964;
  const maxBodyBottomNext = 974;

  const pageSlices: ComputedRow[][] = [[]];
  let cursorY = headerBottomY + 14;
  for (const row of rows) {
    const limit = pageSlices.length === 1 ? maxBodyBottomPage1 : maxBodyBottomNext;
    if (cursorY + row.rowHeight > limit && pageSlices[pageSlices.length - 1].length > 0) {
      pageSlices.push([]);
      cursorY = 104;
    }
    pageSlices[pageSlices.length - 1].push(row);
    cursorY += row.rowHeight;
  }

  const totalPages = pageSlices.length;
  const canvases: HTMLCanvasElement[] = [];

  for (let p = 0; p < totalPages; p++) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(A4_LOGICAL_WIDTH * scale);
    canvas.height = Math.round(A4_LOGICAL_HEIGHT * scale);
    const ctx = canvas.getContext('2d')!;
    ctx.scale(scale, scale);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, A4_LOGICAL_WIDTH, A4_LOGICAL_HEIGHT);

    if (p === 0) {
      // Top Institutional Header (Centered along full A4 width)
      if (bdLogo) {
        drawImageFitted(ctx, bdLogo, L, 34, 62, 62, 'contain');
      }
      if (pmeatLogo) {
        drawImageFitted(ctx, pmeatLogo, R - 62, 34, 62, 62, 'contain');
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#0F172A';
      if (form.logoMode !== 'none') {
        ctx.font = '700 16px "Noto Serif Bengali", sans-serif';
        ctx.fillText('গণপ্রজাতন্ত্রী বাংলাদেশ সরকার', A4_LOGICAL_WIDTH / 2, 34);
      }
      ctx.font = '600 13.5px "Noto Serif Bengali", sans-serif';
      ctx.fillStyle = '#334155';
      ctx.fillText(form.authority, A4_LOGICAL_WIDTH / 2, form.logoMode !== 'none' ? 58 : 42, CW - 150);

      // Form Title Banner
      ctx.font = '700 18.5px "Noto Serif Bengali", sans-serif';
      ctx.fillStyle = '#0F172A';
      const titleLines = wrapLines(
        ctx,
        form.bengaliTitle,
        form.supportsPhoto ? CW - 230 : CW - 130,
        '700 18.5px "Noto Serif Bengali", sans-serif'
      );
      let ty = form.logoMode !== 'none' ? 88 : 74;
      for (const tl of titleLines.slice(0, 2)) {
        ctx.fillText(tl, A4_LOGICAL_WIDTH / 2, ty);
        ty += 24;
      }

      if (form.formCode) {
        ctx.font = '600 12.5px "Noto Serif Bengali", sans-serif';
        ctx.fillStyle = '#475569';
        ctx.fillText(`ফরম পরিচিতি: ${form.formCode}`, A4_LOGICAL_WIDTH / 2, ty + 2);
      }

      // Optional Applicant Photo Frame (top-right)
      if (form.supportsPhoto) {
        const px = R - 96;
        const py = 54;
        const pw = 96;
        const ph = 112;
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.25;
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeRect(px, py, pw, ph);
        if (photoImg) {
          drawImageFitted(ctx, photoImg, px + 2, py + 2, pw - 4, ph - 4, 'cover');
        } else {
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#64748B';
          ctx.font = '500 11px "Noto Serif Bengali", sans-serif';
          ctx.fillText('আবেদনকারীর', px + pw / 2, py + ph / 2 - 9);
          ctx.fillText('সত্যায়িত ছবি', px + pw / 2, py + ph / 2 + 9);
        }
      }

      // Divider rule
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(L, headerBottomY);
      ctx.lineTo(R, headerBottomY);
      ctx.stroke();
    } else {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#334155';
      ctx.font = '700 14px "Noto Serif Bengali", sans-serif';
      ctx.fillText(form.bengaliTitle, A4_LOGICAL_WIDTH / 2, 42, CW);
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(L, 74);
      ctx.lineTo(R, 74);
      ctx.stroke();
    }

    // Draw Table Rows
    let y = p === 0 ? headerBottomY + 14 : 92;
    for (const row of pageSlices[p]) {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(L, y, LABEL_W, row.rowHeight);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(L + LABEL_W, y, VALUE_W, row.rowHeight);

      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.1;
      ctx.strokeRect(L, y, LABEL_W, row.rowHeight);
      ctx.strokeRect(L + LABEL_W, y, VALUE_W, row.rowHeight);

      // Label text
      const labelLines = wrapLines(
        ctx,
        row.field.labelBn,
        LABEL_W - 20,
        '600 13.5px "Noto Serif Bengali", sans-serif'
      );
      ctx.fillStyle = '#0F172A';
      ctx.font = '600 13.5px "Noto Serif Bengali", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const labelStartY = y + Math.max(9, (row.rowHeight - labelLines.length * 18) / 2);
      labelLines.forEach((line, idx) => {
        ctx.fillText(line, L + 10, labelStartY + idx * 18);
      });

      // Value text
      if (row.value) {
        ctx.font = row.field.mono
          ? '700 14.5px "JetBrains Mono", monospace'
          : '700 14.5px "Noto Serif Bengali", "DM Sans", sans-serif';
        ctx.fillStyle = '#0F172A';
        const valStartY = y + Math.max(9, (row.rowHeight - row.lines.length * 20) / 2);
        row.lines.forEach((line, idx) => {
          ctx.fillText(line, L + LABEL_W + 11, valStartY + idx * 20, VALUE_W - 22);
        });
      }

      y += row.rowHeight;
    }

    // Signature & Declaration Area on last page
    if (p === totalPages - 1) {
      const sigY = Math.max(y + 42, 976);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = '400 12.5px "Noto Serif Bengali", sans-serif';
      ctx.fillStyle = '#334155';
      ctx.fillText('উপরে প্রদত্ত সকল তথ্য আমার জ্ঞান ও বিশ্বাসমতে সত্য ও নির্ভুল।', L, Math.min(y + 16, sigY - 26));

      ctx.font = '600 13px "Noto Serif Bengali", sans-serif';
      ctx.fillStyle = '#0F172A';
      ctx.fillText('তারিখ: .........................', L, sigY + 34);

      if (form.supportsSignature) {
        if (sigImg) {
          drawImageFitted(ctx, sigImg, R - 180, sigY - 8, 160, 42, 'contain');
        }
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(R - 200, sigY + 36);
        ctx.lineTo(R, sigY + 36);
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillText('আবেদনকারীর স্বাক্ষর ও সীল (প্রযোজ্য হলে)', R - 100, sigY + 42);
      }
    }

    // Footer line on every page
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(L, A4_LOGICAL_HEIGHT - 56);
    ctx.lineTo(R, A4_LOGICAL_HEIGHT - 56);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#334155';
    ctx.font = '700 12.5px "Noto Serif Bengali", sans-serif';
    ctx.fillText(
      `পৃষ্ঠা ${BN_NUMS[p] ?? String(p + 1)} (${BN_NUMS[totalPages - 1] ?? String(totalPages)})`,
      A4_LOGICAL_WIDTH / 2,
      A4_LOGICAL_HEIGHT - 46
    );
    ctx.fillStyle = '#64748B';
    ctx.font = '500 11px "DM Sans", sans-serif';
    ctx.fillText('Form Filled by VibeDesk.si', A4_LOGICAL_WIDTH / 2, A4_LOGICAL_HEIGHT - 27);

    canvases.push(canvas);
  }

  return canvases;
}

export async function generateUniversalFormThumbnailDataUrl(
  form: FormDefinition
): Promise<string> {
  const sample = form.seed.sampleValues ?? {};
  const canvases = await renderUniversalFormPages(
    form,
    { fields: sample },
    Object.keys(sample).length > 0 ? 'filled' : 'blank',
    THUMB_SCALE
  );
  return canvases[0].toDataURL('image/png');
}

export async function exportUniversalFormPdf(
  form: FormDefinition,
  values: UniversalFormValues,
  mode: 'filled' | 'blank',
  onProgress?: PdfExportProgressCallback
): Promise<UniversalExportResult> {
  onProgress?.(1, 2, 'ডকুমেন্ট প্রস্তুত করা হচ্ছে...');
  await yieldFrame();

  const canvases = await renderUniversalFormPages(form, values, mode, EXPORT_SCALE);
  const outDoc = await PDFDocument.create();
  outDoc.setTitle(`${form.title} (${mode === 'blank' ? 'Blank' : 'Filled'})`);
  outDoc.setCreator('VibeDesk Form Filler (vibedesk.si)');

  const A4_PT_W = 595.28;
  const A4_PT_H = 841.89;

  for (let i = 0; i < canvases.length; i++) {
    onProgress?.(
      i + 1,
      canvases.length + 1,
      `পৃষ্ঠা ${BN_NUMS[i] ?? i + 1} / ${BN_NUMS[canvases.length - 1] ?? canvases.length} তৈরি হচ্ছে...`
    );
    await yieldFrame();
    const jpgBytes = await canvasToJpegBytes(canvases[i]);
    const embedded = await outDoc.embedJpg(jpgBytes);
    const page = outDoc.addPage([A4_PT_W, A4_PT_H]);
    page.drawImage(embedded, { x: 0, y: 0, width: A4_PT_W, height: A4_PT_H });
  }

  onProgress?.(canvases.length + 1, canvases.length + 1, 'PDF ফাইল চূড়ান্ত করা হচ্ছে...');
  await yieldFrame();

  const outBytes = await outDoc.save();
  const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
  const suffix = mode === 'blank' ? 'blank' : 'filled';
  const filename = `${form.slug}-${suffix}-vibedesk.pdf`;

  return {
    blob,
    filename,
    sizeBytes: outBytes.byteLength,
    pageCount: canvases.length,
  };
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function exportUniversalFormDocx(
  form: FormDefinition,
  values: UniversalFormValues,
  mode: 'filled' | 'blank',
  onProgress?: PdfExportProgressCallback
): Promise<UniversalExportResult> {
  if (isMarriageDivorceTemplate(form.templateVariant)) {
    return exportMarriageDivorceDocx(form, values, mode, onProgress);
  }

  onProgress?.(1, 2, 'Word (.docx) টেমপ্লেট সাজানো হচ্ছে...');
  await yieldFrame();

  const fields = getFieldsForFormSeed(form.seed);

  const tableRowsXml = fields
    .map((f) => {
      const rawVal = mode === 'filled' ? (values.fields[f.key] || '').trim() : '';
      const displayVal = rawVal || ' ';
      return `
      <w:tr>
        <w:trPr><w:trHeight w:val="${f.type === 'textarea' ? 680 : 460}"/></w:trPr>
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="3400" w:type="dxa"/>
            <w:shd w:val="clear" w:color="auto" w:fill="F8FAFC"/>
            <w:vAlign w:val="center"/>
          </w:tcPr>
          <w:p>
            <w:pPr><w:spacing w:before="60" w:after="60"/></w:pPr>
            <w:r>
              <w:rPr><w:b/><w:sz w:val="22"/><w:rFonts w:ascii="Noto Serif Bengali" w:hAnsi="Noto Serif Bengali" w:cs="Noto Serif Bengali"/></w:rPr>
              <w:t>${escapeXml(f.labelBn)}</w:t>
            </w:r>
          </w:p>
        </w:tc>
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="6200" w:type="dxa"/>
            <w:vAlign w:val="center"/>
          </w:tcPr>
          <w:p>
            <w:pPr><w:spacing w:before="60" w:after="60"/></w:pPr>
            <w:r>
              <w:rPr>${rawVal ? '<w:b/>' : ''}<w:sz w:val="22"/><w:rFonts w:ascii="Noto Serif Bengali" w:hAnsi="Noto Serif Bengali" w:cs="Noto Serif Bengali"/></w:rPr>
              <w:t xml:space="preserve">${escapeXml(displayVal)}</w:t>
            </w:r>
          </w:p>
        </w:tc>
      </w:tr>`;
    })
    .join('\n');

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${
      form.logoMode !== 'none'
        ? `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="40"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="28"/></w:rPr><w:t>গণপ্রজাতন্ত্রী বাংলাদেশ সরকার</w:t></w:r></w:p>`
        : ''
    }
    <w:p>
      <w:pPr><w:jc w:val="center"/><w:spacing w:after="80"/></w:pPr>
      <w:r><w:rPr><w:sz w:val="22"/><w:color w:val="334155"/></w:rPr><w:t>${escapeXml(form.authority)}</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="center"/><w:spacing w:after="160"/></w:pPr>
      <w:r><w:rPr><w:b/><w:sz w:val="30"/></w:rPr><w:t>${escapeXml(form.bengaliTitle)}</w:t></w:r>
    </w:p>
    ${
      form.formCode
        ? `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="160"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/><w:color w:val="475569"/></w:rPr><w:t>ফরম কোড: ${escapeXml(form.formCode)}</w:t></w:r></w:p>`
        : ''
    }
    <w:tbl>
      <w:tblPr>
        <w:tblW w:w="9600" w:type="dxa"/>
        <w:tblBorders>
          <w:top w:val="single" w:sz="6" w:space="0" w:color="0F172A"/>
          <w:left w:val="single" w:sz="6" w:space="0" w:color="0F172A"/>
          <w:bottom w:val="single" w:sz="6" w:space="0" w:color="0F172A"/>
          <w:right w:val="single" w:sz="6" w:space="0" w:color="0F172A"/>
          <w:insideH w:val="single" w:sz="4" w:space="0" w:color="334155"/>
          <w:insideV w:val="single" w:sz="4" w:space="0" w:color="334155"/>
        </w:tblBorders>
        <w:tblCellMar>
          <w:top w:w="90" w:type="dxa"/>
          <w:left w:w="130" w:type="dxa"/>
          <w:bottom w:w="90" w:type="dxa"/>
          <w:right w:w="130" w:type="dxa"/>
        </w:tblCellMar>
      </w:tblPr>
      <w:tblGrid>
        <w:gridCol w:w="3400"/>
        <w:gridCol w:w="6200"/>
      </w:tblGrid>
      ${tableRowsXml}
    </w:tbl>
    <w:p><w:pPr><w:spacing w:before="280" w:after="120"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>অঙ্গীকার: উপরে বর্ণিত সকল তথ্য আমার জ্ঞান ও বিশ্বাসমতে সত্য ও সঠিক।</w:t></w:r></w:p>
    <w:p><w:pPr><w:spacing w:before="320" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="21"/></w:rPr><w:t>তারিখ: ..........................                    আবেদনকারীর স্বাক্ষর: .......................................</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="360"/></w:pPr><w:r><w:rPr><w:sz w:val="18"/><w:color w:val="64748B"/></w:rPr><w:t>Form Prepared by VibeDesk.si</w:t></w:r></w:p>
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000"/>
    </w:sectPr>
  </w:body>
</w:document>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`;

  const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const wordRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Noto Serif Bengali" w:hAnsi="Noto Serif Bengali" w:cs="Noto Serif Bengali"/>
        <w:sz w:val="22"/>
      </w:rPr>
    </w:rPrDefault>
  </w:docDefaults>
</w:styles>`;

  const zip = new JSZip();
  zip.file('[Content_Types].xml', contentTypesXml);
  zip.folder('_rels')?.file('.rels', relsXml);
  const wordDir = zip.folder('word');
  wordDir?.file('document.xml', documentXml);
  wordDir?.file('styles.xml', stylesXml);
  wordDir?.folder('_rels')?.file('document.xml.rels', wordRelsXml);

  onProgress?.(2, 2, 'Word ফাইল চূড়ান্ত করা হচ্ছে...');
  await yieldFrame();

  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
  const suffix = mode === 'blank' ? 'blank' : 'filled';
  const filename = `${form.slug}-${suffix}-vibedesk.docx`;

  return {
    blob,
    filename,
    sizeBytes: blob.size,
    pageCount: 1,
  };
}
