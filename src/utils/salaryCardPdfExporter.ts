/**
 * Official Security-Paper Salary Card (1080x1080 Social PNG) & A4 Statement PDF Exporter
 * Visual System: Archival Ivory (#FBF8F1), Deep Navy (#0B2840), Emerald (#127A4E), Gold (#C9963B), Soft Teal (#E3F1F4)
 * Typography: Noto Serif Bengali + Anek Bangla + Plus Jakarta Sans
 * Includes custom authority/institution logo support, mandatory disclaimer, and VibeDesk credit.
 */

import { PDFDocument } from 'pdf-lib';
import { toBanglaDigits } from './banglaAndPolicyLogic';
import {
  formatShortGradeName,
  getGradeScaleRow,
  type PayCalcLocale,
  type GovtSalary2026CalculationResult,
  type MpoSalary2026Result,
  type RetirementTimelineProjection,
} from './nationalPayScale2026Logic';

export interface SalaryExportMeta {
  locale: PayCalcLocale;
  mode: 'govt' | 'mpo';
  employeeName?: string;
  designation?: string;
  workplace?: string;
  locationLabel: string;
  dobLabel?: string;
  ageSummary?: string;
  retirementDateLabel?: string;
  customLogoDataUrl?: string;
}

const CARD_PALETTE = {
  ivory: '#FBF8F1',
  paper: '#F6F1E5',
  white: '#FFFFFF',
  navy: '#0B2840',
  navyMuted: '#2C4961',
  emerald: '#127A4E',
  crimson: '#C93B2B',
  tealSoft: '#E3F1F4',
  tealBorder: '#B9DCE3',
  tealDivider: '#B6D4DC',
  goldWarm: '#C9963B',
  goldLight: '#F3E5C2',
  outerBorder: '#DCD2BC',
  rowDivider: '#DFD8C8',
  colDivider: '#C9DFD6',
  footerRule: '#9AC5D0',
  stripBorder: '#E5DEC9',
};

const FONT_BODY_BN = '"Anek Bangla", "Noto Serif Bengali", "Plus Jakarta Sans", sans-serif';
const FONT_BODY_EN = '"Plus Jakarta Sans", "Anek Bangla", sans-serif';
const FONT_SERIF_BN = '"Noto Serif Bengali", "Anek Bangla", serif';
const FONT_SERIF_EN = '"Plus Jakarta Sans", "Noto Serif Bengali", sans-serif';

function fmtMoney(amount: number, locale: PayCalcLocale): string {
  const formatted = Math.round(amount).toLocaleString('en-IN');
  return locale === 'bn' ? `৳${toBanglaDigits(formatted)}` : `৳${formatted}`;
}

function fmtNum(n: number | string, locale: PayCalcLocale): string {
  return locale === 'bn' ? toBanglaDigits(n) : String(n);
}

async function ensureFontsLoaded(): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
    if (document.fonts.status === 'loaded') return;
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => setTimeout(resolve, 600)),
      ]);
    } catch {
      // Ignore font loading timeout
    }
  }
}

async function loadImageFromSrc(src: string): Promise<HTMLImageElement | null> {
  if (typeof window === 'undefined' || typeof Image === 'undefined' || !src) return null;
  return new Promise((resolve) => {
    let settled = false;
    const finish = (result: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };
    const timer = setTimeout(() => finish(null), 2500);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => finish(img);
    img.onerror = () => finish(null);
    img.src = src;
  });
}

async function loadVibeDeskLogo(): Promise<HTMLImageElement | null> {
  return loadImageFromSrc('/assets/aistudio/VibeDesk_Icon_594af362.png');
}

async function loadDefaultAuthorityLogo(mode: 'govt' | 'mpo'): Promise<HTMLImageElement | null> {
  const src =
    mode === 'govt'
      ? '/assets/aistudio/BD_Gov_Logo_e9b1de9b.png'
      : '/assets/aistudio/dshe_logo_abde9260.png';
  return loadImageFromSrc(src);
}

async function canvasToPngBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  if (typeof canvas.toBlob === 'function') {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png', 1.0)
    );
    if (blob) {
      const buf = await blob.arrayBuffer();
      return new Uint8Array(buf);
    }
  }
  const dataUrl = canvas.toDataURL('image/png', 1.0);
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fillStyle?: string | CanvasGradient,
  strokeStyle?: string,
  lineWidth = 1.5
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function truncateText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let cut = text;
  while (cut.length > 4 && ctx.measureText(`${cut}…`).width > maxWidth) {
    cut = cut.slice(0, -1);
  }
  return `${cut}…`;
}

function drawSecurityPaperBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  outerMargin = 20
) {
  // Warm backdrop
  ctx.fillStyle = '#E7E1D3';
  ctx.fillRect(0, 0, width, height);

  const cardX = outerMargin;
  const cardY = outerMargin;
  const cardW = width - outerMargin * 2;
  const cardH = height - outerMargin * 2;

  // Main paper card shape
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 26, CARD_PALETTE.ivory, CARD_PALETTE.outerBorder, 1.5);

  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 26);
  ctx.clip();

  // Diagonal subtle guilloche lines (-45deg) batched into one path for fast canvas rendering
  ctx.strokeStyle = 'rgba(11, 40, 64, 0.02)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let d = -height; d < width + height; d += 12) {
    ctx.moveTo(d, 0);
    ctx.lineTo(d + height, height);
  }
  ctx.stroke();

  // Top-right warm gold radial glow
  const goldGlow = ctx.createRadialGradient(
    width * 0.9,
    height * 0.12,
    10,
    width * 0.9,
    height * 0.12,
    width * 0.45
  );
  goldGlow.addColorStop(0, 'rgba(201, 150, 59, 0.14)');
  goldGlow.addColorStop(1, 'rgba(201, 150, 59, 0)');
  ctx.fillStyle = goldGlow;
  ctx.fillRect(cardX, cardY, cardW, cardH);

  // Bottom-left soft emerald glow
  const emeraldGlow = ctx.createRadialGradient(
    width * 0.1,
    height * 0.9,
    10,
    width * 0.1,
    height * 0.9,
    width * 0.45
  );
  emeraldGlow.addColorStop(0, 'rgba(18, 122, 78, 0.08)');
  emeraldGlow.addColorStop(1, 'rgba(18, 122, 78, 0)');
  ctx.fillStyle = emeraldGlow;
  ctx.fillRect(cardX, cardY, cardW, cardH);

  ctx.restore();

  // Inner Gold Double Frame
  const innerM = outerMargin + 10;
  const innerW = width - innerM * 2;
  const innerH = height - innerM * 2;
  drawRoundedRect(ctx, innerM, innerM, innerW, innerH, 20, undefined, 'rgba(201, 150, 59, 0.5)', 1.5);

  // Top gradient accent strip clipped inside inner frame
  ctx.save();
  drawRoundedRect(ctx, innerM, innerM, innerW, innerH, 20);
  ctx.clip();
  const topGrad = ctx.createLinearGradient(innerM, 0, innerM + innerW, 0);
  topGrad.addColorStop(0, CARD_PALETTE.navy);
  topGrad.addColorStop(0.5, CARD_PALETTE.emerald);
  topGrad.addColorStop(1, CARD_PALETTE.goldWarm);
  ctx.fillStyle = topGrad;
  ctx.fillRect(innerM, innerM, innerW, 7);

  // Subtle giant Taka watermark on right side
  const wmX = width - innerM - 130;
  const wmY = innerM + 260;
  ctx.save();
  ctx.strokeStyle = 'rgba(11, 40, 64, 0.045)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(wmX, wmY, 128, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(wmX, wmY, 110, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(11, 40, 64, 0.04)';
  ctx.font = `800 165px ${FONT_SERIF_BN}`;
  const tW = ctx.measureText('৳').width;
  ctx.fillText('৳', wmX - tW / 2, wmY + 56);
  ctx.restore();

  ctx.restore();
}

function drawContainedLogo(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  centerX: number,
  centerY: number,
  maxW: number,
  maxH: number
) {
  const scale = Math.min(maxW / img.width, maxH / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, centerX - dw / 2, centerY - dh / 2, dw, dh);
}

