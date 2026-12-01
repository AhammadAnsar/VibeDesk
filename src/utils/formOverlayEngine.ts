import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { PDFDocument } from 'pdf-lib';
import {
  UpobrittiFormData,
  UPOBRITTI_TEXT_COORDS,
  UPOBRITTI_CHECKBOX_COORDS,
  SOCIOECONOMIC_QUESTIONS,
  UPOBRITTI_PHOTO_BOX,
  UPOBRITTI_SIGNATURE_SLOTS,
} from '../data/upobrittiSchema';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

// Cache loaded PDF documents and rendered page canvases to prevent redundant PDF decoding
const pdfDocCache = new Map<string, Promise<pdfjsLib.PDFDocumentProxy>>();
const basePageCanvasCache = new Map<string, HTMLCanvasElement>();
const thumbnailCache = new Map<string, string>();

export function getCachedPdfDocument(pdfUrl: string): Promise<pdfjsLib.PDFDocumentProxy> {
  let promise = pdfDocCache.get(pdfUrl);
  if (!promise) {
    promise = pdfjsLib.getDocument({ url: pdfUrl }).promise;
    pdfDocCache.set(pdfUrl, promise);
  }
  return promise;
}

export async function renderBasePdfPageCanvas(
  pdfUrl: string,
  pageIndex: number, // 0-indexed
  scale = 1.5
): Promise<HTMLCanvasElement> {
  const cacheKey = `${pdfUrl}::${pageIndex}::${scale}`;
  const cached = basePageCanvasCache.get(cacheKey);
  if (cached) return cached;

  const pdf = await getCachedPdfDocument(pdfUrl);
  const page = await pdf.getPage(pageIndex + 1);
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({ canvasContext: ctx, viewport, canvas } as any).promise;
  basePageCanvasCache.set(cacheKey, canvas);
  return canvas;
}

export async function generatePdfThumbnailDataUrl(pdfUrl: string): Promise<string> {
  const cached = thumbnailCache.get(pdfUrl);
  if (cached) return cached;

  const canvas = await renderBasePdfPageCanvas(pdfUrl, 0, 0.75);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  thumbnailCache.set(pdfUrl, dataUrl);
  return dataUrl;
}

export interface LoadedOverlayMedia {
  photoImg?: HTMLImageElement | null;
  guardianSigImg?: HTMLImageElement | null;
  studentSigImg?: HTMLImageElement | null;
}

export function loadImageElement(dataUrl: string): Promise<HTMLImageElement | null> {
  if (!dataUrl) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

/**
 * Draws typed Bengali/English text, checkmarks, socioeconomic highlights,
 * photo, and signatures directly over a rendered page canvas.
 */
export function drawUpobrittiPageOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  pageIndex: number,
  data: UpobrittiFormData,
  media: LoadedOverlayMedia = {}
): void {
  const dx = (data.offsetXPct || 0) * width;
  const dy = (data.offsetYPct || 0) * height;

  ctx.save();
  ctx.translate(dx, dy);

  const inkColor = '#1E1B4B'; // Deep crisp navy-indigo ink look for clear legibility

  // 1. Draw Text Fields for this page
  for (const target of UPOBRITTI_TEXT_COORDS) {
    if (target.pageIndex !== pageIndex) continue;
    const rawVal = String(data[target.field] ?? '').trim();
    if (!rawVal) continue;
    if (target.skipIfEquals && rawVal === target.skipIfEquals) continue;

    const x = target.xPct * width;
    const y = target.yPct * height;
    const maxW = target.maxWPct * width;
    let fontSize = Math.max(10, Math.round((target.fontSizePct ?? 0.0118) * height));

    const fontFamily = target.mono
      ? "'JetBrains Mono', monospace"
      : "'Noto Sans Bengali', 'DM Sans', sans-serif";

    ctx.font = `600 ${fontSize}px ${fontFamily}`;
    // Shrink font slightly if text is wider than the target box
    while (ctx.measureText(rawVal).width > maxW && fontSize > 8) {
      fontSize -= 1;
      ctx.font = `600 ${fontSize}px ${fontFamily}`;
    }

    ctx.fillStyle = inkColor;
    ctx.textBaseline = 'middle';
    ctx.textAlign = target.align === 'center' ? 'center' : 'left';
    ctx.fillText(rawVal, x, y, maxW);
  }

  // 2. Draw Checkboxes (✓) for this page
  for (const cb of UPOBRITTI_CHECKBOX_COORDS) {
    if (cb.pageIndex !== pageIndex) continue;
    if (String(data[cb.field]) !== cb.expectedValue) continue;

    const cx = cb.xPct * width;
    const cy = cb.yPct * height;
    const tickSize = Math.max(12, Math.round(height * 0.0155));

    ctx.strokeStyle = '#1D4ED8';
    ctx.lineWidth = Math.max(2, Math.round(height * 0.0022));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - tickSize * 0.35, cy);
    ctx.lineTo(cx - tickSize * 0.05, cy + tickSize * 0.32);
    ctx.lineTo(cx + tickSize * 0.45, cy - tickSize * 0.36);
    ctx.stroke();
  }

  // 3. Draw Socioeconomic Multiple-Choice Highlights (Pages 3 & 4)
  for (const q of SOCIOECONOMIC_QUESTIONS) {
    if (q.pageIndex !== pageIndex) continue;
    const selectedVal = String(data[q.key] ?? '').trim();
    if (!selectedVal) continue;

    const opt = q.options.find((o) => o.value === selectedVal);
    if (!opt) continue;

    const ox = opt.xPct * width;
    const oy = opt.yPct * height;
    const rx = (opt.wPct * width) / 2;
    const ry = Math.max(8, height * 0.009);

    // Draw a neat oval highlight + underline around the selected answer
    ctx.strokeStyle = '#1D4ED8';
    ctx.lineWidth = Math.max(1.6, height * 0.0017);
    ctx.beginPath();
    ctx.ellipse(ox, oy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Small tick mark right above-left of the selected option
    const t = Math.max(7, height * 0.008);
    ctx.beginPath();
    ctx.moveTo(ox - rx - t * 0.2, oy - ry * 0.4);
    ctx.lineTo(ox - rx + t * 0.2, oy - ry * 0.05);
    ctx.lineTo(ox - rx + t * 0.7, oy - ry * 0.8);
    ctx.stroke();
  }

  // 4. Student Photo on Page 1
  if (pageIndex === UPOBRITTI_PHOTO_BOX.pageIndex && media.photoImg) {
    const bx = UPOBRITTI_PHOTO_BOX.xPct * width;
    const by = UPOBRITTI_PHOTO_BOX.yPct * height;
    const bw = UPOBRITTI_PHOTO_BOX.wPct * width;
    const bh = UPOBRITTI_PHOTO_BOX.hPct * height;

    // White mask inside frame to cleanly cover placeholder label
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(bx, by, bw, bh);

    // Cover-fit image cleanly inside box
    const img = media.photoImg;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = bw / bh;
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    if (imgRatio > boxRatio) {
      sw = Math.round(img.naturalHeight * boxRatio);
      sx = Math.round((img.naturalWidth - sw) / 2);
    } else {
      sh = Math.round(img.naturalWidth / boxRatio);
      sy = Math.round((img.naturalHeight - sh) / 2);
    }
    ctx.drawImage(img, sx, sy, sw, sh, bx, by, bw, bh);
  }

  // 5. Guardian & Student Signatures on Pages 1–4
  for (const slot of UPOBRITTI_SIGNATURE_SLOTS) {
    if (slot.pageIndex !== pageIndex) continue;
    const sigImg = slot.type === 'guardian' ? media.guardianSigImg : media.studentSigImg;
    if (!sigImg) continue;

    const sx = slot.xPct * width;
    const sy = slot.yPct * height;
    const sw = slot.wPct * width;
    const sh = slot.hPct * height;

    const ratio = Math.min(sw / sigImg.naturalWidth, sh / sigImg.naturalHeight);
    const drawW = sigImg.naturalWidth * ratio;
    const drawH = sigImg.naturalHeight * ratio;
    ctx.drawImage(
      sigImg,
      sx + (sw - drawW) / 2,
      sy + (sh - drawH) / 2,
      drawW,
      drawH
    );
  }

  ctx.restore();
}

