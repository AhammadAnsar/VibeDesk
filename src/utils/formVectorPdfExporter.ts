import { PDFDocument } from 'pdf-lib';
import { UpobrittiFormData } from '../data/upobrittiSchema';
import {
  BD_GOV_LOGO_URL,
  PMEAT_LOGO_URL,
  A4_LOGICAL_WIDTH,
  A4_LOGICAL_HEIGHT,
} from '../components/forms/UpobrittiVectorDocument';

const EXPORT_SCALE = 2480 / A4_LOGICAL_WIDTH; // Exact 300-DPI A4 (2480 x 3508 px)
const THUMB_SCALE = 520 / A4_LOGICAL_WIDTH;

export interface VectorPdfExportResult {
  blob: Blob;
  filename: string;
  sizeBytes: number;
  pageCount: number;
}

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

function drawContainedImage(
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
    const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  }
}

function drawCheckmark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color = '#1E3A8A'
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, size * 0.17);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x + size * 0.2, y + size * 0.54);
  ctx.lineTo(x + size * 0.44, y + size * 0.78);
  ctx.lineTo(x + size * 0.84, y + size * 0.26);
  ctx.stroke();
  ctx.restore();
}

function drawTickBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  checked: boolean
) {
  ctx.save();
  ctx.fillStyle = checked ? '#EAF2F6' : '#FFFFFF';
  ctx.strokeStyle = checked ? '#1E3A8A' : '#0F172A';
  ctx.lineWidth = 1.4;
  ctx.fillRect(x, y, size, size);
  ctx.strokeRect(x, y, size, size);
  if (checked) {
    drawCheckmark(ctx, x, y, size, '#1E3A8A');
  }
  ctx.restore();
}

function drawBoxedField(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  value?: string,
  options?: { placeholder?: string; mono?: boolean; fontSize?: number }
) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.25;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  const trimmed = value?.trim() || '';
  if (trimmed) {
    let fontSize = options?.fontSize ?? 15;
    const family = options?.mono
      ? '"JetBrains Mono", monospace'
      : '"Noto Sans Bengali", "DM Sans", sans-serif';
    ctx.font = `700 ${fontSize}px ${family}`;
    const maxTextW = w - 18;
    while (fontSize > 10 && ctx.measureText(trimmed).width > maxTextW) {
      fontSize -= 0.5;
      ctx.font = `700 ${fontSize}px ${family}`;
    }
    ctx.fillStyle = '#0F172A';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(trimmed, x + 9, y + h / 2 + 0.5, maxTextW);
  } else if (options?.placeholder) {
    ctx.font = '400 11.5px "Noto Sans Bengali", sans-serif';
    ctx.fillStyle = '#94A3B8';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(options.placeholder, x + w / 2, y + h / 2 + 0.5, w - 8);
  }
  ctx.restore();
}

function drawTextFit(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  fontWeight: string,
  baseSize: number,
  family: string,
  color = '#0F172A'
) {
  const clean = text.trim();
  if (!clean) return;
  ctx.save();
  let size = baseSize;
  ctx.font = `${fontWeight} ${size}px ${family}`;
  while (size > 9.5 && ctx.measureText(clean).width > maxWidth) {
    size -= 0.5;
    ctx.font = `${fontWeight} ${size}px ${family}`;
  }
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(clean, x, y, maxWidth);
  ctx.restore();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  font: string,
  color = '#0F172A'
): number {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  const words = text.split(' ');
  let line = '';
  let currY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currY);
      line = words[i];
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currY);
    currY += lineHeight;
  }
  ctx.restore();
  return currY;
}

interface RichSegment {
  text: string;
  selectedOption?: boolean;
  underlineValue?: boolean;
}

function drawRichSurveyRow(
  ctx: CanvasRenderingContext2D,
  numberLabel: string,
  segments: RichSegment[],
  x: number,
  y: number,
  maxWidth: number,
  fontSize: number,
  lineHeight: number
): number {
  ctx.save();
  ctx.font = `700 ${fontSize}px "Noto Sans Bengali", sans-serif`;
  ctx.fillStyle = '#0F172A';
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText(numberLabel, x, y);

  const bodyX = x + 26;
  const bodyMaxX = x + maxWidth;
  let curX = bodyX;
  let curY = y;

  const baseFont = `400 ${fontSize}px "Noto Sans Bengali", sans-serif`;
  const boldFont = `700 ${fontSize}px "Noto Sans Bengali", sans-serif`;

  for (const seg of segments) {
    if (seg.selectedOption) {
      ctx.font = boldFont;
      const textW = ctx.measureText(seg.text).width;
      const chipW = textW + 19;
      if (curX + chipW > bodyMaxX && curX > bodyX) {
        curX = bodyX;
        curY += lineHeight;
      }

      const pillY = curY - 1;
      const pillH = lineHeight - 1.5;
      ctx.save();
      ctx.fillStyle = '#EAF2F6';
      ctx.strokeStyle = '#1E3A8A';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(curX, pillY, chipW, pillH, pillH / 2);
      ctx.fill();
      ctx.stroke();

      drawCheckmark(ctx, curX + 2.5, pillY + (pillH - 11.5) / 2, 11.5, '#1E3A8A');
      ctx.fillStyle = '#1E3A8A';
      ctx.font = boldFont;
      ctx.textBaseline = 'middle';
      ctx.fillText(seg.text, curX + 15, pillY + pillH / 2 + 0.5);
      ctx.restore();

      curX += chipW + 1;
      continue;
    }

    if (seg.underlineValue) {
      ctx.font = boldFont;
      const valText = seg.text.trim();
      const boxW = Math.max(78, valText ? ctx.measureText(valText).width + 12 : 78);
      if (curX + boxW > bodyMaxX && curX > bodyX) {
        curX = bodyX;
        curY += lineHeight;
      }
      if (valText) {
        ctx.fillStyle = '#1E3A8A';
        ctx.fillText(valText, curX + 4, curY);
      }
      ctx.save();
      ctx.strokeStyle = '#0F172A';
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(curX, curY + lineHeight - 3);
      ctx.lineTo(curX + boxW, curY + lineHeight - 3);
      ctx.stroke();
      ctx.restore();
      curX += boxW + 2;
      continue;
    }

    ctx.font = baseFont;
    ctx.fillStyle = '#0F172A';
    const tokens = seg.text.split(/(\s+|\/)/).filter(Boolean);
    for (const token of tokens) {
      const tw = ctx.measureText(token).width;
      if (token.trim() === '' && curX === bodyX) continue;
      if (curX + tw > bodyMaxX && curX > bodyX) {
        curX = bodyX;
        curY += lineHeight;
        if (token.trim() === '') continue;
      }
      ctx.fillText(token, curX, curY);
      curX += tw;
    }
  }

  ctx.restore();
  return curY + lineHeight;
}

function drawFooter(
  ctx: CanvasRenderingContext2D,
  pageNumberBn: string,
  guardianSig: HTMLImageElement | null,
  studentSig: HTMLImageElement | null,
  showSignatures: boolean,
  customSigBottomY?: number
) {
  const sigLabelY = customSigBottomY ?? 1036;
  if (showSignatures) {
    if (guardianSig) {
      drawContainedImage(ctx, guardianSig, 46, sigLabelY - 36, 155, 32, 'contain');
    }
    if (studentSig) {
      drawContainedImage(ctx, studentSig, 593, sigLabelY - 36, 155, 32, 'contain');
    }

    ctx.save();
    ctx.font = '700 12.5px "Noto Sans Bengali", sans-serif';
    ctx.fillStyle = '#0F172A';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText('অভিভাবকের স্বাক্ষর/টিপসই', 46, sigLabelY);
    ctx.textAlign = 'right';
    ctx.fillText('আবেদনকারী শিক্ষার্থীর স্বাক্ষর', 748, sigLabelY);
    ctx.restore();
  }

  // Page footer separator + page count + VibeDesk.si attribution on every page
  ctx.save();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(44, 1062);
  ctx.lineTo(750, 1062);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 12.5px "Noto Sans Bengali", sans-serif';
  ctx.fillText(`পৃষ্ঠা ${pageNumberBn} (৫)`, A4_LOGICAL_WIDTH / 2, 1068);

  ctx.fillStyle = '#475569';
  ctx.font = '500 10.5px "DM Sans", sans-serif';
  ctx.fillText('Form Filled by VibeDesk.si', A4_LOGICAL_WIDTH / 2, 1087);
  ctx.restore();
}