function drawVibeDeskFooterOnCanvas(
  ctx: CanvasRenderingContext2D,
  logo: HTMLImageElement | null,
  x: number,
  y: number,
  width: number,
  rightTag: string,
  fontBody: string
) {
  ctx.strokeStyle = CARD_PALETTE.footerRule;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(x, y - 18);
  ctx.lineTo(x + width, y - 18);
  ctx.stroke();

  let tx = x;
  if (logo) {
    ctx.drawImage(logo, x, y - 6, 26, 26);
    tx = x + 34;
  } else {
    drawRoundedRect(ctx, x, y - 6, 26, 26, 6, CARD_PALETTE.navy);
    ctx.fillStyle = CARD_PALETTE.goldWarm;
    ctx.font = `700 15px ${FONT_BODY_EN}`;
    ctx.fillText('V', x + 7.5, y + 12);
    tx = x + 34;
  }

  ctx.fillStyle = CARD_PALETTE.navy;
  ctx.font = `700 18px ${FONT_BODY_EN}`;
  ctx.fillText('VibeDesk', tx, y + 13);

  const bw = ctx.measureText('VibeDesk').width;
  ctx.fillStyle = CARD_PALETTE.navyMuted;
  ctx.font = `500 16px ${FONT_BODY_EN}`;
  ctx.fillText(' • vibedesk.si', tx + bw, y + 13);

  ctx.fillStyle = CARD_PALETTE.navyMuted;
  ctx.font = `600 16px ${fontBody}`;
  const rw = ctx.measureText(rightTag).width;
  ctx.fillText(rightTag, x + width - rw, y + 13);
}

/**
 * Renders the 1080×1080 Square Security-Paper Salary Card PNG matching the reference HTML design
 */