/**
 * Compiles all 5 pages of the scanned PDF + live overlays into a print-ready A4 PDF.
 */
export async function exportUpobrittiFilledPdf(
  pdfUrl: string,
  data: UpobrittiFormData
): Promise<{ blob: Blob; filename: string; sizeBytes: number }> {
  // Ensure Noto Sans Bengali is ready before export
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const [photoImg, guardianSigImg, studentSigImg] = await Promise.all([
    loadImageElement(data.studentPhotoDataUrl),
    loadImageElement(data.guardianSignatureDataUrl),
    loadImageElement(data.studentSignatureDataUrl),
  ]);

  const media: LoadedOverlayMedia = { photoImg, guardianSigImg, studentSigImg };
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle('HSP-MIS Upobritti Application Form');
  pdfDoc.setCreator('VibeDesk Form Filler (Local Browser Processing)');

  const exportScale = 2.0; // Crisp print resolution (~1190 x 1684 px for A4)
  for (let pageIdx = 0; pageIdx < 5; pageIdx++) {
    const baseCanvas = await renderBasePdfPageCanvas(pdfUrl, pageIdx, exportScale);
    const compositeCanvas = document.createElement('canvas');
    compositeCanvas.width = baseCanvas.width;
    compositeCanvas.height = baseCanvas.height;
    const ctx = compositeCanvas.getContext('2d')!;
    ctx.drawImage(baseCanvas, 0, 0);

    // Pages 0..3 have form overlays; Page 4 (5th page) is instructions preserved intact
    if (pageIdx < 4) {
      drawUpobrittiPageOverlay(
        ctx,
        compositeCanvas.width,
        compositeCanvas.height,
        pageIdx,
        data,
        media
      );
    }

    const jpegDataUrl = compositeCanvas.toDataURL('image/jpeg', 0.92);
    const base64 = jpegDataUrl.split(',')[1];
    const imgBytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const embeddedPage = await pdfDoc.embedJpg(imgBytes);

    // Match A4 aspect ratio cleanly
    const page = pdfDoc.addPage([595.28, 841.89]);
    page.drawImage(embeddedPage, {
      x: 0,
      y: 0,
      width: 595.28,
      height: 841.89,
    });
  }

  const outBytes = await pdfDoc.save();
  const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
  const slugName = (data.studentNameEn || 'upobritti-application')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  return {
    blob,
    filename: `${slugName || 'upobritti'}-hsp-mis-filled.pdf`,
    sizeBytes: outBytes.byteLength,
  };
}