function drawTableGrid(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  colWidths: number[],
  rowHeights: number[],
  cells: Array<
    Array<{
      text: string;
      colSpan?: number;
      isValue?: boolean;
      mono?: boolean;
      subText?: string;
      valueSize?: number;
    }>
  >
) {
  ctx.save();
  const totalW = colWidths.reduce((a, b) => a + b, 0);
  const totalH = rowHeights.reduce((a, b) => a + b, 0);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, totalW, totalH);

  let curY = y;
  for (let r = 0; r < cells.length; r++) {
    const rh = rowHeights[r];
    let curX = x;
    let colIdx = 0;
    for (const cell of cells[r]) {
      const span = cell.colSpan ?? 1;
      let cw = 0;
      for (let s = 0; s < span; s++) {
        cw += colWidths[colIdx + s];
      }

      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(curX, curY, cw, rh);

      if (cell.isValue) {
        const fam = cell.mono
          ? '"JetBrains Mono", monospace'
          : '"Noto Sans Bengali", "DM Sans", sans-serif';
        drawTextFit(
          ctx,
          cell.text,
          curX + 10,
          curY + rh / 2 + 0.5,
          cw - 20,
          '700',
          cell.valueSize ?? 15,
          fam
        );
      } else {
        ctx.fillStyle = '#0F172A';
        ctx.textAlign = 'left';
        if (cell.subText) {
          ctx.font = '500 12.5px "Noto Sans Bengali", sans-serif';
          ctx.textBaseline = 'top';
          ctx.fillText(cell.text, curX + 10, curY + 7, cw - 16);
          ctx.font = '400 11.5px "Noto Sans Bengali", sans-serif';
          ctx.fillText(cell.subText, curX + 10, curY + 24, cw - 16);
        } else {
          ctx.font = '500 12.8px "Noto Sans Bengali", sans-serif';
          ctx.textBaseline = 'middle';
          ctx.fillText(cell.text, curX + 10, curY + rh / 2 + 0.5, cw - 16);
        }
      }

      curX += cw;
      colIdx += span;
    }
    curY += rh;
  }
  ctx.restore();
}