export function renderOfficialSalaryCardCanvas(params: {
  meta: SalaryExportMeta;
  govtResult?: GovtSalary2026CalculationResult;
  mpoResult?: MpoSalary2026Result;
  timeline: RetirementTimelineProjection;
  logo?: HTMLImageElement | null;
  customLogo?: HTMLImageElement | null;
}): HTMLCanvasElement {
  const { meta, govtResult, mpoResult, timeline, logo = null, customLogo = null } = params;
  const bn = meta.locale === 'bn';
  const fontBody = bn ? FONT_BODY_BN : FONT_BODY_EN;
  const fontSerif = bn ? FONT_SERIF_BN : FONT_SERIF_EN;

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d')!;

  drawSecurityPaperBackground(ctx, 1080, 1080, 18);

  const padX = 64;
  const innerW = 1080 - padX * 2;
  const fixation = govtResult ? govtResult.fixation : mpoResult!.fixation;
  const gradeRow = getGradeScaleRow(fixation.gradeId);
  const shortGrade = formatShortGradeName(gradeRow, meta.locale);

  // 1. Header Left Column (Category Tag, Main Title, Grade/Step Pill, Bar, Name/Designation/School)
  let curY = 62;

  ctx.fillStyle = CARD_PALETTE.navyMuted;
  ctx.font = `600 17px ${fontBody}`;
  const catPrefix =
    meta.mode === 'mpo'
      ? bn
        ? 'এমপিও শিক্ষক ও কর্মচারী'
        : 'MPO Teacher & Staff'
      : bn
      ? 'সরকারি কর্মচারী'
      : 'Government Employee';
  const catSuffix = bn ? 'জাতীয় বেতনস্কেল ২০২৬' : 'National Pay Scale 2026';
  ctx.fillText(catPrefix, padX, curY);
  const cpw = ctx.measureText(catPrefix).width;
  ctx.fillStyle = CARD_PALETTE.goldWarm;
  ctx.font = `700 18px ${fontBody}`;
  ctx.fillText(' · ', padX + cpw, curY);
  const dotW = ctx.measureText(' · ').width;
  ctx.fillStyle = CARD_PALETTE.navyMuted;
  ctx.font = `600 17px ${fontBody}`;
  ctx.fillText(catSuffix, padX + cpw + dotW, curY);

  curY += 46;

  // Main Title
  ctx.fillStyle = CARD_PALETTE.navy;
  ctx.font = `800 44px ${fontSerif}`;
  ctx.fillText(
    meta.mode === 'mpo'
      ? bn
        ? 'এমপিও স্যালারি কার্ড'
        : 'MPO Salary Card'
      : bn
      ? 'সরকারি স্যালারি কার্ড'
      : 'Official Salary Card',
    padX,
    curY
  );

  curY += 18;

  // Grade & Step Badge Pill
  const gradeStepText = bn
    ? `${shortGrade} · ধাপ-${toBanglaDigits(fixation.determinedStep2026On1July2026)}`
    : `${shortGrade} · Step ${fixation.determinedStep2026On1July2026}`;
  ctx.font = `700 18px ${fontBody}`;
  const pillW = ctx.measureText(gradeStepText).width + 44;
  drawRoundedRect(
    ctx,
    padX,
    curY,
    pillW,
    34,
    17,
    'rgba(11, 40, 64, 0.06)',
    'rgba(11, 40, 64, 0.16)',
    1
  );
  ctx.fillStyle = CARD_PALETTE.emerald;
  ctx.beginPath();
  ctx.arc(padX + 16, curY + 17, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = CARD_PALETTE.navy;
  ctx.fillText(gradeStepText, padX + 28, curY + 23);

  curY += 48;

  // Navy + Gold Accent Bar
  drawRoundedRect(ctx, padX, curY, 68, 3.5, 2, CARD_PALETTE.navy);
  drawRoundedRect(ctx, padX + 74, curY, 24, 3.5, 2, CARD_PALETTE.goldWarm);

  curY += 46;

  // Employee Name, Designation & Institution (No placeholder text when omitted)
  const empName = meta.employeeName?.trim() || '';
  const empDesig = meta.designation?.trim() || '';
  const empWork = meta.workplace?.trim() || '';

  if (empName) {
    ctx.fillStyle = CARD_PALETTE.navy;
    ctx.font = `700 34px ${fontSerif}`;
    ctx.fillText(truncateText(ctx, empName, 620), padX, curY);
    curY += 32;
  }

  if (empDesig) {
    ctx.fillStyle = 'rgba(11, 40, 64, 0.9)';
    ctx.font = `600 19px ${fontBody}`;
    ctx.fillText(truncateText(ctx, empDesig, 620), padX, curY);
    curY += 27;
  }

  if (empWork) {
    ctx.fillStyle = CARD_PALETTE.navyMuted;
    ctx.font = `500 18px ${fontBody}`;
    ctx.fillText(truncateText(ctx, empWork, 620), padX, curY);
  }

  // 1B. Top-Right Official Authority Logo Frame (Only Logo) & Gazette Pill
  const crestBoxW = 224;
  const crestBoxX = 1080 - padX - crestBoxW;
  const crestBoxY = 54;
  const crestBoxH = 182;
  drawRoundedRect(
    ctx,
    crestBoxX,
    crestBoxY,
    crestBoxW,
    crestBoxH,
    18,
    'rgba(255, 255, 255, 0.82)',
    'rgba(201, 150, 59, 0.42)',
    1.25
  );

  const crestCenterX = crestBoxX + crestBoxW / 2;
  const crestCenterY = crestBoxY + crestBoxH / 2;
  const activeLogo = customLogo;

  if (activeLogo) {
    drawContainedLogo(ctx, activeLogo, crestCenterX, crestCenterY, 150, 148);
  }

  // Small Coin Badge below Logo Box
  const coinBadgeY = crestBoxY + crestBoxH + 14;
  const coinBadgeH = 44;
  drawRoundedRect(
    ctx,
    crestBoxX - 6,
    coinBadgeY,
    crestBoxW + 6,
    coinBadgeH,
    12,
    'rgba(18, 122, 78, 0.1)',
    'rgba(18, 122, 78, 0.3)',
    1
  );
  // Gold coin circle
  ctx.beginPath();
  ctx.arc(crestBoxX + 18, coinBadgeY + 22, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#E6B85C';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#9A6B19';
  ctx.stroke();
  ctx.fillStyle = CARD_PALETTE.navy;
  ctx.font = `800 15px ${FONT_SERIF_BN}`;
  ctx.fillText('৳', crestBoxX + 13, coinBadgeY + 27);

  ctx.fillStyle = CARD_PALETTE.emerald;
  ctx.font = `700 ${bn ? '12.5px' : '11px'} ${bn ? fontBody : FONT_BODY_EN}`;
  ctx.fillText(bn ? 'গেজেট অনুযায়ী' : 'GAZETTE ESTIMATE', crestBoxX + 40, coinBadgeY + 18);
  ctx.fillStyle = CARD_PALETTE.navy;
  ctx.font = `700 14px ${fontBody}`;
  ctx.fillText(bn ? 'সম্ভাব্য স্কেল হিসাব' : 'Estimated Scale', crestBoxX + 40, coinBadgeY + 37);

  // 2. Hero Net Payable Callout Box
  curY = 330;
  const heroH = 154;
  const heroGrad = ctx.createLinearGradient(padX, curY, padX + innerW, curY + heroH);
  heroGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
  heroGrad.addColorStop(0.5, '#F7F3E8');
  heroGrad.addColorStop(1, '#EFE8D5');
  drawRoundedRect(
    ctx,
    padX,
    curY,
    innerW,
    heroH,
    18,
    heroGrad,
    'rgba(201, 150, 59, 0.45)',
    1.25
  );

  // Right decorative currency circle inside Net Pay box
  const coinX = padX + innerW - 76;
  const coinY = curY + heroH / 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(coinX, coinY, 44, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(243, 229, 194, 0.45)';
  ctx.fill();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(201, 150, 59, 0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(coinX, coinY, 32, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(11, 40, 64, 0.2)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = 'rgba(11, 40, 64, 0.78)';
  ctx.font = `800 38px ${FONT_SERIF_BN}`;
  const tw = ctx.measureText('৳').width;
  ctx.fillText('৳', coinX - tw / 2, coinY + 13);
  ctx.restore();

  // Hero top label with emerald circle ৳
  ctx.beginPath();
  ctx.arc(padX + 34, curY + 34, 11, 0, Math.PI * 2);
  ctx.fillStyle = CARD_PALETTE.emerald;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 13px ${FONT_SERIF_BN}`;
  ctx.fillText('৳', padX + 30, curY + 39);

  const heroTitle =
    meta.mode === 'mpo'
      ? bn
        ? 'মাসিক নিট ব্যাংক প্রাপ্য  |  ১০% কর্তন বাদে'
        : 'Net Monthly Bank Pay  |  After 10% Deduction'
      : bn
      ? 'মাসিক মোট বেতন ও ভাতা  |  ২০২৬ স্কেল'
      : 'Monthly Gross Salary  |  2026 Scale';

  ctx.fillStyle = CARD_PALETTE.navy;
  ctx.font = `700 18px ${fontBody}`;
  ctx.fillText(heroTitle, padX + 54, curY + 40);

  const primaryAmount =
    meta.mode === 'mpo'
      ? mpoResult!.netBankReceivableMonthly2026
      : govtResult!.full2026GazetteSnapshot.grossMonthlySalary;

  const amountWords =
    meta.mode === 'mpo'
      ? bn
        ? mpoResult!.netBankInWordsBn
        : mpoResult!.netBankInWordsEn
      : bn
      ? govtResult!.full2026GrossInWordsBn
      : govtResult!.full2026GrossInWordsEn;

  ctx.fillStyle = CARD_PALETTE.navy;
  ctx.font = `800 66px ${fontSerif}`;
  ctx.fillText(fmtMoney(primaryAmount, meta.locale), padX + 26, curY + 108);

  ctx.fillStyle = CARD_PALETTE.navyMuted;
  ctx.font = `600 19px ${fontBody}`;
  ctx.fillText(truncateText(ctx, amountWords, innerW - 160), padX + 26, curY + 140);

  curY += heroH + 24;

  // 3. Two-Column Breakdown: Left (মূল বেতন) & Right (ভাতা ও কর্তন)
  const colGap = 48;
  const colW = (innerW - colGap) / 2;
  const leftX = padX;
  const rightX = padX + colW + colGap;

  // Vertical divider between left & right column
  ctx.strokeStyle = CARD_PALETTE.colDivider;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX + colW + colGap / 2, curY + 4);
  ctx.lineTo(padX + colW + colGap / 2, curY + 210);
  ctx.stroke();

  // Left Column Header
  ctx.fillStyle = CARD_PALETTE.navy;
  ctx.font = `700 24px ${fontSerif}`;
  ctx.fillText(bn ? 'মূল বেতন' : 'Basic Pay', leftX, curY + 22);

  const leftTag = bn ? 'তুলনামূলক স্কেল' : 'Scale Comparison';
  ctx.font = `600 12.5px ${fontBody}`;
  const lTagW = ctx.measureText(leftTag).width + 20;
  drawRoundedRect(
    ctx,
    leftX + colW - lTagW,
    curY + 2,
    lTagW,
    24,
    12,
    CARD_PALETTE.paper,
    '#E2D9C4',
    1
  );
  ctx.fillStyle = CARD_PALETTE.navyMuted;
  ctx.fillText(leftTag, leftX + colW - lTagW + 10, curY + 18);

  const basicRows = [
    {
      lbl: bn
        ? `২০১৫ (ধাপ-${toBanglaDigits(fixation.step2015OneBased)})`
        : `2015 (Step ${fixation.step2015OneBased})`,
      val: fmtMoney(fixation.basic2015On30June2026, meta.locale),
      emerald: false,
    },
    {
      lbl: bn
        ? `২০২৬ (ধাপ-${toBanglaDigits(fixation.determinedStep2026On1July2026)})`
        : `2026 (Step ${fixation.determinedStep2026On1July2026})`,
      val: fmtMoney(fixation.determinedBasic2026On1July2026, meta.locale),
      emerald: false,
    },
    {
      lbl: bn ? 'বেতন বৃদ্ধি' : 'Pay Increase',
      val: `+${fmtMoney(fixation.totalFullScaleBasicIncrease, meta.locale)}`,
      emerald: true,
    },
  ];

  let leftRowY = curY + 56;
  for (let i = 0; i < basicRows.length; i++) {
    const r = basicRows[i];
    ctx.fillStyle = CARD_PALETTE.navy;
    ctx.font = `${r.emerald ? '600' : '500'} 19px ${fontBody}`;
    ctx.fillText(r.lbl, leftX, leftRowY);

    ctx.fillStyle = r.emerald ? CARD_PALETTE.emerald : CARD_PALETTE.navy;
    ctx.font = `700 ${r.emerald ? '21px' : '19px'} ${fontBody}`;
    const vw = ctx.measureText(r.val).width;
    ctx.fillText(r.val, leftX + colW - vw, leftRowY);

    if (i < basicRows.length - 1) {
      ctx.strokeStyle = CARD_PALETTE.rowDivider;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(leftX, leftRowY + 14);
      ctx.lineTo(leftX + colW, leftRowY + 14);
      ctx.stroke();
    }
    leftRowY += 44;
  }

  // Right Column Header
  ctx.fillStyle = CARD_PALETTE.navy;
  ctx.font = `700 24px ${fontSerif}`;
  ctx.fillText(bn ? 'ভাতা ও কর্তন' : 'Allowances & Deductions', rightX, curY + 22);

  const rightTag = bn ? 'মাসিক ও উৎসব' : 'Monthly & Bonus';
  ctx.font = `600 12.5px ${fontBody}`;
  const rTagW = ctx.measureText(rightTag).width + 20;
  drawRoundedRect(
    ctx,
    rightX + colW - rTagW,
    curY + 2,
    rTagW,
    24,
    12,
    CARD_PALETTE.paper,
    '#E2D9C4',
    1
  );
  ctx.fillStyle = CARD_PALETTE.navyMuted;
  ctx.fillText(rightTag, rightX + colW - rTagW + 10, curY + 18);

  const rightRows: Array<{ lbl: string; val: string; neg?: boolean }> =
    meta.mode === 'mpo'
      ? [
          {
            lbl: bn ? 'বাড়ি ভাড়া ভাতা' : 'House Rent',
            val: fmtMoney(mpoResult!.houseRentAllowance, meta.locale),
          },
          {
            lbl: bn ? 'চিকিৎসা ভাতা' : 'Medical Allowance',
            val: fmtMoney(mpoResult!.medicalAllowance, meta.locale),
          },
          {
            lbl: bn ? 'অবসর ও কল্যাণ (১০%)' : 'Retirement & Welfare (10%)',
            val: `-${fmtMoney(mpoResult!.totalMandatoryDeduction10Percent, meta.locale)}`,
            neg: true,
          },
          {
            lbl: bn ? 'উৎসব ভাতা (প্রতিটি)' : 'Festival Bonus (Each)',
            val: fmtMoney(mpoResult!.festivalBonusEach, meta.locale),
          },
        ]
      : [
          {
            lbl: bn
              ? `বাড়ি ভাড়া (${toBanglaDigits(govtResult!.houseRentRate2026Percent)}%)`
              : `House Rent (${govtResult!.houseRentRate2026Percent}%)`,
            val: fmtMoney(govtResult!.full2026GazetteSnapshot.houseRentAllowance, meta.locale),
          },
          {
            lbl: bn ? 'চিকিৎসা ভাতা' : 'Medical Allowance',
            val: fmtMoney(govtResult!.full2026GazetteSnapshot.medicalAllowance, meta.locale),
          },
          {
            lbl: bn ? 'মোবাইল ও শিক্ষা ভাতা' : 'Mobile & Education',
            val: fmtMoney(
              govtResult!.full2026GazetteSnapshot.mobileAllowance +
                govtResult!.full2026GazetteSnapshot.educationAllowance,
              meta.locale
            ),
          },
          {
            lbl: bn ? 'উৎসব ভাতা (প্রতিটি)' : 'Festival Bonus (Each)',
            val: fmtMoney(govtResult!.full2026GazetteSnapshot.festivalBonusEach, meta.locale),
          },
        ];

  let rightRowY = curY + 56;
  for (let i = 0; i < rightRows.length; i++) {
    const r = rightRows[i];
    ctx.fillStyle = CARD_PALETTE.navy;
    ctx.font = `500 18.5px ${fontBody}`;
    ctx.fillText(truncateText(ctx, r.lbl, colW - 115), rightX, rightRowY);

    ctx.fillStyle = r.neg ? CARD_PALETTE.crimson : CARD_PALETTE.navy;
    ctx.font = `700 19px ${fontBody}`;
    const vw = ctx.measureText(r.val).width;
    ctx.fillText(r.val, rightX + colW - vw, rightRowY);

    if (i < rightRows.length - 1) {
      ctx.strokeStyle = CARD_PALETTE.rowDivider;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rightX, rightRowY + 13);
      ctx.lineTo(rightX + colW, rightRowY + 13);
      ctx.stroke();
    }
    rightRowY += 42;
  }

  curY += 226;

  // 4. Soft Teal Phased Salary Banner Box (ধাপভিত্তিক বেতন)
  const phaseBoxH = 122;
  drawRoundedRect(
    ctx,
    padX,
    curY,
    innerW,
    phaseBoxH,
    18,
    'rgba(227, 241, 244, 0.9)',
    CARD_PALETTE.tealBorder,
    1.25
  );

  ctx.fillStyle = CARD_PALETTE.navy;
  ctx.font = `700 21px ${fontSerif}`;
  ctx.fillText(bn ? 'ধাপভিত্তিক বেতন' : 'Phased Basic Pay', padX + 26, curY + 34);

  const phaseTag = bn ? 'বাস্তবায়ন পর্যায়' : 'Rollout Phases';
  ctx.fillStyle = CARD_PALETTE.navyMuted;
  ctx.font = `600 13.5px ${fontBody}`;
  ctx.fillText(phaseTag, padX + innerW - 26 - ctx.measureText(phaseTag).width, curY + 32);

  const phases = [
    {
      title: bn
        ? `জুলাই ২০২৬ (${toBanglaDigits(fixation.phase1RatioPercent)}%)`
        : `Jul 2026 (${fixation.phase1RatioPercent}%)`,
      amount: fmtMoney(fixation.phase1PayableBasicJulDec2026, meta.locale),
      emerald: false,
    },
    {
      title: bn
        ? `জানুয়ারি ২০২৭ (${toBanglaDigits(fixation.phase2RatioPercent)}%)`
        : `Jan 2027 (${fixation.phase2RatioPercent}%)`,
      amount: fmtMoney(fixation.phase2PayableBasicJanJun2027, meta.locale),
      emerald: false,
    },
    {
      title: bn ? 'জুলাই ২০২৭ (১০০%)' : 'Jul 2027 (100%)',
      amount: fmtMoney(fixation.phase3PayableBasicJul2027Onwards, meta.locale),
      emerald: true,
    },
  ];

  const pColW = (innerW - 52) / 3;
  for (let i = 0; i < 3; i++) {
    const px = padX + 26 + i * pColW + (i > 0 ? 18 : 0);
    if (i > 0) {
      ctx.strokeStyle = CARD_PALETTE.tealDivider;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(padX + 26 + i * pColW, curY + 52);
      ctx.lineTo(padX + 26 + i * pColW, curY + 104);
      ctx.stroke();
    }
    ctx.fillStyle = CARD_PALETTE.navyMuted;
    ctx.font = `500 16px ${fontBody}`;
    ctx.fillText(phases[i].title, px, curY + 68);

    ctx.fillStyle = phases[i].emerald ? CARD_PALETTE.emerald : CARD_PALETTE.navy;
    ctx.font = `800 28px ${fontSerif}`;
    ctx.fillText(phases[i].amount, px, curY + 102);
  }

  curY += phaseBoxH + 16;

  // 5. Retirement & Last Basic Summary Strip
  const retStripH = 44;
  drawRoundedRect(
    ctx,
    padX,
    curY,
    innerW,
    retStripH,
    12,
    CARD_PALETTE.paper,
    CARD_PALETTE.stripBorder,
    1
  );

  const retDateTxt =
    meta.retirementDateLabel ||
    (bn ? timeline.retirementFiscalYearBn : timeline.retirementFiscalYearEn);

  const retStripStr =
    meta.mode === 'mpo'
      ? bn
        ? `অবসর: ${retDateTxt}   •   শেষ মূল বেতন: ${fmtMoney(
            timeline.finalBasicAtRetirement,
            'bn'
          )}`
        : `Retirement: ${retDateTxt}   •   Final Basic: ${fmtMoney(
            timeline.finalBasicAtRetirement,
            'en'
          )}`
      : bn
      ? `অবসর: ${retDateTxt}   •   শেষ মূল বেতন: ${fmtMoney(
          timeline.finalBasicAtRetirement,
          'bn'
        )}   •   আনুমানিক পেনশন: ${fmtMoney(
          timeline.estimatedMonthlyNetPensionAtRetirement,
          'bn'
        )}`
      : `Retirement: ${retDateTxt}   •   Final Basic: ${fmtMoney(
          timeline.finalBasicAtRetirement,
          'en'
        )}   •   Est. Pension: ${fmtMoney(
          timeline.estimatedMonthlyNetPensionAtRetirement,
          'en'
        )}`;

  ctx.fillStyle = CARD_PALETTE.navy;
  ctx.font = `700 17px ${fontBody}`;
  ctx.fillText(
    truncateText(ctx, retStripStr, innerW - 36),
    540 - Math.min(innerW - 36, ctx.measureText(retStripStr).width) / 2,
    curY + 28
  );

  // 6. Mandatory Disclaimer Notice above Footer
  curY += retStripH + 22;
  const disclaimerText = bn
    ? 'ডিসক্লেইমার: এটি কোনো অফিসিয়াল ডিক্লারেশন নয়, শুধু গেজেট অনুযায়ী সম্ভাব্য হিসাব।'
    : 'Disclaimer: This is not an official declaration; only an estimated calculation based on the Gazette.';

  ctx.fillStyle = CARD_PALETTE.navyMuted;
  ctx.font = `600 14.5px ${fontBody}`;
  const dTrunc = truncateText(ctx, disclaimerText, innerW);
  ctx.fillText(dTrunc, 540 - ctx.measureText(dTrunc).width / 2, curY + 14);

  // 7. VibeDesk Footer Branding Bar
  drawVibeDeskFooterOnCanvas(ctx, logo, padX, 1008, innerW, meta.locationLabel, fontBody);

  return canvas;
}

/**
 * Renders Page 1 of the A4 Portrait Salary Statement (1240×1754 px) in matching Ivory/Navy/Gold style
 */
function renderOfficialA4StatementPage1(params: {
  meta: SalaryExportMeta;
  govtResult?: GovtSalary2026CalculationResult;
  mpoResult?: MpoSalary2026Result;
  timeline: RetirementTimelineProjection;
  logo: HTMLImageElement | null;
  customLogo: HTMLImageElement | null;
}): HTMLCanvasElement {
  const { meta, govtResult, mpoResult, timeline, logo, customLogo } = params;
  const bn = meta.locale === 'bn';
  const fontBody = bn ? FONT_BODY_BN : FONT_BODY_EN;
  const fontSerif = bn ? FONT_SERIF_BN : FONT_SERIF_EN;

  const canvas = document.createElement('canvas');
  canvas.width = 1240;
  canvas.height = 1754;
  const ctx = canvas.getContext('2d')!;

  drawSecurityPaperBackground(ctx, 1240, 1754, 24);

  const padX = 76;
  const innerW = 1240 - padX * 2;
  const fixation = govtResult ? govtResult.fixation : mpoResult!.fixation;
  const gradeRow = getGradeScaleRow(fixation.gradeId);
  const shortGrade = formatShortGradeName(gradeRow, meta.locale);

  // Top Header Row with Authority Crest
  drawRoundedRect(ctx, 64, 62, 1112, 170, 16, CARD_PALETTE.navy);

  ctx.fillStyle = '#E5BE6B';
  ctx.font = `600 18px ${fontBody}`;
  ctx.fillText(
    meta.mode === 'mpo'
      ? bn
        ? 'এমপিও শিক্ষক ও কর্মচারী · জাতীয় বেতনস্কেল ২০২৬'
        : 'MPO TEACHER & STAFF · NATIONAL PAY SCALE 2026'
      : bn
      ? 'জাতীয় বেতনস্কেল ২০২৬ · সরকারি বেতন বিবরণী'
      : 'NATIONAL PAY SCALE 2026 · GOVERNMENT SALARY STATEMENT',
    padX + 14,
    108
  );

  ctx.fillStyle = CARD_PALETTE.white;
  ctx.font = `800 42px ${fontSerif}`;
  ctx.fillText(
    meta.mode === 'mpo'
      ? bn
        ? 'এমপিও স্যালারি স্টেটমেন্ট'
        : 'MPO Salary Statement'
      : bn
      ? 'সরকারি স্যালারি স্টেটমেন্ট'
      : 'Official Salary Statement',
    padX + 14,
    162
  );

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `500 19px ${fontBody}`;
  ctx.fillText(`${shortGrade}  ·  ${meta.locationLabel}`, padX + 14, 202);

  // Official Authority Logo (or Custom Logo) inside right side of header
  const logoCx = 1094;
  const logoCy = 147;
  drawRoundedRect(
    ctx,
    logoCx - 56,
    logoCy - 56,
    112,
    112,
    18,
    '#FFFFFF',
    CARD_PALETTE.goldWarm,
    2
  );
  if (customLogo) {
    drawContainedLogo(ctx, customLogo, logoCx, logoCy, 92, 92);
  }

  let curY = 256;

  // Profile & DOB / Retirement Bar
  const nameClean = meta.employeeName?.trim() || '';
  const desigClean = meta.designation?.trim() || '';
  const workClean = meta.workplace?.trim() || '';
  const hasProfile = Boolean(nameClean || desigClean || workClean);
  const hasDob = Boolean(meta.dobLabel || meta.retirementDateLabel);

  if (hasProfile || hasDob) {
    const stripH = hasProfile && hasDob ? 98 : 64;
    drawRoundedRect(
      ctx,
      padX,
      curY,
      innerW,
      stripH,
      12,
      CARD_PALETTE.paper,
      CARD_PALETTE.stripBorder,
      1.25
    );
    let lineY = curY + 39;
    if (hasProfile) {
      const profileStr = [nameClean, desigClean, workClean].filter(Boolean).join('  ·  ');
      ctx.fillStyle = CARD_PALETTE.navy;
      ctx.font = `700 22px ${fontSerif}`;
      ctx.fillText(truncateText(ctx, profileStr, innerW - 44), padX + 22, lineY);
      lineY += 38;
    }
    if (hasDob) {
      const dobParts: string[] = [];
      if (meta.dobLabel) {
        dobParts.push(bn ? `জন্ম তারিখ: ${meta.dobLabel}` : `DOB: ${meta.dobLabel}`);
      }
      if (meta.ageSummary) {
        dobParts.push(bn ? `বয়স: ${meta.ageSummary}` : `Age: ${meta.ageSummary}`);
      }
      if (meta.retirementDateLabel) {
        dobParts.push(
          bn ? `অবসর: ${meta.retirementDateLabel}` : `Retirement: ${meta.retirementDateLabel}`
        );
      }
      ctx.fillStyle = CARD_PALETTE.navyMuted;
      ctx.font = `600 18px ${fontBody}`;
      ctx.fillText(truncateText(ctx, dobParts.join('   ·   '), innerW - 44), padX + 22, lineY);
    }
    curY += stripH + 22;
  }

  // Hero Split: Focal Monthly Pay + Basic Fixation
  const leftW = 556;
  const rightW = innerW - leftW - 22;
  const heroBoxH = 190;
  const heroGrad = ctx.createLinearGradient(padX, curY, padX + leftW, curY + heroBoxH);
  heroGrad.addColorStop(0, '#FFFFFF');
  heroGrad.addColorStop(1, '#EFE8D5');
  drawRoundedRect(
    ctx,
    padX,
    curY,
    leftW,
    heroBoxH,
    14,
    heroGrad,
    'rgba(201, 150, 59, 0.5)',
    1.5
  );
  drawRoundedRect(
    ctx,
    padX + leftW + 22,
    curY,
    rightW,
    heroBoxH,
    14,
    CARD_PALETTE.white,
    CARD_PALETTE.stripBorder,
    1.5
  );

  const primaryAmount =
    meta.mode === 'mpo'
      ? mpoResult!.netBankReceivableMonthly2026
      : govtResult!.full2026GazetteSnapshot.grossMonthlySalary;

  ctx.fillStyle = CARD_PALETTE.navyMuted;
  ctx.font = `600 19px ${fontBody}`;
  ctx.fillText(
    meta.mode === 'mpo'
      ? bn
        ? 'মাসিক নিট ব্যাংক প্রাপ্য (১০% কর্তন বাদে)'
        : 'Net Monthly Bank Pay (After 10% Deduction)'
      : bn
      ? 'মাসিক মোট বেতন ও ভাতা (২০২৬ স্কেল)'
      : 'Monthly Gross Salary (2026 Scale)',
    padX + 24,
    curY + 42
  );

  ctx.fillStyle = CARD_PALETTE.navy;
  ctx.font = `800 56px ${fontSerif}`;
  ctx.fillText(fmtMoney(primaryAmount, meta.locale), padX + 24, curY + 114);

  ctx.fillStyle = CARD_PALETTE.emerald;
  ctx.font = `600 17px ${fontBody}`;
  const words =
    meta.mode === 'mpo'
      ? bn
        ? mpoResult!.netBankInWordsBn
        : mpoResult!.netBankInWordsEn
      : bn
      ? govtResult!.full2026GrossInWordsBn
      : govtResult!.full2026GrossInWordsEn;
  ctx.fillText(truncateText(ctx, words, leftW - 48), padX + 24, curY + 158);

  // Right Box: Basic Pay Fixation
  const rx = padX + leftW + 46;
  ctx.fillStyle = CARD_PALETTE.navy;
  ctx.font = `700 21px ${fontSerif}`;
  ctx.fillText(bn ? 'মূল বেতন নির্ধারণ' : 'Basic Pay Fixation', rx, curY + 42);

  ctx.fillStyle = CARD_PALETTE.navyMuted;
  ctx.font = `600 18px ${fontBody}`;
  ctx.fillText(
    bn
      ? `২০১৫ (ধাপ-${toBanglaDigits(fixation.step2015OneBased)}): ${fmtMoney(
          fixation.basic2015On30June2026,
          'bn'
        )}`
      : `2015 (Step ${fixation.step2015OneBased}): ${fmtMoney(
          fixation.basic2015On30June2026,
          'en'
        )}`,
    rx,
    curY + 84
  );

  ctx.fillStyle = CARD_PALETTE.emerald;
  ctx.font = `700 26px ${fontSerif}`;
  ctx.fillText(
    bn
      ? `২০২৬ (ধাপ-${toBanglaDigits(fixation.determinedStep2026On1July2026)}): ${fmtMoney(
          fixation.determinedBasic2026On1July2026,
          'bn'
        )}`
      : `2026 (Step ${fixation.determinedStep2026On1July2026}): ${fmtMoney(
          fixation.determinedBasic2026On1July2026,
          'en'
        )}`,
    rx,
    curY + 124
  );

  ctx.fillStyle = CARD_PALETTE.navy;
  ctx.font = `600 18px ${fontBody}`;
  ctx.fillText(
    bn
      ? `মূল বেতন বৃদ্ধি: +${fmtMoney(fixation.totalFullScaleBasicIncrease, 'bn')}`
      : `Basic Increase: +${fmtMoney(fixation.totalFullScaleBasicIncrease, 'en')}`,
    rx,
    curY + 162
  );

  curY += heroBoxH + 26;

  // 3-Phase Strip (Soft Teal matching card)
  ctx.fillStyle = CARD_PALETTE.navy;
  ctx.font = `700 22px ${fontSerif}`;
  ctx.fillText(bn ? 'ধাপভিত্তিক মূল বেতন' : 'Phased Basic Pay', padX, curY);
  curY += 16;

  const pW = (innerW - 32) / 3;
  const pItems = [
    {
      head: bn
        ? `জুলাই–ডিসে ২০২৬ (${toBanglaDigits(fixation.phase1RatioPercent)}%)`
        : `Jul–Dec 2026 (${fixation.phase1RatioPercent}%)`,
      val: fmtMoney(fixation.phase1PayableBasicJulDec2026, meta.locale),
      green: false,
    },
    {
      head: bn
        ? `জানু–জুন ২০২৭ (${toBanglaDigits(fixation.phase2RatioPercent)}%)`
        : `Jan–Jun 2027 (${fixation.phase2RatioPercent}%)`,
      val: fmtMoney(fixation.phase2PayableBasicJanJun2027, meta.locale),
      green: false,
    },
    {
      head: bn ? 'জুলাই ২০২৭ হতে (১০০%)' : 'From Jul 2027 (100%)',
      val: fmtMoney(fixation.phase3PayableBasicJul2027Onwards, meta.locale),
      green: true,
    },
  ];
  for (let i = 0; i < 3; i++) {
    const px = padX + i * (pW + 16);
    drawRoundedRect(
      ctx,
      px,
      curY,
      pW,
      86,
      12,
      CARD_PALETTE.tealSoft,
      CARD_PALETTE.tealBorder,
      1.25
    );
    ctx.fillStyle = CARD_PALETTE.navyMuted;
    ctx.font = `600 17px ${fontBody}`;
    ctx.fillText(pItems[i].head, px + 18, curY + 32);

    ctx.fillStyle = pItems[i].green ? CARD_PALETTE.emerald : CARD_PALETTE.navy;
    ctx.font = `800 28px ${fontSerif}`;
    ctx.fillText(pItems[i].val, px + 18, curY + 68);
  }

  curY += 116;

  // Itemized Table
  ctx.fillStyle = CARD_PALETTE.navy;
  ctx.font = `700 22px ${fontSerif}`;
  ctx.fillText(bn ? 'বেতন ও ভাতার হিসাব' : 'Salary & Allowance Breakdown', padX, curY);
  curY += 16;

  drawRoundedRect(ctx, padX, curY, innerW, 50, 8, CARD_PALETTE.navy);
  ctx.fillStyle = CARD_PALETTE.white;
  ctx.font = `600 18px ${fontBody}`;
  ctx.fillText(bn ? 'খাত' : 'Component', padX + 22, curY + 32);
  ctx.fillText(bn ? '২০১৫ স্কেল' : '2015 Scale', padX + 690, curY + 32);
  ctx.fillText(bn ? '২০২৬ স্কেল' : '2026 Scale', padX + 895, curY + 32);

  curY += 56;

  const tableRows: Array<{
    name: string;
    v2015: string;
    v2026: string;
    isNeg?: boolean;
    isBold?: boolean;
  }> = [
    {
      name: bn ? 'নির্ধারিত মূল বেতন' : 'Fixed Basic Pay',
      v2015: fmtMoney(fixation.basic2015On30June2026, meta.locale),
      v2026: fmtMoney(fixation.determinedBasic2026On1July2026, meta.locale),
      isBold: true,
    },
  ];

  if (meta.mode === 'mpo') {
    const legacyHr = Math.max(2000, Math.round(mpoResult!.basic2015 * 0.075));
    tableRows.push(
      {
        name: bn
          ? `বাড়ি ভাড়া ভাতা (${mpoResult!.houseRentRateNoteBn})`
          : `House Rent (${mpoResult!.houseRentRateNoteEn})`,
        v2015: fmtMoney(legacyHr, meta.locale),
        v2026: fmtMoney(mpoResult!.houseRentAllowance, meta.locale),
      },
      {
        name: bn ? 'চিকিৎসা ভাতা' : 'Medical Allowance',
        v2015: fmtMoney(500, meta.locale),
        v2026: fmtMoney(mpoResult!.medicalAllowance, meta.locale),
      },
      {
        name: bn ? 'অবসর সুবিধা বোর্ড কর্তন (৬%)' : 'Retirement Board Deduction (6%)',
        v2015: `-${fmtMoney(Math.round(mpoResult!.basic2015 * 0.06), meta.locale)}`,
        v2026: `-${fmtMoney(mpoResult!.terbbRetirementDeduction6Percent, meta.locale)}`,
        isNeg: true,
      },
      {
        name: bn ? 'কল্যাণ ট্রাস্ট কর্তন (৪%)' : 'Welfare Trust Deduction (4%)',
        v2015: `-${fmtMoney(Math.round(mpoResult!.basic2015 * 0.04), meta.locale)}`,
        v2026: `-${fmtMoney(mpoResult!.welfareTrustDeduction4Percent, meta.locale)}`,
        isNeg: true,
      },
      {
        name: bn ? 'মাসিক নিট ব্যাংক প্রাপ্য' : 'Net Monthly Bank Receivable',
        v2015: fmtMoney(mpoResult!.legacy2015NetBankReceivable, meta.locale),
        v2026: fmtMoney(mpoResult!.netBankReceivableMonthly2026, meta.locale),
        isBold: true,
      },
      {
        name: bn ? 'উৎসব ভাতা (প্রতিটি) ও বৈশাখী' : 'Festival Bonus (Each) & Baishakhi',
        v2015: `${fmtMoney(Math.round(mpoResult!.basic2015 * 0.5), meta.locale)} / ${fmtMoney(
          Math.round(mpoResult!.basic2015 * 0.2),
          meta.locale
        )}`,
        v2026: `${fmtMoney(mpoResult!.festivalBonusEach, meta.locale)} / ${fmtMoney(
          mpoResult!.baishakhiAllowance,
          meta.locale
        )}`,
      }
    );
  } else {
    for (const item of govtResult!.allowanceLineItems) {
      if (item.amount2015Legacy === 0 && item.amount2026Gazette === 0) continue;
      tableRows.push({
        name: bn ? item.labelBn : item.labelEn,
        v2015: fmtMoney(item.amount2015Legacy, meta.locale),
        v2026: fmtMoney(item.amount2026Gazette, meta.locale),
      });
    }
    tableRows.push(
      {
        name: bn ? 'মাসিক মোট বেতন ও ভাতা' : 'Monthly Gross Salary',
        v2015: fmtMoney(govtResult!.legacy2015Snapshot.grossMonthlySalary, meta.locale),
        v2026: fmtMoney(govtResult!.full2026GazetteSnapshot.grossMonthlySalary, meta.locale),
        isBold: true,
      },
      {
        name: bn ? 'উৎসব ভাতা (প্রতিটি) ও বৈশাখী' : 'Festival Bonus (Each) & Baishakhi',
        v2015: `${fmtMoney(govtResult!.legacy2015Snapshot.festivalBonusEach, meta.locale)} / ${fmtMoney(
          govtResult!.legacy2015Snapshot.baishakhiAllowance,
          meta.locale
        )}`,
        v2026: `${fmtMoney(
          govtResult!.full2026GazetteSnapshot.festivalBonusEach,
          meta.locale
        )} / ${fmtMoney(govtResult!.full2026GazetteSnapshot.baishakhiAllowance, meta.locale)}`,
      }
    );
  }

  for (let i = 0; i < tableRows.length && curY < 1390; i++) {
    const tr = tableRows[i];
    drawRoundedRect(
      ctx,
      padX,
      curY,
      innerW,
      50,
      6,
      tr.isBold ? CARD_PALETTE.paper : i % 2 === 0 ? CARD_PALETTE.white : '#FCF9F3',
      CARD_PALETTE.rowDivider,
      1
    );
    ctx.fillStyle = tr.isNeg ? CARD_PALETTE.crimson : CARD_PALETTE.navy;
    ctx.font = `${tr.isBold ? '700' : '600'} 19px ${fontBody}`;
    ctx.fillText(truncateText(ctx, tr.name, 640), padX + 22, curY + 32);

    ctx.fillStyle = CARD_PALETTE.navyMuted;
    ctx.font = `500 19px ${fontBody}`;
    ctx.fillText(tr.v2015, padX + 690, curY + 32);

    ctx.fillStyle = tr.isNeg
      ? CARD_PALETTE.crimson
      : tr.isBold
      ? CARD_PALETTE.emerald
      : CARD_PALETTE.navy;
    ctx.font = `700 21px ${fontBody}`;
    ctx.fillText(tr.v2026, padX + 895, curY + 32);

    curY += 55;
  }

  // Retirement Summary Card near bottom of Page 1
  const retY = Math.max(curY + 14, 1442);
  drawRoundedRect(
    ctx,
    padX,
    retY,
    innerW,
    132,
    12,
    CARD_PALETTE.paper,
    CARD_PALETTE.stripBorder,
    1.5
  );
  ctx.fillStyle = CARD_PALETTE.navy;
  ctx.font = `700 20px ${fontSerif}`;
  const retHeading = meta.retirementDateLabel
    ? bn
      ? `অবসরকালীন প্রাক্কলন (অবসরের তারিখ: ${meta.retirementDateLabel})`
      : `Retirement Summary (Retirement Date: ${meta.retirementDateLabel})`
    : bn
    ? `অবসরকালীন প্রাক্কলন (${timeline.retirementFiscalYearBn})`
    : `Retirement Summary (${timeline.retirementFiscalYearEn})`;
  ctx.fillText(retHeading, padX + 24, retY + 36);

  const retCols =
    meta.mode === 'mpo'
      ? [
          {
            lbl: bn ? 'অবসরের বছর' : 'Retirement FY',
            val: bn ? timeline.retirementFiscalYearBn : timeline.retirementFiscalYearEn,
            accent: false,
          },
          {
            lbl: bn ? 'শেষ মূল বেতন' : 'Final Basic Pay',
            val: fmtMoney(timeline.finalBasicAtRetirement, meta.locale),
            accent: true,
          },
          {
            lbl: bn ? 'চাকরিকালীন মোট প্রাপ্য' : 'Career Net Earnings',
            val: fmtMoney(timeline.cumulativeCareerEarningsToRetirement, meta.locale),
            accent: false,
          },
        ]
      : [
          {
            lbl: bn ? 'শেষ মূল বেতন' : 'Final Basic Pay',
            val: fmtMoney(timeline.finalBasicAtRetirement, meta.locale),
            accent: false,
          },
          {
            lbl: bn ? 'আনুমানিক মাসিক পেনশন' : 'Est. Monthly Pension',
            val: fmtMoney(timeline.estimatedMonthlyNetPensionAtRetirement, meta.locale),
            accent: true,
          },
          {
            lbl: bn ? 'এককালীন আনুতোষিক' : 'Est. Gratuity',
            val: fmtMoney(timeline.estimatedLumpSumGratuityAtRetirement, meta.locale),
            accent: false,
          },
        ];

  const rColW = (innerW - 48) / 3;
  for (let i = 0; i < 3; i++) {
    const cx = padX + 24 + i * rColW;
    ctx.fillStyle = CARD_PALETTE.navyMuted;
    ctx.font = `600 17px ${fontBody}`;
    ctx.fillText(retCols[i].lbl, cx, retY + 72);

    ctx.fillStyle = retCols[i].accent ? CARD_PALETTE.emerald : CARD_PALETTE.navy;
    ctx.font = `800 28px ${fontSerif}`;
    ctx.fillText(retCols[i].val, cx, retY + 110);
  }

  // Disclaimer above Footer on Page 1
  const discTxt = bn
    ? 'ডিসক্লেইমার: এটি কোনো অফিসিয়াল ডিক্লারেশন নয়, শুধু গেজেট অনুযায়ী সম্ভাব্য হিসাব।'
    : 'Disclaimer: This is not an official declaration; only an estimated calculation based on the Gazette.';
  ctx.fillStyle = CARD_PALETTE.navyMuted;
  ctx.font = `600 16px ${fontBody}`;
  ctx.fillText(discTxt, 620 - ctx.measureText(discTxt).width / 2, 1618);

  drawVibeDeskFooterOnCanvas(ctx, logo, padX, 1676, innerW, meta.locationLabel, fontBody);

  return canvas;
}

/**
 * Renders Page 2 of the Official A4 Portrait Salary Statement: Annual Increment Timeline (1240×1754 px)
 */
function renderOfficialA4TimelinePage2(params: {
  meta: SalaryExportMeta;
  timeline: RetirementTimelineProjection;
  logo: HTMLImageElement | null;
}): HTMLCanvasElement {
  const { meta, timeline, logo } = params;
  const bn = meta.locale === 'bn';
  const fontBody = bn ? FONT_BODY_BN : FONT_BODY_EN;
  const fontSerif = bn ? FONT_SERIF_BN : FONT_SERIF_EN;

  const canvas = document.createElement('canvas');
  canvas.width = 1240;
  canvas.height = 1754;
  const ctx = canvas.getContext('2d')!;

  drawSecurityPaperBackground(ctx, 1240, 1754, 24);

  const padX = 76;
  const innerW = 1240 - padX * 2;

  drawRoundedRect(ctx, 64, 62, 1112, 118, 14, CARD_PALETTE.navy);

  ctx.fillStyle = '#E5BE6B';
  ctx.font = `600 17px ${fontBody}`;
  ctx.fillText(
    bn
      ? 'প্রতি ১ জুলাই বার্ষিক ইনক্রিমেন্ট ভিত্তিক প্রক্ষেপণ'
      : 'ANNUAL 1 JULY INCREMENT PROJECTION',
    padX + 14,
    102
  );

  ctx.fillStyle = CARD_PALETTE.white;
  ctx.font = `700 32px ${fontSerif}`;
  ctx.fillText(
    bn
      ? `অবসর (${meta.retirementDateLabel || timeline.retirementFiscalYearBn}) পর্যন্ত বার্ষিক বেতন সূচি`
      : `Annual Salary Schedule to Retirement (${meta.retirementDateLabel || timeline.retirementFiscalYearEn})`,
    padX + 14,
    148
  );

  const tableTop = 208;
  drawRoundedRect(ctx, padX, tableTop, innerW, 50, 8, CARD_PALETTE.navy);
  ctx.fillStyle = CARD_PALETTE.white;
  ctx.font = `600 17px ${fontBody}`;
  ctx.fillText(bn ? 'অর্থবছর' : 'Fiscal Yr', padX + 18, tableTop + 32);
  ctx.fillText(bn ? 'বয়স' : 'Age', padX + 150, tableTop + 32);
  ctx.fillText(bn ? 'ধাপ' : 'Step', padX + 230, tableTop + 32);
  ctx.fillText(bn ? 'মূল বেতন' : 'Basic Pay', padX + 332, tableTop + 32);
  ctx.fillText(bn ? 'বাড়ি ভাড়া' : 'House Rent', padX + 492, tableTop + 32);
  ctx.fillText(bn ? 'চিকিৎসা ও ভাতা' : 'Medical & Other', padX + 648, tableTop + 32);
  ctx.fillText(
    meta.mode === 'mpo'
      ? bn
        ? 'নিট মাসিক'
        : 'Net Monthly'
      : bn
      ? 'মাসিক মোট'
      : 'Gross Monthly',
    padX + 800,
    tableTop + 32
  );
  ctx.fillText(bn ? 'বার্ষিক মোট' : 'Annual Total', padX + 948, tableTop + 32);

  const maxRows = Math.min(26, timeline.rows.length);
  for (let i = 0; i < maxRows; i++) {
    const r = timeline.rows[i];
    const rowY = tableTop + 56 + i * 50;
    const isLast = i === maxRows - 1;
    drawRoundedRect(
      ctx,
      padX,
      rowY,
      innerW,
      44,
      6,
      isLast
        ? CARD_PALETTE.tealSoft
        : i % 2 === 0
        ? CARD_PALETTE.white
        : CARD_PALETTE.paper,
      CARD_PALETTE.rowDivider,
      1
    );

    ctx.fillStyle = CARD_PALETTE.navy;
    ctx.font = `600 17px ${fontBody}`;
    ctx.fillText(bn ? r.fiscalYearLabelBn : r.fiscalYearLabelEn, padX + 18, rowY + 29);
    ctx.fillText(fmtNum(r.employeeAgeYears, meta.locale), padX + 154, rowY + 29);
    ctx.fillText(
      `${fmtNum(r.stepNumber, meta.locale)}/${fmtNum(r.maxStepsInGrade, meta.locale)}`,
      padX + 230,
      rowY + 29
    );

    ctx.fillStyle = CARD_PALETTE.navy;
    ctx.fillText(fmtMoney(r.basicPay, meta.locale), padX + 332, rowY + 29);
    ctx.fillText(fmtMoney(r.houseRentAllowance, meta.locale), padX + 492, rowY + 29);
    ctx.fillText(
      fmtMoney(r.medicalAllowance + r.otherAllowances, meta.locale),
      padX + 648,
      rowY + 29
    );

    ctx.fillStyle = CARD_PALETTE.navy;
    ctx.font = `700 17px ${fontBody}`;
    ctx.fillText(
      fmtMoney(meta.mode === 'mpo' ? r.netMonthlySalary : r.grossMonthlySalary, meta.locale),
      padX + 800,
      rowY + 29
    );

    ctx.fillStyle = CARD_PALETTE.emerald;
    ctx.fillText(fmtMoney(r.annualTotalEarnings, meta.locale), padX + 948, rowY + 29);
  }

  // Disclaimer above Footer on Page 2
  const discTxt = bn
    ? 'ডিসক্লেইমার: এটি কোনো অফিসিয়াল ডিক্লারেশন নয়, শুধু গেজেট অনুযায়ী সম্ভাব্য হিসাব।'
    : 'Disclaimer: This is not an official declaration; only an estimated calculation based on the Gazette.';
  ctx.fillStyle = CARD_PALETTE.navyMuted;
  ctx.font = `600 16px ${fontBody}`;
  ctx.fillText(discTxt, 620 - ctx.measureText(discTxt).width / 2, 1618);

  drawVibeDeskFooterOnCanvas(ctx, logo, padX, 1676, innerW, meta.locationLabel, fontBody);

  return canvas;
}

/**
 * Generates the Official 1080×1080 Square Social Media Salary Card PNG Blob & Filename
 */
export async function generateSalaryCardPngBlob(params: {
  meta: SalaryExportMeta;
  govtResult?: GovtSalary2026CalculationResult;
  mpoResult?: MpoSalary2026Result;
  timeline: RetirementTimelineProjection;
}): Promise<{ blob: Blob; filename: string }> {
  await ensureFontsLoaded();
  const [logo, customLogo] = await Promise.all([
    loadVibeDeskLogo(),
    params.meta.customLogoDataUrl
      ? loadImageFromSrc(params.meta.customLogoDataUrl)
      : loadDefaultAuthorityLogo(params.meta.mode),
  ]);
  const canvas = renderOfficialSalaryCardCanvas({ ...params, logo, customLogo });
  const bytes = await canvasToPngBytes(canvas);
  const blob = new Blob([new Uint8Array(bytes)], { type: 'image/png' });
  const prefix =
    params.meta.mode === 'mpo' ? 'VibeDesk-MPO-Salary-Card-2026' : 'VibeDesk-Govt-Salary-Card-2026';
  const filename = `${prefix}-Grade-${
    params.govtResult?.fixation.gradeId || params.mpoResult?.fixation.gradeId || '9'
  }.png`;
  return { blob, filename };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Generates and downloads the Official 1080×1080 Square Social Media Salary Card PNG
 */
export async function downloadSalaryCardPng(params: {
  meta: SalaryExportMeta;
  govtResult?: GovtSalary2026CalculationResult;
  mpoResult?: MpoSalary2026Result;
  timeline: RetirementTimelineProjection;
}): Promise<Blob> {
  const { blob, filename } = await generateSalaryCardPngBlob(params);
  triggerBlobDownload(blob, filename);
  return blob;
}

/**
 * Generates and downloads a 2-Page A4 Official Salary Statement & Retirement Timeline PDF
 */
export async function downloadSalaryStatementPdf(params: {
  meta: SalaryExportMeta;
  govtResult?: GovtSalary2026CalculationResult;
  mpoResult?: MpoSalary2026Result;
  timeline: RetirementTimelineProjection;
}): Promise<Blob> {
  await ensureFontsLoaded();
  const [logo, customLogo] = await Promise.all([
    loadVibeDeskLogo(),
    params.meta.customLogoDataUrl
      ? loadImageFromSrc(params.meta.customLogoDataUrl)
      : loadDefaultAuthorityLogo(params.meta.mode),
  ]);
  const page1Canvas = renderOfficialA4StatementPage1({ ...params, logo, customLogo });
  const page2Canvas = renderOfficialA4TimelinePage2({
    meta: params.meta,
    timeline: params.timeline,
    logo,
  });

  const [p1Bytes, p2Bytes] = await Promise.all([
    canvasToPngBytes(page1Canvas),
    canvasToPngBytes(page2Canvas),
  ]);

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(
    params.meta.mode === 'mpo'
      ? 'MPO Salary Statement 2026 - VibeDesk'
      : 'Government Salary Statement 2026 - VibeDesk'
  );
  pdfDoc.setAuthor('VibeDesk (vibedesk.si)');

  const img1 = await pdfDoc.embedPng(p1Bytes);
  const page1 = pdfDoc.addPage([595.28, 841.89]);
  page1.drawImage(img1, { x: 0, y: 0, width: 595.28, height: 841.89 });

  const img2 = await pdfDoc.embedPng(p2Bytes);
  const page2 = pdfDoc.addPage([595.28, 841.89]);
  page2.drawImage(img2, { x: 0, y: 0, width: 595.28, height: 841.89 });

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const prefix =
    params.meta.mode === 'mpo'
      ? 'VibeDesk-MPO-Salary-Statement-2026'
      : 'VibeDesk-Govt-Salary-Statement-2026';
  a.href = url;
  a.download = `${prefix}-Grade-${
    params.govtResult?.fixation.gradeId || params.mpoResult?.fixation.gradeId || '9'
  }.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return blob;
}

export const downloadSalarySheetPdf = downloadSalaryStatementPdf;
