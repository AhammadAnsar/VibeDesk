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
  // Modern Salary Card Palette (exact match to reference)
  outerMint: '#EDF4F2',
  white: '#FFFFFF',
  cardBorder: '#DAE6E3',
  ink: '#142B2D',
  inkBody: '#1D3436',
  inkMuted: '#4A6163',
  inkSubtle: '#5C7274',
  divider: '#D5E1DF',
  bannerLeft: '#E9F3F0',
  bannerStripe: '#BFE1D3',
  tealDark: '#0B524E',
  tealDarker: '#094A46',
  tealLightText: '#D2EAE5',
  tealMutedText: '#B8DDD6',
  tableBorder: '#C6D8D4',
  tableHeaderBg: '#E4EFEC',
  tableRowDivider: '#D8E4E1',
  tableIncBg: '#E9F3EF',
  tableIncText: '#0B5E4F',
  crimson: '#C53929',
  chevron1: '#E4F0EC',
  chevron2: '#D5E9E1',
  chevron3: '#C1E2D3',
  footerRule: '#D7E3E0',
  // Statement A4 compatibility aliases (harmonized teal-first palette)
  ivory: '#FFFFFF',
  paper: '#F4F9F7',
  navy: '#0B524E',
  navyMuted: '#4A6163',
  emerald: '#0B5E4F',
  tealSoft: '#E4F0EC',
  tealBorder: '#C6D8D4',
  tealDivider: '#CFE0DC',
  goldWarm: '#BFE1D3',
  goldLight: '#E9F3EF',
  outerBorder: '#DAE6E3',
  rowDivider: '#D8E4E1',
  colDivider: '#D5E1DF',
  stripBorder: '#D2E2DE',
};

const FONT_BODY_BN = '"Noto Sans Bengali", "Anek Bangla", "Source Sans 3", sans-serif';
const FONT_BODY_EN = '"Source Sans 3", "Noto Sans Bengali", sans-serif';
const FONT_SERIF_BN = '"Noto Sans Bengali", "Anek Bangla", "Source Sans 3", sans-serif';
const FONT_SERIF_EN = '"Source Sans 3", "Noto Sans Bengali", sans-serif';

function fmtMoney(amount: number, locale: PayCalcLocale): string {
  const formatted = Math.round(amount).toLocaleString('en-IN');
  return locale === 'bn' ? `৳${toBanglaDigits(formatted)}` : `৳${formatted}`;
}

function fmtNum(n: number | string, locale: PayCalcLocale): string {
  return locale === 'bn' ? toBanglaDigits(n) : String(n);
}