export async function renderUpobrittiVectorPageCanvas(
  pageIndex: number,
  data: UpobrittiFormData,
  scale = EXPORT_SCALE
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const [bdLogo, pmeatLogo, photoImg, guardianSig, studentSig] = await Promise.all([
    pageIndex === 0 ? loadCachedImage(BD_GOV_LOGO_URL) : Promise.resolve(null),
    pageIndex === 0 ? loadCachedImage(PMEAT_LOGO_URL) : Promise.resolve(null),
    pageIndex === 0 ? loadCachedImage(data.studentPhotoDataUrl) : Promise.resolve(null),
    pageIndex < 4 ? loadCachedImage(data.guardianSignatureDataUrl) : Promise.resolve(null),
    pageIndex < 4 ? loadCachedImage(data.studentSignatureDataUrl) : Promise.resolve(null),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(A4_LOGICAL_WIDTH * scale);
  canvas.height = Math.round(A4_LOGICAL_HEIGHT * scale);

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to acquire 2D rendering context.');

  ctx.scale(scale, scale);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, A4_LOGICAL_WIDTH, A4_LOGICAL_HEIGHT);

  const L = 44;
  const R = A4_LOGICAL_WIDTH - 44; // 750
  const CW = R - L; // 706

  // Institution verification fields stay blank unless explicitly enabled
  const showOfficeFields = Boolean(data.includeInstitutionOfficeSection);
  const officeNameDisplay = showOfficeFields ? data.schoolOfficeName : '';
  const officeEiinDisplay = showOfficeFields ? data.schoolEiin : '';
  const committeeVerdictDisplay = showOfficeFields ? data.committeeRecommendation : '';

  // ---------------- PAGE 1 ----------------
  if (pageIndex === 0) {
    if (bdLogo) drawContainedImage(ctx, bdLogo, L, 28, 72, 72);
    if (pmeatLogo) drawContainedImage(ctx, pmeatLogo, R - 72, 28, 72, 72);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#0F172A';
    ctx.font = '600 15.5px "Noto Sans Bengali", sans-serif';
    ctx.fillText('গণপ্রজাতন্ত্রী বাংলাদেশ সরকার', A4_LOGICAL_WIDTH / 2, 28);
    ctx.font = '700 15.5px "Noto Sans Bengali", sans-serif';
    ctx.fillText('প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্ট', A4_LOGICAL_WIDTH / 2, 49);
    ctx.font = '600 14.5px "Noto Sans Bengali", sans-serif';
    ctx.fillText('সমন্বিত উপবৃত্তি কর্মসূচি', A4_LOGICAL_WIDTH / 2, 70);
    ctx.font = '400 13px "Noto Sans Bengali", sans-serif';
    ctx.fillText('বাড়ি-৪৪, সড়ক-১২/এ, ধানমন্ডি, ঢাকা', A4_LOGICAL_WIDTH / 2, 90);

    // True full-width center-aligned title
    ctx.font = '700 18.5px "Noto Sans Bengali", sans-serif';
    const titleStr = 'উপবৃত্তির আবেদন ফরম';
    const titleW = ctx.measureText(titleStr).width;
    ctx.fillText(titleStr, A4_LOGICAL_WIDTH / 2, 118);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(A4_LOGICAL_WIDTH / 2 - titleW / 2, 143);
    ctx.lineTo(A4_LOGICAL_WIDTH / 2 + titleW / 2, 143);
    ctx.stroke();

    // Right-anchored Student Photo Box
    const photoX = R - 100;
    const photoY = 116;
    const photoW = 100;
    const photoH = 116;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.25;
    ctx.fillRect(photoX, photoY, photoW, photoH);
    ctx.strokeRect(photoX, photoY, photoW, photoH);
    if (photoImg) {
      drawContainedImage(ctx, photoImg, photoX + 1, photoY + 1, photoW - 2, photoH - 2, 'cover');
    } else {
      ctx.fillStyle = '#64748B';
      ctx.font = '400 11.5px "Noto Sans Bengali", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('আবেদনকারী', photoX + photoW / 2, photoY + 44);
      ctx.fillText('শিক্ষার্থীর ছবি', photoX + photoW / 2, photoY + 62);
    }

    // Session
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0F172A';
    ctx.font = '600 13.5px "Noto Sans Bengali", sans-serif';
    ctx.fillText('ভর্তির শিক্ষাবর্ষ/সেশন:', L, 160);
    if (data.session) {
      drawTextFit(ctx, data.session, L + 156, 167, 210, '700', 15.5, '"Noto Sans Bengali", sans-serif');
    }
    ctx.save();
    ctx.strokeStyle = '#64748B';
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(L + 150, 181);
    ctx.lineTo(L + 350, 181);
    ctx.stroke();
    ctx.restore();

    // Personal Info Heading (centered across full page)
    ctx.textAlign = 'center';
    ctx.font = '700 15.5px "Noto Sans Bengali", sans-serif';
    const persStr = 'শিক্ষার্থীর ব্যক্তিগত তথ্য';
    const persW = ctx.measureText(persStr).width;
    ctx.fillText(persStr, A4_LOGICAL_WIDTH / 2, 204);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(A4_LOGICAL_WIDTH / 2 - persW / 2, 226);
    ctx.lineTo(A4_LOGICAL_WIDTH / 2 + persW / 2, 226);
    ctx.stroke();

    // Personal Rows (enlarged boxes & bold print-grade text)
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '500 13px "Noto Sans Bengali", sans-serif';
    ctx.fillText('শিক্ষার্থীর বোর্ড রেজিস্ট্রেশন নম্বর:', L, 263);
    drawBoxedField(ctx, L + 204, 246, CW - 204, 34, data.boardRegNo, { mono: true });

    ctx.fillText('শিক্ষার্থীর বর্তমান শ্রেণি:', L, 307);
    drawBoxedField(ctx, L + 154, 290, 192, 34, data.currentClass);

    drawWrappedText(ctx, 'শিক্ষার্থীর জন্ম সনদ নম্বর:', L, 336, 102, 16, '500 12.5px "Noto Sans Bengali", sans-serif');
    drawBoxedField(ctx, L + 108, 334, 296, 38, data.birthCertNo, {
      placeholder: '(১৭ ডিজিট)',
      mono: true,
    });
    drawWrappedText(ctx, 'শিক্ষার্থীর জন্ম তারিখ:', L + 416, 336, 76, 16, '500 12.5px "Noto Sans Bengali", sans-serif');
    drawBoxedField(ctx, L + 496, 334, CW - 496, 38, data.studentDob, { mono: true });

    drawWrappedText(ctx, 'শিক্ষার্থীর নাম (বাংলা):', L, 384, 86, 16, '500 12.5px "Noto Sans Bengali", sans-serif');
    drawBoxedField(ctx, L + 90, 382, 256, 38, data.studentNameBn);
    drawWrappedText(ctx, 'শিক্ষার্থীর নাম (ইংরেজি):', L + 358, 384, 86, 16, '500 12.5px "Noto Sans Bengali", sans-serif');
    drawBoxedField(ctx, L + 448, 382, CW - 448, 38, data.studentNameEn);

    // Gender
    ctx.textBaseline = 'top';
    ctx.font = '600 13px "Noto Sans Bengali", sans-serif';
    ctx.fillText('শিক্ষার্থীর জেন্ডার (টিক চিহ্ন দিন):', L, 434);
    ctx.font = '500 13.5px "Noto Sans Bengali", sans-serif';
    ctx.fillText('ছেলে', L + 4, 458);
    drawTickBox(ctx, L + 44, 456, 19, data.gender === 'male');
    ctx.fillText('মেয়ে', L + 92, 458);
    drawTickBox(ctx, L + 132, 456, 19, data.gender === 'female');
    ctx.fillText('তৃতীয় লিঙ্গ', L + 180, 458);
    drawTickBox(ctx, L + 258, 456, 19, data.gender === 'third');
    ctx.font = '400 12px "Noto Sans Bengali", sans-serif';
    ctx.fillStyle = '#334155';
    ctx.fillText('(তৃতীয় লিঙ্গ হলে প্রমাণপত্র সংযুক্ত করতে হবে)', L + 286, 459);

    // Birthplace + Nationality
    ctx.fillStyle = '#0F172A';
    ctx.textBaseline = 'middle';
    ctx.font = '500 13px "Noto Sans Bengali", sans-serif';
    ctx.fillText('শিক্ষার্থীর জন্মস্থান:', L, 507);
    drawBoxedField(ctx, L + 116, 489, 232, 35, data.birthPlace);
    ctx.fillText('শিক্ষার্থীর জাতীয়তা:', L + 362, 507);
    drawBoxedField(ctx, L + 480, 489, CW - 480, 35, data.nationality || 'বাংলাদেশী');

    // Religion + Occupation
    ctx.fillText('শিক্ষার্থীর ধর্ম:', L, 552);
    drawBoxedField(ctx, L + 98, 534, 250, 35, data.religion);
    ctx.fillText('পেশা:', L + 362, 552);
    drawBoxedField(ctx, L + 414, 534, CW - 414, 35, data.occupation || 'শিক্ষার্থী');

    // Father Info
    ctx.textBaseline = 'top';
    ctx.font = '700 14px "Noto Sans Bengali", sans-serif';
    ctx.fillText('পিতার তথ্য:', L, 586);
    ctx.font = '500 12.5px "Noto Sans Bengali", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('পিতার এনআইডি:', L, 631);
    drawBoxedField(ctx, L + 104, 612, 300, 38, data.fatherNid, {
      placeholder: '(১০ অথবা ১৭ ডিজিট)',
      mono: true,
    });
    drawWrappedText(ctx, 'পিতার জন্ম তারিখ:', L + 416, 614, 72, 16, '500 12.5px "Noto Sans Bengali", sans-serif');
    drawBoxedField(ctx, L + 492, 612, CW - 492, 38, data.fatherDob, { mono: true });

    drawWrappedText(ctx, 'পিতার নাম (বাংলা):', L, 662, 74, 16, '500 12.5px "Noto Sans Bengali", sans-serif');
    drawBoxedField(ctx, L + 82, 660, 266, 38, data.fatherNameBn);
    drawWrappedText(ctx, 'পিতার নাম (ইংরেজি):', L + 360, 662, 74, 16, '500 12.5px "Noto Sans Bengali", sans-serif');
    drawBoxedField(ctx, L + 440, 660, CW - 440, 38, data.fatherNameEn);

    // Mother Info
    ctx.textBaseline = 'top';
    ctx.font = '700 14px "Noto Sans Bengali", sans-serif';
    ctx.fillText('মাতার তথ্য:', L, 716);
    ctx.font = '500 12.5px "Noto Sans Bengali", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('মাতার এনআইডি:', L, 761);
    drawBoxedField(ctx, L + 104, 742, 300, 38, data.motherNid, {
      placeholder: '(১০ অথবা ১৭ ডিজিট)',
      mono: true,
    });
    drawWrappedText(ctx, 'মাতার জন্ম তারিখ:', L + 416, 744, 72, 16, '500 12.5px "Noto Sans Bengali", sans-serif');
    drawBoxedField(ctx, L + 492, 742, CW - 492, 38, data.motherDob, { mono: true });

    drawWrappedText(ctx, 'মাতার নাম (বাংলা):', L, 792, 74, 16, '500 12.5px "Noto Sans Bengali", sans-serif');
    drawBoxedField(ctx, L + 82, 790, 266, 38, data.motherNameBn);
    drawWrappedText(ctx, 'মাতার নাম (ইংরেজি):', L + 360, 792, 74, 16, '500 12.5px "Noto Sans Bengali", sans-serif');
    drawBoxedField(ctx, L + 440, 790, CW - 440, 38, data.motherNameEn);

    // Guardian Selection
    ctx.textBaseline = 'top';
    ctx.font = '700 14px "Noto Sans Bengali", sans-serif';
    const gHeading = 'অভিভাবকের তথ্য:';
    ctx.fillText(gHeading, L, 848);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(L, 868);
    ctx.lineTo(L + ctx.measureText(gHeading).width, 868);
    ctx.stroke();

    ctx.font = '500 13px "Noto Sans Bengali", sans-serif';
    ctx.fillText('শিক্ষার্থীর অভিভাবক কে (টিক চিহ্ন দিন):', L, 878);
    ctx.font = '500 13.5px "Noto Sans Bengali", sans-serif';
    ctx.fillText('পিতা', L + 4, 906);
    drawTickBox(ctx, L + 46, 904, 19, data.guardianType === 'father');
    ctx.fillText('মাতা', L + 104, 906);
    drawTickBox(ctx, L + 146, 904, 19, data.guardianType === 'mother');
    ctx.fillText('অন্যান্য অভিভাবক', L + 206, 906);
    drawTickBox(ctx, L + 328, 904, 19, data.guardianType === 'other');

    drawWrappedText(
      ctx,
      '(অন্যান্য অভিভাবক বলতে কেবল মাত্র পিতা ও মাতার মৃত্যুজনিত কারণে আপন ভাই/বোন/দাদা/দাদী/নানা/নানী-কে বুঝাবে এবং সে ক্ষেত্রে শিক্ষার্থীর নিজ নামীয় স্কুল ব্যাংকিং হিসাব খুলতে হবে)।',
      L,
      938,
      CW,
      19,
      '400 12.2px "Noto Sans Bengali", sans-serif',
      '#1E293B'
    );

    drawFooter(ctx, '১', guardianSig, studentSig, true);
  }

  // ---------------- PAGE 2 ----------------
  else if (pageIndex === 1) {
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0F172A';
    ctx.font = '500 13.5px "Noto Sans Bengali", sans-serif';
    ctx.fillText(
      'উপবৃত্তির অর্থ প্রাপ্তির জন্য অভিভাবক হিসাবে যাকে নির্বাচিত করা হয়েছে তার তথ্য নিম্নে প্রদান করুন',
      L,
      32
    );

    drawTableGrid(
      ctx,
      L,
      58,
      [184, 246, 98, 178],
      [42, 36, 36, 36],
      [
        [
          { text: 'অভিভাবকের এনআইডি:', subText: '(১০ অথবা ১৭ ডিজিট)' },
          { text: data.guardianNid, isValue: true, mono: true },
          { text: 'জন্ম তারিখ:' },
          { text: data.guardianDob, isValue: true, mono: true },
        ],
        [
          { text: 'নাম (বাংলা):' },
          { text: data.guardianNameBn, colSpan: 3, isValue: true, valueSize: 15.5 },
        ],
        [
          { text: 'নাম (ইংরেজি):' },
          { text: data.guardianNameEn, colSpan: 3, isValue: true },
        ],
        [
          { text: 'মোবাইল নম্বর' },
          { text: data.guardianMobile, isValue: true, mono: true },
          { text: 'পেশা:' },
          { text: data.guardianOccupation, isValue: true },
        ],
      ]
    );

    ctx.textBaseline = 'top';
    ctx.font = '700 14.5px "Noto Sans Bengali", sans-serif';
    const payStr = 'পেমেন্ট সংক্রান্ত তথ্য:';
    ctx.fillText(payStr, L, 222);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(L, 243);
    ctx.lineTo(L + ctx.measureText(payStr).width, 243);
    ctx.stroke();

    ctx.font = '600 13px "Noto Sans Bengali", sans-serif';
    ctx.fillText('শিক্ষার্থী নিম্নোক্ত কোন্ হিসাবধারীর নামে উপবৃত্তির অর্থ পেতে ইচ্ছুক (টিক চিহ্ন দিন):', L, 252);
    ctx.font = '500 13.5px "Noto Sans Bengali", sans-serif';
    ctx.fillText('পিতার নামীয় হিসাব', L + 4, 276);
    drawTickBox(ctx, L + 132, 274, 19, data.accountHolderType === 'father');
    ctx.fillText('মাতার নামীয় হিসাব', L + 182, 276);
    drawTickBox(ctx, L + 310, 274, 19, data.accountHolderType === 'mother');
    ctx.fillText('নিজ নামীয় স্কুল ব্যাংকিং হিসাব', L + 362, 276);
    drawTickBox(ctx, L + 548, 274, 19, data.accountHolderType === 'student_school_bank');

    ctx.font = '600 13px "Noto Sans Bengali", sans-serif';
    ctx.fillText('শিক্ষার্থী নিম্নোক্ত কোন্ আর্থিক সেবার মাধ্যমে উপবৃত্তির অর্থ পেতে ইচ্ছুক (টিক চিহ্ন দিন):', L, 308);
    ctx.font = '500 13.5px "Noto Sans Bengali", sans-serif';
    ctx.fillText('ব্যাংক একাউন্ট/স্কুল ব্যাংকিং একাউন্ট', L + 4, 332);
    drawTickBox(ctx, L + 230, 330, 19, data.financialServiceType === 'bank');
    ctx.fillText('এজেন্ট ব্যাংকিং একাউন্ট', L + 276, 332);
    drawTickBox(ctx, L + 432, 330, 19, data.financialServiceType === 'agent_bank');
    ctx.fillText('মোবাইল ব্যাংকিং একাউন্ট', L + 478, 332);
    drawTickBox(ctx, L + 648, 330, 19, data.financialServiceType === 'mobile_bank');

    // Online Bank Table
    ctx.font = '700 13.5px "Noto Sans Bengali", sans-serif';
    ctx.fillText('অনলাইন ব্যাংক একাউন্ট (জেনারেল ব্যাংকিং/স্কুল ব্যাংকিং):', L, 366);
    drawTableGrid(
      ctx,
      L,
      388,
      [318, 388],
      [36, 36, 36, 36],
      [
        [{ text: 'ব্যাংকের নাম:' }, { text: data.bankName, isValue: true }],
        [{ text: 'শাখার নাম:' }, { text: data.bankBranch, isValue: true }],
        [{ text: 'একাউন্টধারীর নাম:' }, { text: data.bankAccountHolder, isValue: true }],
        [{ text: 'ব্যাংক একাউন্ট নম্বর (১৩ থেকে ১৭ সংখ্যা):' }, { text: data.bankAccountNumber, isValue: true, mono: true }],
      ]
    );

    // Agent Bank Table
    ctx.font = '700 13.5px "Noto Sans Bengali", sans-serif';
    ctx.fillText('অথবা', L, 546);
    ctx.fillText('এজেন্ট ব্যাংকিং একাউন্ট,', L, 566);
    drawTableGrid(
      ctx,
      L,
      588,
      [318, 388],
      [36, 36, 36, 36],
      [
        [{ text: 'ব্যাংকের নাম:' }, { text: data.agentBankName, isValue: true }],
        [{ text: 'শাখার নাম (স্ব স্ব ব্যাংকের এজেন্ট ব্যাংকিং):' }, { text: data.agentBranchName, isValue: true }],
        [{ text: 'একাউন্টধারীর নাম:' }, { text: data.agentAccountHolder, isValue: true }],
        [{ text: 'এজেন্ট ব্যাংকিং একাউন্ট নম্বর (১৩ থেকে ১৭ সংখ্যা):' }, { text: data.agentAccountNumber, isValue: true, mono: true }],
      ]
    );

    // Mobile Bank Table
    ctx.font = '700 13.5px "Noto Sans Bengali", sans-serif';
    ctx.fillText('অথবা', L, 746);
    ctx.fillText('মোবাইল ব্যাংকিং একাউন্ট,', L, 766);
    drawTableGrid(
      ctx,
      L,
      788,
      [318, 388],
      [36, 42, 36],
      [
        [{ text: 'মোবাইল ব্যাংকিং এর নাম:' }, { text: data.mobileBankName, isValue: true }],
        [
          {
            text: 'মোবাইল ব্যাংকিং একাউন্ট নম্বর (১১ সংখ্যা):',
            subText: '(অভিভাবকের এনআইডি দিয়ে একাউন্ট খুলতে হবে)',
          },
          { text: data.mobileBankNumber, isValue: true, mono: true, valueSize: 15.5 },
        ],
        [{ text: 'একাউন্টধারীর নাম:' }, { text: data.mobileAccountHolder, isValue: true }],
      ]
    );

    drawFooter(ctx, '২', guardianSig, studentSig, true);
  }

  // ---------------- PAGE 3 ----------------
  else if (pageIndex === 2) {
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 13.5px "Noto Sans Bengali", sans-serif';

    ctx.fillText('শিক্ষার্থীর স্থায়ী ঠিকানা:', L, 32);
    drawTableGrid(
      ctx,
      L,
      54,
      [128, 204, 164, 210],
      [40, 36, 36],
      [
        [
          { text: 'বিভাগ' },
          { text: data.permDivision, isValue: true, valueSize: 14.5 },
          { text: 'ইউনিয়ন/ পৌরসভা/', subText: 'সিটি কর্পোরেশন' },
          { text: data.permUnion, isValue: true, valueSize: 14.5 },
        ],
        [
          { text: 'জেলা' },
          { text: data.permDistrict, isValue: true, valueSize: 14.5 },
          { text: 'ওয়ার্ড নং' },
          { text: data.permWard, isValue: true, mono: true, valueSize: 14.5 },
        ],
        [
          { text: 'উপজেলা/থানা' },
          { text: data.permUpazila, isValue: true, valueSize: 14.5 },
          { text: 'গ্রাম/বাসার নম্বর' },
          { text: data.permVillage, isValue: true, valueSize: 14.5 },
        ],
      ]
    );

    ctx.fillText('শিক্ষার্থীর বর্তমান ঠিকানা:', L, 178);
    drawTableGrid(
      ctx,
      L,
      200,
      [128, 204, 164, 210],
      [40, 36, 36],
      [
        [
          { text: 'বিভাগ' },
          { text: data.presDivision, isValue: true, valueSize: 14.5 },
          { text: 'ইউনিয়ন/ পৌরসভা/', subText: 'সিটি কর্পোরেশন' },
          { text: data.presUnion, isValue: true, valueSize: 14.5 },
        ],
        [
          { text: 'জেলা' },
          { text: data.presDistrict, isValue: true, valueSize: 14.5 },
          { text: 'ওয়ার্ড নং' },
          { text: data.presWard, isValue: true, mono: true, valueSize: 14.5 },
        ],
        [
          { text: 'উপজেলা/থানা' },
          { text: data.presUpazila, isValue: true, valueSize: 14.5 },
          { text: 'গ্রাম/বাসার নম্বর' },
          { text: data.presVillage, isValue: true, valueSize: 14.5 },
        ],
      ]
    );

    ctx.fillText('শিক্ষার্থীর বর্তমান শিক্ষাগত তথ্য:', L, 324);
    drawTableGrid(
      ctx,
      L,
      346,
      [128, 204, 164, 210],
      [36, 36, 36, 40],
      [
        [
          { text: 'বিভাগ' },
          { text: data.eduDivision, isValue: true, valueSize: 14.5 },
          { text: 'গ্রুপ/বিভাগ' },
          { text: data.eduGroup, isValue: true, valueSize: 14.5 },
        ],
        [
          { text: 'জেলা' },
          { text: data.eduDistrict, isValue: true, valueSize: 14.5 },
          { text: 'শাখা' },
          { text: data.eduSection, isValue: true, valueSize: 14.5 },
        ],
        [
          { text: 'উপজেলা/থানা' },
          { text: data.eduUpazila, isValue: true, valueSize: 14.5 },
          { text: 'শ্রেণি রোল' },
          { text: data.eduRoll, isValue: true, mono: true, valueSize: 14.5 },
        ],
        [
          { text: 'বর্তমান শিক্ষা', subText: 'প্রতিষ্ঠানের নাম' },
          { text: data.institutionName, colSpan: 3, isValue: true, valueSize: 15 },
        ],
      ]
    );

    ctx.textAlign = 'center';
    ctx.font = '700 14.5px "Noto Sans Bengali", sans-serif';
    const qTitle = '“আবেদনকারীর পরিবারের আর্থিক অবস্থা সংক্রান্ত তথ্য”';
    const qW = ctx.measureText(qTitle).width;
    ctx.fillText(qTitle, A4_LOGICAL_WIDTH / 2, 508);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(A4_LOGICAL_WIDTH / 2 - qW / 2, 529);
    ctx.lineTo(A4_LOGICAL_WIDTH / 2 + qW / 2, 529);
    ctx.stroke();

    const opt = (val: string, fieldVal: string): RichSegment => ({
      text: val,
      selectedOption: fieldVal === val,
    });

    let y = 544;
    const fs = 12.4;
    const lh = 19;

    y = drawRichSurveyRow(
      ctx,
      '০১।',
      [
        { text: 'আবেদনকারীর পড়ালেখার খরচ কে বহন করে? ' },
        opt('পিতা', data.q01),
        { text: '/' },
        opt('মাতা', data.q01),
        { text: '/' },
        opt('অন্যান্য অভিভাবক', data.q01),
        { text: ' (অন্যান্য অভিভাবক বলতে কেবল মাত্র পিতা ও মাতার মৃত্যুজনিত কারণে আপন ভাই/বোন/দাদা/দাদী/নানা/নানী-কে বুঝাবে)।' },
      ],
      L,
      y,
      CW,
      fs,
      lh
    ) + 7;

    y = drawRichSurveyRow(
      ctx,
      '০২।',
      [
        { text: 'আবেদনকারীর পিতা-মাতা কি জীবিত? ' },
        opt('দুই জনই জীবিত', data.q02),
        { text: '/' },
        opt('শুধু মা জীবিত', data.q02),
        { text: '/' },
        opt('শুধু বাবা জীবিত', data.q02),
        { text: '/' },
        opt('কেউ জীবিত নেই', data.q02),
        { text: ' (পিতা মাতা কেউ জীবিত না থাকলে প্রমাণপত্র সংযুক্ত করতে হবে)।' },
      ],
      L,
      y,
      CW,
      fs,
      lh
    ) + 7;

    y = drawRichSurveyRow(
      ctx,
      '০৩।',
      [
        { text: 'আবেদনকারীর পিতার শিক্ষাগত যোগ্যতা: ' },
        opt('নিরক্ষর', data.q03),
        { text: '/' },
        opt('প্রাথমিক', data.q03),
        { text: '/' },
        opt('মাধ্যমিক', data.q03),
        { text: '/' },
        opt('উচ্চ মাধ্যমিক', data.q03),
        { text: '/' },
        opt('স্নাতক ও তদূর্ধ্ব', data.q03),
        { text: ' (পিতা মৃত হলেও শিক্ষাগত যোগ্যতা নির্বাচন করতে হবে)।' },
      ],
      L,
      y,
      CW,
      fs,
      lh
    ) + 7;

    y = drawRichSurveyRow(
      ctx,
      '০৪।',
      [
        { text: 'আবেদনকারীর মাতার শিক্ষাগত যোগ্যতা: ' },
        opt('নিরক্ষর', data.q04),
        { text: '/' },
        opt('প্রাথমিক', data.q04),
        { text: '/' },
        opt('মাধ্যমিক', data.q04),
        { text: '/' },
        opt('উচ্চ মাধ্যমিক', data.q04),
        { text: '/' },
        opt('স্নাতক ও তদূর্ধ্ব', data.q04),
        { text: ' (মাতা মৃত হলেও শিক্ষাগত যোগ্যতা নির্বাচন করতে হবে)।' },
      ],
      L,
      y,
      CW,
      fs,
      lh
    ) + 7;

    y = drawRichSurveyRow(
      ctx,
      '০৫।',
      [
        { text: 'আবেদনকারীর কত জন ভাই/বোন শিক্ষা প্রতিষ্ঠানে অধ্যয়নরত আছে? ' },
        opt('১ জন', data.q05),
        { text: '/' },
        opt('২ জন', data.q05),
        { text: '/' },
        opt('২ জনের অধিক', data.q05),
        { text: '/' },
        opt('কেউ না', data.q05),
        { text: '।' },
      ],
      L,
      y,
      CW,
      fs,
      lh
    ) + 7;

    y = drawRichSurveyRow(
      ctx,
      '০৬।',
      [
        { text: 'আবেদনকারী কি অন্য কোনো উৎস থেকে উপবৃত্তি/শিক্ষাভাতা পান? (' },
        opt('হ্যাঁ', data.q06),
        { text: '/' },
        opt('না', data.q06),
        { text: ')।' },
      ],
      L,
      y,
      CW,
      fs,
      lh
    ) + 7;

    y = drawRichSurveyRow(
      ctx,
      '০৭।',
      [
        { text: 'আবেদনকারীর কি কোনো শারীরিক প্রতিবন্ধিতার কার্ড আছে? (' },
        opt('হ্যাঁ', data.q07),
        { text: '/' },
        opt('না', data.q07),
        { text: ') (হ্যাঁ হলে প্রমাণপত্র দিতে হবে)।' },
      ],
      L,
      y,
      CW,
      fs,
      lh
    ) + 7;

    y = drawRichSurveyRow(
      ctx,
      '০৮।',
      [
        { text: 'আবেদনকারী কি জন্মগতভাবে/দীর্ঘমেয়াদী কোনো রোগে ভুগছেন? (' },
        opt('হ্যাঁ', data.q08),
        { text: '/' },
        opt('না', data.q08),
        { text: ') (হ্যাঁ হলে প্রমাণপত্র দিতে হবে)।' },
      ],
      L,
      y,
      CW,
      fs,
      lh
    ) + 7;

    y = drawRichSurveyRow(
      ctx,
      '০৯।',
      [
        { text: 'আবেদনকারীর পিতা/মাতা/অভিভাবকের কি কোনো শারীরিক প্রতিবন্ধিতার কার্ড আছে? (' },
        opt('হ্যাঁ', data.q09),
        { text: '/' },
        opt('না', data.q09),
        { text: ') (হ্যাঁ হলে প্রমাণপত্র দিতে হবে)।' },
      ],
      L,
      y,
      CW,
      fs,
      lh
    ) + 7;

    drawRichSurveyRow(
      ctx,
      '১০।',
      [
        { text: 'আবেদনকারীর পিতা/মাতা/অভিভাবক কি জন্মগতভাবে/দীর্ঘমেয়াদী কোনো রোগে ভুগছেন? (' },
        opt('হ্যাঁ', data.q10),
        { text: '/' },
        opt('না', data.q10),
        { text: ') (হ্যাঁ হলে প্রমাণপত্র দিতে হবে)।' },
      ],
      L,
      y,
      CW,
      fs,
      lh
    );

    drawFooter(ctx, '৩', guardianSig, studentSig, true);
  }

  // ---------------- PAGE 4 ----------------
  else if (pageIndex === 3) {
    const opt = (val: string, fieldVal: string): RichSegment => ({
      text: val,
      selectedOption: fieldVal === val,
    });

    let y = 32;
    const fs = 12;
    const lh = 17.5;

    const page4Rows: Array<[string, RichSegment[]]> = [
      [
        '১১।',
        [
          { text: 'পিতা-মাতা ব্যতীত পরিবারের অন্য কোনো সদস্য জন্মগতভাবে/দীর্ঘমেয়াদী শারীরিক/মানসিক রোগে ভুগছেন? (' },
          opt('হ্যাঁ', data.q11),
          { text: '/' },
          opt('না', data.q11),
          { text: ') (হ্যাঁ হলে প্রমাণপত্র দিতে হবে)।' },
        ],
      ],
      [
        '১২।',
        [
          { text: 'আবেদনকারীর পিতা/মাতা/অভিভাবকের পেশা কি? (' },
          opt('চাকুরি', data.q12),
          { text: '/' },
          opt('কৃষি', data.q12),
          { text: '/' },
          opt('ব্যবসা', data.q12),
          { text: '/' },
          opt('অন্যান্য', data.q12),
          { text: '/' },
          opt('কর্মহীন', data.q12),
          { text: ')।' },
        ],
      ],
      [
        '১৩।',
        [
          { text: 'আবেদনকারীর পিতা/মাতা/অভিভাবক বিদেশে কর্মরত কিনা? (' },
          opt('হ্যাঁ', data.q13),
          { text: '/' },
          opt('না', data.q13),
          { text: ')।' },
        ],
      ],
      [
        '১৪।',
        [
          { text: 'আবেদনকারীর পিতা/মাতা/অভিভাবকের আয়ের উৎস কোথায়? (' },
          opt('শহরে', data.q14),
          { text: '/' },
          opt('গ্রামে', data.q14),
          { text: ')।' },
        ],
      ],
      [
        '১৫।',
        [
          { text: 'আবেদনকারীর পরিবারের বার্ষিক আয়ের পরিমাণ কত? (' },
          opt('১ লক্ষের নিম্নে', data.q15),
          { text: '/' },
          opt('১ লক্ষ থেকে ২ লক্ষ', data.q15),
          { text: '/' },
          opt('২ লক্ষ থেকে ৩ লক্ষ', data.q15),
          { text: '/' },
          opt('৩ লক্ষের অধিক', data.q15),
          { text: ')।' },
        ],
      ],
      [
        '১৬।',
        [
          { text: 'আবেদনকারীর পরিবারের উপার্জনরত সদস্য সংখ্যা কত জন? (' },
          opt('০১ জন', data.q16),
          { text: '/' },
          opt('০২ জন', data.q16),
          { text: '/' },
          opt('০৩ জন', data.q16),
          { text: '/' },
          opt('০৩ জনের অধিক', data.q16),
          { text: ')।' },
        ],
      ],
      [
        '১৭।',
        [
          { text: 'আবেদনকারীর পরিবারের সদস্য সংখ্যা কত জন? (' },
          opt('৩ জন', data.q17),
          { text: '/' },
          opt('৪ জন', data.q17),
          { text: '/' },
          opt('৫ জন', data.q17),
          { text: '/' },
          opt('৬ জন', data.q17),
          { text: ')।' },
        ],
      ],
      [
        '১৮।',
        [
          { text: 'আবেদনকারী কোন এলাকার শিক্ষা প্রতিষ্ঠানে অধ্যয়নরত? (' },
          opt('পাহাড়ি', data.q18),
          { text: '/' },
          opt('হাওড়', data.q18),
          { text: '/' },
          opt('চর', data.q18),
          { text: '/' },
          opt('উপকূলীয়', data.q18),
          { text: '/' },
          opt('সমতল', data.q18),
          { text: ')।' },
        ],
      ],
      [
        '১৯।',
        [
          { text: 'আবেদনকারী কি বাংলাদেশের ক্ষুদ্র নৃ-গোষ্ঠী পরিবারের সদস্য? (' },
          opt('হ্যাঁ', data.q19),
          { text: '/' },
          opt('না', data.q19),
          { text: ') (হ্যাঁ হলে ক্ষুদ্র নৃ-গোষ্ঠীর নাম ' },
          { text: data.q19EthnicName || '', underlineValue: true },
          { text: ')।' },
        ],
      ],
      [
        '২০।',
        [
          { text: 'আবেদনকারীর বসতঘরে কয়টি কক্ষ আছে? (' },
          opt('একটি', data.q20),
          { text: '/' },
          opt('দুইটি', data.q20),
          { text: '/' },
          opt('তিনটি', data.q20),
          { text: '/' },
          opt('তিনটির অধিক', data.q20),
          { text: ')।' },
        ],
      ],
      [
        '২১।',
        [
          { text: 'আবেদনকারীর বসতঘর কি ধরনের? (' },
          opt('পাকা', data.q21),
          { text: '/' },
          opt('সেমিপাকা', data.q21),
          { text: '/' },
          opt('টিন', data.q21),
          { text: '/' },
          opt('কাঁচা', data.q21),
          { text: ')।' },
        ],
      ],
      [
        '২২।',
        [
          { text: 'আবেদনকারীর বাড়িতে কোন্ ধরনের টয়লেট আছে? (' },
          opt('পাকা', data.q22),
          { text: '/' },
          opt('সেমি পাকা', data.q22),
          { text: '/' },
          opt('কাঁচা', data.q22),
          { text: ')।' },
        ],
      ],
      [
        '২৩।',
        [
          { text: 'বসতঘরে কোন্ ধরনের ইলেকট্রনিক্স দ্রব্য ব্যবহার করে? (' },
          opt('ল্যাপটপ', data.q23),
          { text: '/' },
          opt('কম্পিউটার', data.q23),
          { text: '/' },
          opt('টিভি', data.q23),
          { text: '/' },
          opt('ফ্রিজ', data.q23),
          { text: '/' },
          opt('কোনটি না', data.q23),
          { text: ')।' },
        ],
      ],
      [
        '২৪।',
        [
          { text: 'আবেদনকারীর পরিবারের খাবার পানির উৎস কি? (' },
          opt('সাপ্লাই', data.q24),
          { text: '/' },
          opt('টিউবওয়েল', data.q24),
          { text: '/' },
          opt('অন্যান্য উৎস', data.q24),
          { text: ')।' },
        ],
      ],
      [
        '২৫।',
        [
          { text: 'আবেদনকারীর পরিবারের বার্ষিক ব্যয় কত? (' },
          opt('১ লক্ষের নিম্নে', data.q25),
          { text: '/' },
          opt('১ লক্ষ থেকে ২ লক্ষ', data.q25),
          { text: '/' },
          opt('২ লক্ষ থেকে ৩ লক্ষ', data.q25),
          { text: '/' },
          opt('৩ লক্ষের অধিক', data.q25),
          { text: ')।' },
        ],
      ],
      [
        '২৬।',
        [
          { text: 'আবেদনকারীর পিতা/মাতার মোট জমির পরিমাণ কত? (' },
          opt('ভূমিহীন', data.q26),
          { text: '/' },
          opt('১-৫ শতাংশ', data.q26),
          { text: '/' },
          opt('৬-১০ শতাংশ', data.q26),
          { text: '/' },
          opt('১০ শতাংশের অধিক', data.q26),
          { text: ')।' },
        ],
      ],
      [
        '২৭।',
        [
          { text: 'পিতা/মাতা/অভিভাবকের কি কোন ক্ষুদ্র ঋণ / কিস্তি ঋণ আছে? (' },
          opt('হ্যাঁ', data.q27),
          { text: '/' },
          opt('না', data.q27),
          { text: ')।' },
        ],
      ],
      [
        '২৮।',
        [
          { text: 'আবেদনকারীর পিতা/মাতার কোন্ ধরনের কার্ড আছে? (' },
          opt('ভিজিডি কার্ড', data.q28),
          { text: '/' },
          opt('ভিজিএফ কার্ড', data.q28),
          { text: '/' },
          opt('বয়স্ক ভাতার কার্ড', data.q28),
          { text: '/' },
          opt('বিধবা ভাতার কার্ড', data.q28),
          { text: '/' },
          opt('স্বামী পরিত্যক্তা কার্ড', data.q28),
          { text: '/' },
          opt('ফ্যামিলি কার্ড', data.q28),
          { text: '/' },
          opt('টিসিবি কার্ড', data.q28),
          { text: '/' },
          opt('কৃষক কার্ড', data.q28),
          { text: '/' },
          opt('কোনো কার্ড নেই', data.q28),
          { text: ') (কার্ড থাকলে প্রমাণপত্র দিতে হবে)।' },
        ],
      ],
      [
        '২৯।',
        [
          { text: 'আবেদনকারী কি বীর মুক্তিযোদ্ধার সন্তান? (' },
          opt('হ্যাঁ', data.q29),
          { text: '/' },
          opt('না', data.q29),
          { text: ') (হ্যাঁ হলে বীর মুক্তিযোদ্ধার প্রমাণপত্র দিতে হবে)।' },
        ],
      ],
      [
        '৩০।',
        [
          { text: 'আবেদনকারী কি জুলাইযোদ্ধা? (' },
          opt('হ্যাঁ', data.q30),
          { text: '/' },
          opt('না', data.q30),
          { text: ') (হ্যাঁ হলে জুলাইযোদ্ধার প্রমাণপত্র দিতে হবে)।' },
        ],
      ],
    ];

    for (const [num, segs] of page4Rows) {
      y = drawRichSurveyRow(ctx, num, segs, L, y, CW, fs, lh) + 5;
    }

    // Signatures right after Q30
    const sigRowY = Math.max(y + 28, 742);
    if (guardianSig) {
      drawContainedImage(ctx, guardianSig, L + 2, sigRowY - 34, 150, 28, 'contain');
    }
    if (studentSig) {
      drawContainedImage(ctx, studentSig, R - 152, sigRowY - 34, 150, 28, 'contain');
    }
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 12.5px "Noto Sans Bengali", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('অভিভাবকের স্বাক্ষর/টিপসই', L, sigRowY);
    ctx.textAlign = 'right';
    ctx.fillText('আবেদনকারী শিক্ষার্থীর স্বাক্ষর', R, sigRowY);

    // School Office Table (Blank unless toggled ON)
    const tblY = sigRowY + 26;
    drawTableGrid(
      ctx,
      L,
      tblY,
      [196, 510],
      [40, 40],
      [
        [{ text: 'শিক্ষা প্রতিষ্ঠানের নাম:' }, { text: officeNameDisplay, isValue: true }],
        [{ text: 'EIIN নম্বর:' }, { text: officeEiinDisplay, isValue: true, mono: true }],
      ]
    );

    // Committee Recommendation (Blank unless toggled ON)
    const comY = tblY + 96;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '700 13px "Noto Sans Bengali", sans-serif';
    ctx.fillText('শিক্ষা প্রতিষ্ঠান পর্যায়ে আবেদনপত্র যাচাই বাছাই কমিটির সুপারিশ ও স্বাক্ষর:', L, comY);

    ctx.font = '500 13px "Noto Sans Bengali", sans-serif';
    ctx.fillText('ক) HSP-MIS এ এন্ট্রির জন্য সুপারিশ যোগ্য', L + 16, comY + 28);
    drawTickBox(ctx, L + 318, comY + 26, 19, committeeVerdictDisplay === 'eligible');
    ctx.font = '400 12px "Noto Sans Bengali", sans-serif';
    ctx.fillStyle = '#334155';
    ctx.fillText('টিক চিহ্ন দিন', L + 348, comY + 28);

    ctx.fillStyle = '#0F172A';
    ctx.font = '500 13px "Noto Sans Bengali", sans-serif';
    ctx.fillText('খ) HSP-MIS এ এন্ট্রির জন্য সুপারিশের অযোগ্য', L + 16, comY + 58);
    drawTickBox(ctx, L + 318, comY + 56, 19, committeeVerdictDisplay === 'ineligible');
    ctx.font = '400 12px "Noto Sans Bengali", sans-serif';
    ctx.fillStyle = '#334155';
    ctx.fillText('টিক চিহ্ন দিন', L + 348, comY + 58);

    // 3-Column Committee Signatures
    const cSigY = Math.max(comY + 114, 1004);
    ctx.fillStyle = '#0F172A';
    ctx.textAlign = 'center';
    const cols = [
      { cx: L + 114, t1: 'সভাপতি (শিক্ষা প্রতিষ্ঠান প্রধান)' },
      { cx: A4_LOGICAL_WIDTH / 2, t1: 'সদস্য (অভিভাবক/ শিক্ষক প্রতিনিধি)' },
      { cx: R - 114, t1: 'সদস্য সচিব (শ্রেণি শিক্ষক)' },
    ];
    for (const col of cols) {
      ctx.font = '600 12px "Noto Sans Bengali", sans-serif';
      ctx.fillText(col.t1, col.cx, cSigY);
      ctx.font = '400 11.5px "Noto Sans Bengali", sans-serif';
      ctx.fillText('আবেদনপত্র যাচাই বাছাই কমিটি', col.cx, cSigY + 18);
    }

    drawFooter(ctx, '৪', null, null, false);
  }

  // ---------------- PAGE 5 ----------------
  else {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 18px "Noto Sans Bengali", sans-serif';
    const h5 = 'উপবৃত্তির অর্থ প্রাপ্তির লক্ষ্যে নিম্নবর্ণিত নির্দেশনাবলী আবশ্যিকভাবে অনুসরণ করতে হবে';
    const h5W = ctx.measureText(h5).width;
    ctx.fillText(h5, A4_LOGICAL_WIDTH / 2, 74);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(A4_LOGICAL_WIDTH / 2 - h5W / 2, 100);
    ctx.lineTo(A4_LOGICAL_WIDTH / 2 + h5W / 2, 100);
    ctx.stroke();

    const rules = [
      {
        n: '১।',
        t: 'জেনারেল ব্যাংকিং এর ক্ষেত্রে পিতা/মাতার মধ্যে যাকে অভিভাবক হিসাবে নির্বাচন করা হবে তাঁর নামে একাউন্ট খুলতে হবে এবং একাউন্টধারীর নাম হিসাবে অভিভাবকের নাম দিতে হবে। স্কুল ব্যাংকিং একাউন্ট এর ক্ষেত্রে শিক্ষার্থীর নামে একাউন্ট খুলতে হবে এবং একাউন্টধারীর নাম হিসাবে শিক্ষার্থীর নিজের নাম দিতে হবে।',
      },
      {
        n: '২।',
        t: 'পিতা ও মাতা কেউ জীবিত না থাকলে অন্যান্য অভিভাবক হিসাবে আপন ভাই/বোন/দাদা/দাদী/নানা/নানী-কে নির্বাচন করলে শিক্ষার্থীর নিজ নামীয় একাউন্ট হিসাবে অনলাইন স্কুল ব্যাংকিং একাউন্ট খুলতে হবে এবং একাউন্টধারীর নাম হিসাবে শিক্ষার্থীর নিজের নাম দিতে হবে।',
      },
      {
        n: '৩।',
        t: 'এজেন্ট ব্যাংকিং এর ক্ষেত্রে শিক্ষার্থীর নামে একাউন্ট খুললে একাউন্টধারীর নাম হিসাবে শিক্ষার্থীর নাম লিখতে হবে অথবা পিতা/মাতার মধ্যে যাকে অভিভাবক হিসাবে নির্বাচন করা হবে তাঁর নামে একাউন্ট খুললে পিতা/মাতার নাম একাউন্টধারীর নাম হিসাবে লিখতে হবে।',
      },
      {
        n: '৪।',
        t: 'মোবাইল ব্যাংকিং এর ক্ষেত্রে পিতা/মাতার মধ্যে যাকে অভিভাবক হিসাবে নির্বাচন করা হবে তাঁর এনআইডি দিয়ে সংশ্লিষ্ট সিম রেজিস্ট্রেশন এবং একাউন্ট খুলতে হবে এবং একাউন্টধারীর নাম হিসাবে পিতা/মাতার নাম লিখতে হবে।',
      },
      {
        n: '৫।',
        t: '“৯ম শ্রেণিতে বিশেষ ক্ষেত্রে” বলতে সমন্বিত উপবৃত্তি কর্মসূচির আওতাবহির্ভূত প্রতিষ্ঠান থেকে ৮ম শ্রেণি উত্তীর্ণ হয়ে ৯ম শ্রেণিতে ভর্তি হওয়া শিক্ষার্থী অথবা ৬ষ্ঠ শ্রেণিতে এন্ট্রি না হওয়া শিক্ষার্থী কিংবা ৬ষ্ঠ শ্রেণিতে এন্ট্রি করা সত্ত্বেও উপবৃত্তির জন্য নির্বাচিত না হওয়া শিক্ষার্থী যারা ৮ম শ্রেণি উত্তীর্ণ হয়ে ৯ম শ্রেণিতে ভর্তি হয়েছে তাদের বোঝাবে।',
      },
    ];

    let y = 148;
    for (const rule of rules) {
      ctx.textAlign = 'left';
      ctx.font = '700 15.5px "Noto Sans Bengali", sans-serif';
      ctx.fillText(rule.n, L + 8, y);
      y = drawWrappedText(
        ctx,
        rule.t,
        L + 38,
        y,
        CW - 46,
        30,
        '400 15.5px "Noto Sans Bengali", sans-serif',
        '#0F172A'
      ) + 32;
    }

    // Centered Warning Box
    const boxW = 650;
    const boxX = (A4_LOGICAL_WIDTH - boxW) / 2;
    const boxY = Math.max(y + 30, 880);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.4;
    ctx.fillRect(boxX, boxY, boxW, 56);
    ctx.strokeRect(boxX, boxY, boxW, 56);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 15.5px "Noto Sans Bengali", sans-serif';
    ctx.fillText(
      'উপবৃত্তির জন্য শিক্ষার্থীর তথ্য HSP-MIS এ এন্ট্রি/আবেদন করলেই উপবৃত্তি প্রাপ্তির নিশ্চয়তা প্রদান করে না',
      A4_LOGICAL_WIDTH / 2,
      boxY + 28
    );

    drawFooter(ctx, '৫', null, null, false);
  }

  return canvas;
}

export async function generateVectorUpobrittiThumbnailDataUrl(
  data?: UpobrittiFormData
): Promise<string> {
  const { EMPTY_UPOBRITTI_DATA } = await import('../data/upobrittiSchema');
  const canvas = await renderUpobrittiVectorPageCanvas(
    0,
    data || EMPTY_UPOBRITTI_DATA,
    THUMB_SCALE
  );
  return canvas.toDataURL('image/png');
}

export type PdfExportProgressCallback = (
  currentPage: number,
  totalPages: number,
  stageLabel: string
) => void;

function yieldToUiFrame(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => setTimeout(resolve, 12));
    } else {
      setTimeout(resolve, 16);
    }
  });
}

async function canvasToJpegUint8Array(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  if (typeof canvas.toBlob === 'function') {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.94)
    );
    if (blob) {
      const buf = await blob.arrayBuffer();
      return new Uint8Array(buf);
    }
  }
  const jpgDataUrl = canvas.toDataURL('image/jpeg', 0.94);
  const base64 = jpgDataUrl.split(',')[1] || '';
  const binaryStr = atob(base64);
  const jpgBytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    jpgBytes[i] = binaryStr.charCodeAt(i);
  }
  return jpgBytes;
}

export async function exportUpobrittiVectorPdf(
  data: UpobrittiFormData,
  onProgress?: PdfExportProgressCallback
): Promise<VectorPdfExportResult> {
  const outDoc = await PDFDocument.create();
  outDoc.setTitle('HSP-MIS Upobritti Application Form');
  outDoc.setCreator('VibeDesk Form Filler (vibedesk.si)');
  outDoc.setProducer('VibeDesk Pure-Vector 300-DPI Form Engine');

  // Standard A4 size in PDF points (595.28 x 841.89)
  const A4_PT_W = 595.28;
  const A4_PT_H = 841.89;
  const totalPages = 5;
  const bnDigits = ['১', '২', '৩', '৪', '৫'];

  for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
    onProgress?.(
      pageIdx + 1,
      totalPages,
      `পৃষ্ঠা ${bnDigits[pageIdx]} / ৫ তৈরি হচ্ছে...`
    );
    await yieldToUiFrame();

    const canvas = await renderUpobrittiVectorPageCanvas(pageIdx, data, EXPORT_SCALE);
    const jpgBytes = await canvasToJpegUint8Array(canvas);
    const embeddedJpg = await outDoc.embedJpg(jpgBytes);
    const page = outDoc.addPage([A4_PT_W, A4_PT_H]);
    page.drawImage(embeddedJpg, {
      x: 0,
      y: 0,
      width: A4_PT_W,
      height: A4_PT_H,
    });
  }

  onProgress?.(totalPages, totalPages, 'PDF ফাইল চূড়ান্ত করা হচ্ছে...');
  await yieldToUiFrame();

  const outBytes = await outDoc.save();
  const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });

  const safeStudent = (data.studentNameEn || 'student')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const filename = `hsp-mis-upobritti-${safeStudent || 'form'}.pdf`;

  return {
    blob,
    filename,
    sizeBytes: outBytes.byteLength,
    pageCount: totalPages,
  };
}