function formatCompactGrade(gradeId: string, gradeNumber: number, locale: PayCalcLocale): string {
  const bn = locale === 'bn';
  if (gradeNumber >= 1) {
    return fmtNum(gradeNumber, locale);
  }
  if (gradeId === 'cabinet_sec') {
    return bn ? 'বি-১' : 'S-1';
  }
  return bn ? 'বি-২' : 'S-2';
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
  outerMargin = 16
) {
  // Clean soft mint backdrop
  ctx.fillStyle = CARD_PALETTE.outerMint;
  ctx.fillRect(0, 0, width, height);

  const cardX = outerMargin;
  const cardY = outerMargin;
  const cardW = width - outerMargin * 2;
  const cardH = height - outerMargin * 2;

  ctx.save();
  ctx.shadowColor = 'rgba(11, 82, 78, 0.08)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 6;
  drawRoundedRect(
    ctx,
    cardX,
    cardY,
    cardW,
    cardH,
    18,
    CARD_PALETTE.white,
    CARD_PALETTE.cardBorder,
    1.5
  );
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

function drawVibeDeskMarkVector(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const s = size / 32;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Blue V mark
  ctx.fillStyle = '#0B5ED7';
  ctx.beginPath();
  ctx.moveTo(5, 7);
  ctx.lineTo(14.5, 26.5);
  ctx.quadraticCurveTo(15.2, 27.6, 15.9, 26.5);
  ctx.lineTo(23.5, 11);
  ctx.lineTo(18.5, 11);
  ctx.lineTo(15.2, 18);
  ctx.lineTo(10.3, 7);
  ctx.closePath();
  ctx.fill();
  // Emerald sparkle
  ctx.fillStyle = '#17B890';
  ctx.beginPath();
  ctx.moveTo(25.5, 3.5);
  ctx.lineTo(26.5, 6.2);
  ctx.lineTo(29.2, 7.2);
  ctx.lineTo(26.5, 8.2);
  ctx.lineTo(25.5, 10.9);
  ctx.lineTo(24.5, 8.2);
  ctx.lineTo(21.8, 7.2);
  ctx.lineTo(24.5, 6.2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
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
  ctx.moveTo(x, y - 24);
  ctx.lineTo(x + width, y - 24);
  ctx.stroke();

  if (logo) {
    drawContainedLogo(ctx, logo, x + 13, y + 6, 26, 26);
  } else {
    drawVibeDeskMarkVector(ctx, x, y - 7, 26);
  }

  const tx = x + 36;
  ctx.fillStyle = CARD_PALETTE.ink;
  ctx.font = `700 19px ${FONT_BODY_EN}`;
  ctx.fillText('VibeDesk', tx, y + 13);

  const bw = ctx.measureText('VibeDesk').width;
  ctx.fillStyle = CARD_PALETTE.inkMuted;
  ctx.font = `400 18px ${FONT_BODY_EN}`;
  ctx.fillText('  vibedesk.si', tx + bw, y + 13);

  ctx.fillStyle = CARD_PALETTE.inkMuted;
  ctx.font = `500 17px ${fontBody}`;
  const rw = ctx.measureText(rightTag).width;
  ctx.fillText(rightTag, x + width - rw, y + 13);
}

/**
 * Renders the 1200×1000 (6:5) Modern Salary Card PNG matching the approved reference design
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

  const W = 1200;
  const H = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Outer mint canvas + crisp white rounded card
  drawSecurityPaperBackground(ctx, W, H, 12);

  const padX = 56;
  const innerW = W - padX * 2;
  const fixation = govtResult ? govtResult.fixation : mpoResult!.fixation;
  const gradeRow = getGradeScaleRow(fixation.gradeId);
  const shortGrade = formatShortGradeName(gradeRow, meta.locale);

  // =========================================================================
  // 1. HEADER: Left Logo + Title/Subtitle | Right Grade | Step
  // =========================================================================
  const headerTop = 44;
  if (customLogo) {
    drawContainedLogo(ctx, customLogo, padX + 34, headerTop + 36, 68, 68);
  }

  const titleX = customLogo ? padX + 86 : padX;
  const cardTitle =
    meta.mode === 'mpo'
      ? bn
        ? 'এমপিও স্যালারি কার্ড'
        : 'MPO Salary Card'
      : bn
      ? 'সরকারি স্যালারি কার্ড'
      : 'Government Salary Card';
  const cardSubtitle =
    meta.mode === 'mpo'
      ? bn
        ? 'এমপিও শিক্ষক ও কর্মচারী · জাতীয় বেতনস্কেল ২০২৬'
        : 'MPO Teacher & Staff · National Pay Scale 2026'
      : bn
      ? 'সরকারি কর্মচারী · জাতীয় বেতনস্কেল ২০২৬'
      : 'Government Employee · National Pay Scale 2026';

  ctx.fillStyle = CARD_PALETTE.ink;
  ctx.font = `700 37px ${fontBody}`;
  ctx.fillText(truncateText(ctx, cardTitle, 640), titleX, headerTop + 32);

  ctx.fillStyle = CARD_PALETTE.inkMuted;
  ctx.font = `500 18.5px ${fontBody}`;
  ctx.fillText(truncateText(ctx, cardSubtitle, 660), titleX, headerTop + 68);

  // Right Grade | Step Stat Columns
  const divX = W - padX - 110;
  ctx.strokeStyle = CARD_PALETTE.divider;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(divX, headerTop + 6);
  ctx.lineTo(divX, headerTop + 70);
  ctx.stroke();

  const gradeCenterX = divX - 58;
  const stepCenterX = divX + 56;
  const gradeVal = formatCompactGrade(fixation.gradeId, fixation.gradeNumber, meta.locale);
  const stepVal = fmtNum(fixation.determinedStep2026On1July2026, meta.locale);

  ctx.textAlign = 'center';
  ctx.fillStyle = CARD_PALETTE.inkSubtle;
  ctx.font = `500 16px ${fontBody}`;
  ctx.fillText(bn ? 'গ্রেড' : 'Grade', gradeCenterX, headerTop + 24);
  ctx.fillText(bn ? 'ধাপ' : 'Step', stepCenterX, headerTop + 24);

  ctx.fillStyle = CARD_PALETTE.ink;
  ctx.font = `700 32px ${fontBody}`;
  ctx.fillText(gradeVal, gradeCenterX, headerTop + 64);
  ctx.fillText(stepVal, stepCenterX, headerTop + 64);
  ctx.textAlign = 'left';

  // =========================================================================
  // 2. SPLIT ANGLED HERO BANNER (Soft Mint Left | Slanted Mint Stripe | Deep Teal Right)
  // =========================================================================
  const heroY = 148;
  const heroH = 190;

  ctx.save();
  drawRoundedRect(ctx, padX, heroY, innerW, heroH, 16);
  ctx.clip();

  // Left soft mint base
  ctx.fillStyle = CARD_PALETTE.bannerLeft;
  ctx.fillRect(padX, heroY, innerW, heroH);

  // Slanted light mint divider stripe
  const stripeTopX = padX + 606;
  const stripeBotX = padX + 544;
  const stripeWidth = 18;
  ctx.fillStyle = CARD_PALETTE.bannerStripe;
  ctx.beginPath();
  ctx.moveTo(stripeTopX, heroY);
  ctx.lineTo(stripeTopX + stripeWidth, heroY);
  ctx.lineTo(stripeBotX + stripeWidth, heroY + heroH);
  ctx.lineTo(stripeBotX, heroY + heroH);
  ctx.closePath();
  ctx.fill();

  // Right deep teal panel
  const tealGrad = ctx.createLinearGradient(
    stripeTopX + stripeWidth,
    heroY,
    padX + innerW,
    heroY + heroH
  );
  tealGrad.addColorStop(0, '#0C5652');
  tealGrad.addColorStop(1, CARD_PALETTE.tealDarker);
  ctx.fillStyle = tealGrad;
  ctx.beginPath();
  ctx.moveTo(stripeTopX + stripeWidth - 1, heroY);
  ctx.lineTo(padX + innerW, heroY);
  ctx.lineTo(padX + innerW, heroY + heroH);
  ctx.lineTo(stripeBotX + stripeWidth - 1, heroY + heroH);
  ctx.closePath();
  ctx.fill();

  // Left pane text: Name, Designation, Workplace (or Grade / Scale fallback)
  const empName = meta.employeeName?.trim() || '';
  const empDesig = meta.designation?.trim() || '';
  const empWork = meta.workplace?.trim() || '';
  const hasIdentity = Boolean(empName || empDesig || empWork);

  const leftLines: Array<{ text: string; font: string; color: string; lineH: number }> = hasIdentity
    ? [
        ...(empName
          ? [{ text: empName, font: `700 35px ${fontBody}`, color: CARD_PALETTE.ink, lineH: 46 }]
          : []),
        ...(empDesig
          ? [
              {
                text: empDesig,
                font: `600 22px ${fontBody}`,
                color: CARD_PALETTE.inkBody,
                lineH: 34,
              },
            ]
          : []),
        ...(empWork
          ? [
              {
                text: empWork,
                font: `500 19.5px ${fontBody}`,
                color: CARD_PALETTE.inkMuted,
                lineH: 30,
              },
            ]
          : []),
      ]
    : [
        { text: shortGrade, font: `700 30px ${fontBody}`, color: CARD_PALETTE.ink, lineH: 42 },
        {
          text:
            meta.mode === 'mpo'
              ? bn
                ? 'এমপিও শিক্ষক ও কর্মচারী'
                : 'MPO Teacher & Staff'
              : bn
              ? 'সরকারি কর্মকর্তা ও কর্মচারী'
              : 'Government Officer & Staff',
          font: `600 20px ${fontBody}`,
          color: CARD_PALETTE.inkBody,
          lineH: 32,
        },
        {
          text: meta.locationLabel,
          font: `500 18px ${fontBody}`,
          color: CARD_PALETTE.inkMuted,
          lineH: 28,
        },
      ];

  const totalTextH = leftLines.reduce((sum, l) => sum + l.lineH, 0);
  let ly = heroY + (heroH - totalTextH) / 2 + 28;
  for (const line of leftLines) {
    ctx.fillStyle = line.color;
    ctx.font = line.font;
    ctx.fillText(truncateText(ctx, line.text, 505), padX + 34, ly);
    ly += line.lineH;
  }

  // Right pane text: Primary Monthly Salary
  const primaryAmount =
    meta.mode === 'mpo'
      ? mpoResult!.netBankReceivableMonthly2026
      : govtResult!.full2026GazetteSnapshot.grossMonthlySalary;

  const rightTextX = padX + 662;
  const heroPayLabel =
    meta.mode === 'mpo'
      ? bn
        ? 'মাসিক নিট ব্যাংক প্রাপ্য'
        : 'Monthly Net Bank Pay'
      : bn
      ? 'মাসিক মোট বেতন ও ভাতা'
      : 'Monthly Gross Salary';
  const heroPayCaption =
    meta.mode === 'mpo'
      ? bn
        ? '১০% কর্তন বাদে · সম্ভাব্য হিসাব'
        : 'After 10% Deduction · Estimated'
      : bn
      ? '২০২৬ পূর্ণাঙ্গ স্কেল · সম্ভাব্য হিসাব'
      : 'Full 2026 Scale · Estimated';

  ctx.fillStyle = CARD_PALETTE.tealLightText;
  ctx.font = `500 19.5px ${fontBody}`;
  ctx.fillText(heroPayLabel, rightTextX, heroY + 46);

  const amountStr = fmtMoney(primaryAmount, meta.locale);
  let amountFontSize = 64;
  ctx.font = `700 ${amountFontSize}px ${fontBody}`;
  while (amountFontSize > 44 && ctx.measureText(amountStr).width > 395) {
    amountFontSize -= 2;
    ctx.font = `700 ${amountFontSize}px ${fontBody}`;
  }
  ctx.fillStyle = CARD_PALETTE.white;
  ctx.fillText(amountStr, rightTextX, heroY + 122);

  ctx.fillStyle = CARD_PALETTE.tealMutedText;
  ctx.font = `500 18px ${fontBody}`;
  ctx.fillText(truncateText(ctx, heroPayCaption, 400), rightTextX, heroY + 162);

  ctx.restore();

  // =========================================================================
  // 3. TWIN EQUAL-HEIGHT BORDERED TABLES (মূল বেতন | ভাতা ও কর্তন)
  // =========================================================================
  const tableY = 374;
  const tableH = 250;
  const tableGap = 26;
  const tableW = (innerW - tableGap) / 2; // 531px each
  const tableHeaderH = 50;
  const tableBodyH = tableH - tableHeaderH; // 200px
  const colSplit = Math.round(tableW * 0.625); // 332px label | 199px amount

  const drawStructuredTable = (
    tx: number,
    title: string,
    rows: Array<{ label: string; value: string; isPositive?: boolean; isNeg?: boolean }>
  ) => {
    ctx.save();
    drawRoundedRect(ctx, tx, tableY, tableW, tableH, 12);
    ctx.clip();

    // Base white surface
    ctx.fillStyle = CARD_PALETTE.white;
    ctx.fillRect(tx, tableY, tableW, tableH);

    // Header bar
    ctx.fillStyle = CARD_PALETTE.tableHeaderBg;
    ctx.fillRect(tx, tableY, tableW, tableHeaderH);

    ctx.fillStyle = CARD_PALETTE.ink;
    ctx.font = `700 20px ${fontBody}`;
    ctx.fillText(title, tx + 22, tableY + 33);

    ctx.fillStyle = CARD_PALETTE.inkMuted;
    ctx.font = `500 17px ${fontBody}`;
    ctx.textAlign = 'right';
    ctx.fillText(bn ? 'পরিমাণ' : 'Amount', tx + tableW - 22, tableY + 32);
    ctx.textAlign = 'left';

    // Header bottom divider
    ctx.strokeStyle = CARD_PALETTE.tableBorder;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(tx, tableY + tableHeaderH);
    ctx.lineTo(tx + tableW, tableY + tableHeaderH);
    ctx.stroke();

    const rowH = tableBodyH / rows.length;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const ry = tableY + tableHeaderH + i * rowH;

      if (r.isPositive) {
        ctx.fillStyle = CARD_PALETTE.tableIncBg;
        ctx.fillRect(tx, ry, tableW, rowH);
      }

      const textBaselineY = ry + rowH / 2 + 7;

      ctx.fillStyle = r.isPositive ? CARD_PALETTE.tableIncText : CARD_PALETTE.inkBody;
      ctx.font = `${r.isPositive ? '600' : '500'} 19px ${fontBody}`;
      ctx.fillText(truncateText(ctx, r.label, colSplit - 34), tx + 22, textBaselineY);

      ctx.fillStyle = r.isNeg
        ? CARD_PALETTE.crimson
        : r.isPositive
        ? CARD_PALETTE.tableIncText
        : CARD_PALETTE.ink;
      ctx.font = `${r.isPositive ? '700' : '500'} 20px ${fontBody}`;
      ctx.textAlign = 'right';
      ctx.fillText(r.value, tx + tableW - 22, textBaselineY);
      ctx.textAlign = 'left';

      if (i < rows.length - 1) {
        ctx.strokeStyle = CARD_PALETTE.tableRowDivider;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(tx, ry + rowH);
        ctx.lineTo(tx + tableW, ry + rowH);
        ctx.stroke();
      }
    }

    // Vertical column divider running top to bottom
    ctx.strokeStyle = CARD_PALETTE.tableRowDivider;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(tx + colSplit, tableY);
    ctx.lineTo(tx + colSplit, tableY + tableH);
    ctx.stroke();

    ctx.restore();

    // Crisp outer border
    drawRoundedRect(ctx, tx, tableY, tableW, tableH, 12, undefined, CARD_PALETTE.tableBorder, 1.35);
  };

  const leftRows = [
    {
      label: bn
        ? `২০১৫ (ধাপ ${toBanglaDigits(fixation.step2015OneBased)})`
        : `2015 (Step ${fixation.step2015OneBased})`,
      value: fmtMoney(fixation.basic2015On30June2026, meta.locale),
    },
    {
      label: bn
        ? `২০২৬ (ধাপ ${toBanglaDigits(fixation.determinedStep2026On1July2026)})`
        : `2026 (Step ${fixation.determinedStep2026On1July2026})`,
      value: fmtMoney(fixation.determinedBasic2026On1July2026, meta.locale),
    },
    {
      label: bn ? 'বেতন বৃদ্ধি' : 'Pay Increase',
      value: `+${fmtMoney(fixation.totalFullScaleBasicIncrease, meta.locale)}`,
      isPositive: true,
    },
  ];

  const rightRows =
    meta.mode === 'mpo'
      ? [
          {
            label: bn ? 'বাড়ি ভাড়া ভাতা' : 'House Rent',
            value: fmtMoney(mpoResult!.houseRentAllowance, meta.locale),
          },
          {
            label: bn ? 'চিকিৎসা ভাতা' : 'Medical Allowance',
            value: fmtMoney(mpoResult!.medicalAllowance, meta.locale),
          },
          {
            label: bn ? 'অবসর ও কল্যাণ (১০%)' : 'Retirement & Welfare (10%)',
            value: `\u2212${fmtMoney(mpoResult!.totalMandatoryDeduction10Percent, meta.locale)}`,
            isNeg: true,
          },
          {
            label: bn ? 'উৎসব ভাতা (প্রতিটি)' : 'Festival Bonus (Each)',
            value: fmtMoney(mpoResult!.festivalBonusEach, meta.locale),
          },
        ]
      : [
          {
            label: bn
              ? `বাড়ি ভাড়া (${toBanglaDigits(govtResult!.houseRentRate2026Percent)}%)`
              : `House Rent (${govtResult!.houseRentRate2026Percent}%)`,
            value: fmtMoney(govtResult!.full2026GazetteSnapshot.houseRentAllowance, meta.locale),
          },
          {
            label: bn ? 'চিকিৎসা ভাতা' : 'Medical Allowance',
            value: fmtMoney(govtResult!.full2026GazetteSnapshot.medicalAllowance, meta.locale),
          },
          {
            label: bn ? 'মোবাইল ও শিক্ষা ভাতা' : 'Mobile & Education',
            value: fmtMoney(
              govtResult!.full2026GazetteSnapshot.mobileAllowance +
                govtResult!.full2026GazetteSnapshot.educationAllowance,
              meta.locale
            ),
          },
          {
            label: bn ? 'উৎসব ভাতা (প্রতিটি)' : 'Festival Bonus (Each)',
            value: fmtMoney(govtResult!.full2026GazetteSnapshot.festivalBonusEach, meta.locale),
          },
        ];

  drawStructuredTable(padX, bn ? 'মূল বেতন' : 'Basic Pay', leftRows);
  drawStructuredTable(padX + tableW + tableGap, bn ? 'ভাতা ও কর্তন' : 'Allowances & Deductions', rightRows);

  // =========================================================================
  // 4. PHASED BASIC PAY CHEVRON PROGRESSION (ধাপভিত্তিক বেতন)
  // =========================================================================
  const phaseHeadingY = 678;
  ctx.fillStyle = CARD_PALETTE.ink;
  ctx.font = `700 24px ${fontBody}`;
  ctx.fillText(bn ? 'ধাপভিত্তিক বেতন' : 'Phased Basic Pay', padX, phaseHeadingY);

  const chevY = 700;
  const chevH = 100;
  const chevMidY = chevY + chevH / 2;
  const tipDepth = 26;
  const gap = 10;
  const r = 10;

  const seg1End = padX + Math.round(innerW * 0.318); // ~402
  const seg2Start = seg1End + gap;
  const seg2End = padX + Math.round(innerW * 0.65); // ~763
  const seg3Start = seg2End + gap;
  const seg3Right = padX + innerW;

  // Segment 1 (rounded left, chevron tip right)
  ctx.fillStyle = CARD_PALETTE.chevron1;
  ctx.beginPath();
  ctx.moveTo(padX + r, chevY);
  ctx.lineTo(seg1End, chevY);
  ctx.lineTo(seg1End + tipDepth, chevMidY);
  ctx.lineTo(seg1End, chevY + chevH);
  ctx.lineTo(padX + r, chevY + chevH);
  ctx.quadraticCurveTo(padX, chevY + chevH, padX, chevY + chevH - r);
  ctx.lineTo(padX, chevY + r);
  ctx.quadraticCurveTo(padX, chevY, padX + r, chevY);
  ctx.closePath();
  ctx.fill();

  // Segment 2 (notched left, chevron tip right)
  ctx.fillStyle = CARD_PALETTE.chevron2;
  ctx.beginPath();
  ctx.moveTo(seg2Start, chevY);
  ctx.lineTo(seg2End, chevY);
  ctx.lineTo(seg2End + tipDepth, chevMidY);
  ctx.lineTo(seg2End, chevY + chevH);
  ctx.lineTo(seg2Start, chevY + chevH);
  ctx.lineTo(seg2Start + tipDepth, chevMidY);
  ctx.closePath();
  ctx.fill();

  // Segment 3 (notched left, rounded right)
  ctx.fillStyle = CARD_PALETTE.chevron3;
  ctx.beginPath();
  ctx.moveTo(seg3Start, chevY);
  ctx.lineTo(seg3Right - r, chevY);
  ctx.quadraticCurveTo(seg3Right, chevY, seg3Right, chevY + r);
  ctx.lineTo(seg3Right, chevY + chevH - r);
  ctx.quadraticCurveTo(seg3Right, chevY + chevH, seg3Right - r, chevY + chevH);
  ctx.lineTo(seg3Start, chevY + chevH);
  ctx.lineTo(seg3Start + tipDepth, chevMidY);
  ctx.closePath();
  ctx.fill();

  const phases = [
    {
      x: padX + 28,
      title: bn
        ? `জুলাই ২০২৬ · ${toBanglaDigits(fixation.phase1RatioPercent)}%`
        : `Jul 2026 · ${fixation.phase1RatioPercent}%`,
      amount: fmtMoney(fixation.phase1PayableBasicJulDec2026, meta.locale),
    },
    {
      x: seg2Start + tipDepth + 24,
      title: bn
        ? `জানুয়ারি ২০২৭ · ${toBanglaDigits(fixation.phase2RatioPercent)}%`
        : `Jan 2027 · ${fixation.phase2RatioPercent}%`,
      amount: fmtMoney(fixation.phase2PayableBasicJanJun2027, meta.locale),
    },
    {
      x: seg3Start + tipDepth + 24,
      title: bn ? 'জুলাই ২০২৭ · ১০০%' : 'Jul 2027 · 100%',
      amount: fmtMoney(fixation.phase3PayableBasicJul2027Onwards, meta.locale),
    },
  ];

  for (const p of phases) {
    ctx.fillStyle = '#2A4244';
    ctx.font = `500 17.5px ${fontBody}`;
    ctx.fillText(p.title, p.x, chevY + 38);

    ctx.fillStyle = CARD_PALETTE.tealDark;
    ctx.font = `700 30px ${fontBody}`;
    ctx.fillText(p.amount, p.x, chevY + 78);
  }

  // =========================================================================
  // 5. RETIREMENT & FINAL BASIC LINE + QUIET DISCLAIMER
  // =========================================================================
  const retDateTxt =
    meta.retirementDateLabel ||
    (bn ? timeline.retirementFiscalYearBn : timeline.retirementFiscalYearEn);

  const metaY = 852;
  ctx.fillStyle = '#2A4244';
  ctx.font = `500 18.5px ${fontBody}`;
  const leftMeta = bn ? `অবসর · ${retDateTxt}` : `Retirement · ${retDateTxt}`;
  ctx.fillText(leftMeta, padX, metaY);

  const rightMeta =
    meta.mode === 'govt'
      ? bn
        ? `শেষ মূল বেতন · ${fmtMoney(
            timeline.finalBasicAtRetirement,
            'bn'
          )}   ·   পেনশন · ${fmtMoney(timeline.estimatedMonthlyNetPensionAtRetirement, 'bn')}`
        : `Final Basic · ${fmtMoney(
            timeline.finalBasicAtRetirement,
            'en'
          )}   ·   Pension · ${fmtMoney(timeline.estimatedMonthlyNetPensionAtRetirement, 'en')}`
      : bn
      ? `শেষ মূল বেতন · ${fmtMoney(timeline.finalBasicAtRetirement, 'bn')}`
      : `Final Basic · ${fmtMoney(timeline.finalBasicAtRetirement, 'en')}`;

  ctx.textAlign = 'right';
  ctx.fillText(truncateText(ctx, rightMeta, 640), padX + innerW, metaY);
  ctx.textAlign = 'left';

  const disclaimerText = bn
    ? 'গেজেট অনুযায়ী সম্ভাব্য হিসাব। এটি কোনো আনুষ্ঠানিক ঘোষণা নয়।'
    : 'Estimated calculation based on the Gazette. This is not an official announcement.';

  ctx.fillStyle = CARD_PALETTE.inkSubtle;
  ctx.font = `400 16px ${fontBody}`;
  ctx.fillText(truncateText(ctx, disclaimerText, innerW), padX, 892);

  // =========================================================================
  // 6. FOOTER HAIRLINE & VIBEDESK BRANDING
  // =========================================================================
  drawVibeDeskFooterOnCanvas(ctx, logo, padX, 944, innerW, meta.locationLabel, fontBody);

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
