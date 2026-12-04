import JSZip from 'jszip';
import type { FormDefinition } from '../data/formRegistry';
import {
  A4_LOGICAL_HEIGHT,
  A4_LOGICAL_WIDTH,
} from '../components/forms/UpobrittiVectorDocument';
import type { PdfExportProgressCallback } from './formVectorPdfExporter';
import type { UniversalExportResult, UniversalFormValues } from './universalFormExporter';

const BN_SERIF = '"Noto Serif Bengali", Georgia, serif';
const EN_SERIF = 'Georgia, "Times New Roman", serif';
const MONO_FONT = '"JetBrains Mono", monospace';

function fieldVal(values: UniversalFormValues, mode: 'filled' | 'blank', key: string): string {
  return mode === 'filled' ? (values.fields[key] || '').trim() : '';
}

function fillOrDots(val: string, dotCount = 24): string {
  return val || '.'.repeat(dotCount);
}

function loadImage(src?: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function makePageCanvas(scale: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(A4_LOGICAL_WIDTH * scale);
  canvas.height = Math.round(A4_LOGICAL_HEIGHT * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, A4_LOGICAL_WIDTH, A4_LOGICAL_HEIGHT);
  return { canvas, ctx };
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  font: string
): string[] {
  ctx.font = font;
  const paragraphs = (text || '').split(/\r?\n/);
  const lines: string[] = [];
  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = '';
    for (const w of words) {
      const candidate = current ? `${current} ${w}` : w;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = w;
      }
    }
    if (current) lines.push(current);
  }
  return lines.length > 0 ? lines : [''];
}

function drawDottedLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y: number,
  x2: number,
  color = '#0F172A'
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.9;
  ctx.setLineDash([1.5, 2.5]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.restore();
}

function drawFooter(ctx: CanvasRenderingContext2D, leftText: string, L = 40, R = A4_LOGICAL_WIDTH - 40) {
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(L, A4_LOGICAL_HEIGHT - 36);
  ctx.lineTo(R, A4_LOGICAL_HEIGHT - 36);
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.font = `500 10.5px ${BN_SERIF}`;
  ctx.fillText(leftText, L, A4_LOGICAL_HEIGHT - 28);

  ctx.textAlign = 'right';
  ctx.font = '500 10.5px "DM Sans", sans-serif';
  ctx.fillText('Form Prepared by VibeDesk.si', R, A4_LOGICAL_HEIGHT - 28);
}

// ============================================================================
// 1. Canvas Renderer: Nikahnama 1601 (2 Pages)
// ============================================================================
function renderNikahnama1601(
  values: UniversalFormValues,
  mode: 'filled' | 'blank',
  scale: number
): HTMLCanvasElement[] {
  const L = 40;
  const R = A4_LOGICAL_WIDTH - 40;
  const CW = R - L;
  const v = (k: string) => fieldVal(values, mode, k);

  // Page 1
  const p1 = makePageCanvas(scale);
  const ctx1 = p1.ctx;
  ctx1.fillStyle = '#0F172A';
  ctx1.textBaseline = 'top';

  ctx1.textAlign = 'left';
  ctx1.font = `600 12px ${BN_SERIF}`;
  ctx1.fillText('বাংলাদেশ ফরম নং-১৬০১ (ফরম ‘ঘ’)', L, 26);

  ctx1.textAlign = 'right';
  ctx1.fillText('সত্যায়িত প্রতিলিপি', R, 26);
  ctx1.font = `500 11px ${BN_SERIF}`;
  ctx1.fillText(v('copyFor') || 'কনের জন্য/বরের জন্য', R, 42);

  ctx1.textAlign = 'center';
  ctx1.font = `700 22px ${BN_SERIF}`;
  ctx1.fillText('নিকাহ্‌নামা', A4_LOGICAL_WIDTH / 2, 46);
  ctx1.font = `500 12px ${BN_SERIF}`;
  ctx1.fillText('[বিধি ২৭ (১) (ক) দ্রষ্টব্য]', A4_LOGICAL_WIDTH / 2, 74);
  ctx1.font = `500 11.5px ${BN_SERIF}`;
  ctx1.fillText(
    'মুসলিম বিবাহ ও তালাক (নিবন্ধন) বিধিমালা, ২০০৯ এর বিধি ২৮ (১) (ক) অনুযায়ী বিবাহ ফরম',
    A4_LOGICAL_WIDTH / 2,
    91
  );

  ctx1.strokeStyle = '#0F172A';
  ctx1.lineWidth = 1.2;
  ctx1.beginPath();
  ctx1.moveTo(L, 111);
  ctx1.lineTo(R, 111);
  ctx1.stroke();

  const p1Clauses: Array<[string, string, string]> = [
    ['১।', 'ওয়ার্ড, শহর/ইউনিয়ন, তহসিল, থানা ও জেলার নাম যেখানে বিবাহ কার্য নিষ্পন্ন হইয়াছে :', v('clause1_place')],
    ['২।', 'নিজ নিজ বাসস্থানসহ বর ও তাহার পিতা এবং মাতার নাম :', v('clause2_groomDetails')],
    ['৩।', 'বরের বয়স :', v('clause3_groomAge')],
    ['৪।', 'নিজ নিজ বাসস্থানসহ কন্যা ও তাহার পিতা এবং মাতার নাম :', v('clause4_brideDetails')],
    ['৫।', 'কন্যা কুমারী, বিধবা অথবা তালাকপ্রাপ্ত নারী কি না? :', v('clause5_brideStatus')],
    ['৬।', 'কন্যার বয়স :', v('clause6_brideAge')],
    ['৭।', 'কন্যা কর্তৃক উকিল নিযুক্ত হইলে ঐ উকিলের নাম এবং তাহার পিতা ও মাতার নামসহ বাসস্থানের ঠিকানা :', v('clause7_brideVakil')],
    [
      '৮।',
      'পিতার নাম, বাসস্থান ও কন্যার সহিত সম্পর্কের বর্ণনাসহ কন্যার উকিল নিয়োগে সাক্ষীদের নাম :',
      [
        v('clause8_brideVakilWitness1') ? `(১) ${v('clause8_brideVakilWitness1')}` : '',
        v('clause8_brideVakilWitness2') ? `(২) ${v('clause8_brideVakilWitness2')}` : '',
      ]
        .filter(Boolean)
        .join(' ; '),
    ],
    ['৯।', 'বর কর্তৃক উকিল নিযুক্ত হইলে ঐ উকিলের নাম এবং তাহার পিতা ও মাতার নামসহ বাসস্থানের ঠিকানা :', v('clause9_groomVakil')],
    [
      '১০।',
      'পিতা ও মাতার নাম ও বাসস্থানসহ বরের উকিল নিয়োগের সাক্ষীদের নাম :',
      [
        v('clause10_groomVakilWitness1') ? `(১) ${v('clause10_groomVakilWitness1')}` : '',
        v('clause10_groomVakilWitness2') ? `(২) ${v('clause10_groomVakilWitness2')}` : '',
      ]
        .filter(Boolean)
        .join(' ; '),
    ],
    [
      '১১।',
      'বিবাহের সাক্ষীদের নাম, তাহাদের পিতা ও মাতার নাম এবং বাসস্থানের ঠিকানা :',
      [
        v('clause11_marriageWitness1') ? `(১) ${v('clause11_marriageWitness1')}` : '',
        v('clause11_marriageWitness2') ? `(২) ${v('clause11_marriageWitness2')}` : '',
      ]
        .filter(Boolean)
        .join(' ; '),
    ],
    ['১২।', 'যে তারিখে বিবাহের কথাবার্তা ঠিক হইয়াছিল সেই তারিখ :', v('clause12_settlementDate')],
    ['১৩।', 'দেন মোহরের পরিমাণ :', v('clause13_denmohor')],
    ['১৪।', 'দেন মোহরের কি পরিমাণ মুয়াজ্জল এবং কি পরিমাণ মু’অজ্জল :', v('clause14_promptDeferred')],
    ['১৫।', 'বিবাহের সময় দেন মোহরের কোন অংশ পরিশোধ করা হইয়াছে কি না? উহার পরিমাণ কত? :', v('clause15_paidAtMarriage')],
  ];

  let y = 122;
  ctx1.textAlign = 'left';
  for (const [num, label, val] of p1Clauses) {
    ctx1.font = `700 12px ${BN_SERIF}`;
    ctx1.fillText(num, L, y);

    const combined = `${label} ${val || ''}`.trim();
    const lines = wrapText(ctx1, combined, CW - 28, `500 12px ${BN_SERIF}`);
    const labelLen = label.length;
    ctx1.font = `500 12px ${BN_SERIF}`;

    let remainingLabel = labelLen;
    for (let i = 0; i < Math.min(lines.length, 3); i++) {
      const line = lines[i];
      if (remainingLabel >= line.length) {
        ctx1.font = `500 12px ${BN_SERIF}`;
        ctx1.fillText(line, L + 26, y);
        remainingLabel -= line.length + 1;
      } else if (remainingLabel > 0) {
        const lblPart = line.slice(0, remainingLabel);
        const valPart = line.slice(remainingLabel);
        ctx1.font = `500 12px ${BN_SERIF}`;
        ctx1.fillText(lblPart, L + 26, y);
        const wLbl = ctx1.measureText(lblPart).width;
        ctx1.font = `700 12px ${BN_SERIF}`;
        ctx1.fillText(valPart, L + 26 + wLbl, y);
        drawDottedLine(ctx1, L + 26 + wLbl, y + 16, R);
        remainingLabel = 0;
      } else {
        ctx1.font = `700 12px ${BN_SERIF}`;
        ctx1.fillText(line, L + 26, y);
        drawDottedLine(ctx1, L + 26, y + 16, R);
      }
      y += 19;
    }
    if (!val) {
      drawDottedLine(ctx1, L + 26, y + 14, R);
      y += 19;
    }
    y += 5;
  }

  drawFooter(ctx1, 'পৃষ্ঠা ১ (২) — বাংলাদেশ ফরম নং-১৬০১ (ফরম ‘ঘ’)', L, R);

  // Page 2
  const p2 = makePageCanvas(scale);
  const ctx2 = p2.ctx;
  ctx2.fillStyle = '#0F172A';
  ctx2.textBaseline = 'top';
  ctx2.textAlign = 'center';
  ctx2.font = `700 13px ${BN_SERIF}`;
  ctx2.fillText('২', A4_LOGICAL_WIDTH / 2, 26);
  ctx2.strokeStyle = '#CBD5E1';
  ctx2.lineWidth = 0.8;
  ctx2.beginPath();
  ctx2.moveTo(L, 46);
  ctx2.lineTo(R, 46);
  ctx2.stroke();

  const p2Clauses: Array<[string, string, string]> = [
    [
      '১৬।',
      'বিশেষ বিবরণ ও পক্ষগণের মধ্যে চুক্তিসূত্রে নির্ণীত মূল্যসহ কোন সম্পত্তি সম্পূর্ণ দেন মোহর বা উহার অংশ বিশেষের পরিবর্তে প্রদত্ত হইয়াছে কি না? :',
      v('clause16_propertyInLieu'),
    ],
    ['১৭।', 'বিশেষ শর্তাদি থাকিলে তাহা :', v('clause17_specialConditions')],
    [
      '১৮।',
      'স্বামী স্ত্রীকে তালাক প্রদানের ক্ষমতা অর্পণ করিয়াছে কি না? করিয়া থাকিলে কি কি শর্তে? :',
      v('clause18_delegatedDivorce'),
    ],
    ['১৯।', 'স্বামীর তালাক প্রদানের অধিকার কোন প্রকারে খর্ব হইয়াছে কি না? :', v('clause19_husbandRightCurtailed')],
    [
      '২০।',
      'বিবাহের সময় দেন মোহর, খোরপোষ ইত্যাদি সম্পর্কে কোন দলিল করা হইয়াছে কি না? সংক্ষিপ্ত বিবরণ :',
      v('clause20_dowerDeed'),
    ],
    [
      '২১।',
      'বরের কোন স্ত্রী বর্তমানে আছে কি না এবং থাকিলে ১৯৬১ সালের মুসলিম পারিবারিক আইন অনুযায়ী সালিশি কাউন্সিলের অনুমতি লইয়াছে কি না? :',
      v('clause21_existingWife'),
    ],
    [
      '২২।',
      'অন্য বিবাহে আবদ্ধ হইবার জন্য বর সালিশি কাউন্সিল হইতে যে অনুমতিপত্র পাইয়াছে তাহার নম্বর ও তারিখ :',
      v('clause22_councilPermission'),
    ],
    ['২৩।', 'যে ব্যক্তির দ্বারা বিবাহ পড়ান হইয়াছে তাহার নাম ও তাহার পিতা এবং মাতার নাম :', v('clause23_officiant')],
    ['২৪।', 'বিবাহ রেজিস্ট্রি করার তারিখ :', v('clause24_regDate')],
  ];

  let y2 = 58;
  ctx2.textAlign = 'left';
  for (const [num, label, val] of p2Clauses) {
    ctx2.font = `700 12.5px ${BN_SERIF}`;
    ctx2.fillText(num, L, y2);
    const labelLines = wrapText(ctx2, label, CW - 28, `500 12.5px ${BN_SERIF}`);
    ctx2.font = `500 12.5px ${BN_SERIF}`;
    for (const ll of labelLines) {
      ctx2.fillText(ll, L + 26, y2);
      y2 += 19;
    }
    if (val) {
      const valLines = wrapText(ctx2, val, CW - 28, `700 12.5px ${BN_SERIF}`);
      ctx2.font = `700 12.5px ${BN_SERIF}`;
      for (const vl of valLines.slice(0, 3)) {
        ctx2.fillText(vl, L + 26, y2);
        drawDottedLine(ctx2, L + 26, y2 + 16, R);
        y2 += 20;
      }
    } else {
      drawDottedLine(ctx2, L + 26, y2 + 15, R);
      y2 += 22;
    }
    y2 += 6;
  }

  // Clause 25
  ctx2.font = `700 12.5px ${BN_SERIF}`;
  ctx2.fillText('২৫।', L, y2);
  ctx2.font = `500 12.5px ${BN_SERIF}`;
  const c25Text = `পরিশোধিত রেজিস্ট্রি ফিস : ${fillOrDots(v('clause25_feeAmount'), 14)} /= টাকা (কথায় ${fillOrDots(
    v('clause25_feeWords'),
    30
  )} টাকা মাত্র)।`;
  const c25Lines = wrapText(ctx2, c25Text, CW - 28, `600 12.5px ${BN_SERIF}`);
  for (const l25 of c25Lines) {
    ctx2.fillText(l25, L + 26, y2);
    y2 += 20;
  }

  // 3x3 Official Signature Matrix
  const sigTop = Math.max(y2 + 34, 710);
  const colW = (CW - 40) / 3;
  const sigRows = [
    ['বরের স্বাক্ষর', 'বরের উকিলের স্বাক্ষর', 'বরের উকিল নিয়োগের সাক্ষীর স্বাক্ষর'],
    ['কন্যার স্বাক্ষর', 'কন্যার উকিলের স্বাক্ষর', 'কন্যার উকিল নিয়োগের সাক্ষীর স্বাক্ষর'],
  ];

  ctx2.textAlign = 'center';
  ctx2.font = `600 11.5px ${BN_SERIF}`;
  sigRows.forEach((row, rIdx) => {
    const sy = sigTop + rIdx * 82;
    row.forEach((lbl, cIdx) => {
      const cx = L + cIdx * (colW + 20);
      drawDottedLine(ctx2, cx + 10, sy + 32, cx + colW - 10);
      ctx2.fillText(lbl, cx + colW / 2, sy + 38, colW);
    });
  });

  // Row 3 of signatures
  const row3Y = sigTop + 170;
  // Col 1: Witnesses
  ctx2.textAlign = 'center';
  ctx2.fillText('বিবাহের সাক্ষীর স্বাক্ষর', L + colW / 2, row3Y);
  ctx2.textAlign = 'left';
  ctx2.fillText('(১)', L + 8, row3Y + 24);
  drawDottedLine(ctx2, L + 30, row3Y + 38, L + colW - 8);
  ctx2.fillText('(২)', L + 8, row3Y + 50);
  drawDottedLine(ctx2, L + 30, row3Y + 64, L + colW - 8);

  // Col 2: Nikah Registrar Seal & Sign
  const col2X = L + colW + 20;
  ctx2.strokeStyle = '#0F172A';
  ctx2.lineWidth = 1;
  ctx2.strokeRect(col2X + colW / 2 - 36, row3Y + 2, 72, 42);
  ctx2.textAlign = 'center';
  ctx2.fillStyle = '#475569';
  ctx2.fillText('সীল', col2X + colW / 2, row3Y + 16);
  ctx2.fillStyle = '#0F172A';
  drawDottedLine(ctx2, col2X + 10, row3Y + 54, col2X + colW - 10);
  ctx2.fillText('নিকাহ রেজিস্ট্রারের স্বাক্ষর ও সীল', col2X + colW / 2, row3Y + 60, colW);

  // Col 3: Officiant
  const col3X = L + (colW + 20) * 2;
  drawDottedLine(ctx2, col3X + 10, row3Y + 54, col3X + colW - 10);
  ctx2.fillText('বিবাহ পড়ানো ব্যক্তির স্বাক্ষর', col3X + colW / 2, row3Y + 60, colW);

  // Bottom Gazette Print Reference
  ctx2.textAlign = 'center';
  ctx2.font = `400 10.5px ${BN_SERIF}`;
  ctx2.fillStyle = '#334155';
  ctx2.fillText(
    '[বাংলাদেশ ফরম ও প্রকাশনা অফিসের মুদ্রণাদেশ নং-৪৩/২০১২-২০১৩, তারিখ: ২০-০৩-২০১৩ অনুযায়ী নমুনা কাঠামো।]',
    A4_LOGICAL_WIDTH / 2,
    A4_LOGICAL_HEIGHT - 56
  );
  drawFooter(ctx2, 'পৃষ্ঠা ২ (২) — বাংলাদেশ ফরম নং-১৬০১ (ফরম ‘ঘ’)', L, R);

  return [p1.canvas, p2.canvas];
}

// ============================================================================
// 2. Canvas Renderer: Bangladesh Form No. 1605-B (2 Pages, 11 Columns)
// ============================================================================
function renderTalak1605B(
  values: UniversalFormValues,
  mode: 'filled' | 'blank',
  scale: number
): HTMLCanvasElement[] {
  const L = 36;
  const R = A4_LOGICAL_WIDTH - 36;
  const CW = R - L;
  const v = (k: string) => fieldVal(values, mode, k);

  const drawRegisterTable = (
    ctx: CanvasRenderingContext2D,
    topY: number,
    headerH: number,
    bodyH: number,
    cols: Array<{ widthRatio: number; num: string; title: string; value: string; center?: boolean }>
  ) => {
    let x = L;
    for (const col of cols) {
      const w = Math.round(CW * col.widthRatio);
      // Header background
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(x, topY, w, headerH + 26);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x, topY + headerH + 26, w, bodyH);

      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, topY, w, headerH);
      ctx.strokeRect(x, topY + headerH, w, 26);
      ctx.strokeRect(x, topY + headerH + 26, w, bodyH);

      // Header text
      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const hLines = wrapText(ctx, col.title, w - 12, `600 11.5px ${BN_SERIF}`);
      ctx.font = `600 11.5px ${BN_SERIF}`;
      hLines.forEach((hl, i) => {
        ctx.fillText(hl, x + w / 2, topY + 8 + i * 16, w - 10);
      });

      // Column number
      ctx.font = `700 12.5px ${BN_SERIF}`;
      ctx.fillText(col.num, x + w / 2, topY + headerH + 6);

      // Body value
      if (col.value) {
        const bFont = col.center ? `700 12.5px ${MONO_FONT}` : `600 12.5px ${BN_SERIF}`;
        const bLines = wrapText(ctx, col.value, w - 14, bFont);
        ctx.font = bFont;
        ctx.textAlign = col.center ? 'center' : 'left';
        bLines.forEach((bl, i) => {
          const ty = topY + headerH + 36 + i * 20;
          if (ty < topY + headerH + 26 + bodyH - 18) {
            ctx.fillText(bl, col.center ? x + w / 2 : x + 8, ty, w - 14);
          }
        });
      }
      x += w;
    }
  };

  // Page 1 (Columns 1-5)
  const p1 = makePageCanvas(scale);
  const ctx1 = p1.ctx;
  ctx1.fillStyle = '#0F172A';
  ctx1.textBaseline = 'top';
  ctx1.textAlign = 'left';
  ctx1.font = `700 12.5px ${BN_SERIF}`;
  ctx1.fillText('বাংলাদেশ ফরম নং ১৬০৫ বি', L, 28);

  ctx1.textAlign = 'center';
  const titleLines = wrapText(
    ctx1,
    'তালাকে-তফউইজের ডি চিহ্নিত ৪ নং রেজিস্টারী বহির দাখেলার নকল যাহা বেঙ্গল কাউন্সিলের ১৮৭৬ সালের ১ নং আইনের ১২, ১৫ কিম্বা ২২ দফামতে দেওয়া যায়',
    CW - 40,
    `700 14.5px ${BN_SERIF}`
  );
  ctx1.font = `700 14.5px ${BN_SERIF}`;
  titleLines.forEach((tl, idx) => ctx1.fillText(tl, A4_LOGICAL_WIDTH / 2, 54 + idx * 21));

  drawRegisterTable(ctx1, 114, 152, 650, [
    { widthRatio: 0.09, num: '১', title: 'ক্রমিক নম্বর', value: v('col1_serialNo'), center: true },
    { widthRatio: 0.22, num: '২', title: 'স্বামী ও তাঁহার বাপের নাম এবং তাঁহাদের সাকিন', value: v('col2_husbandDetails') },
    { widthRatio: 0.22, num: '৩', title: 'স্ত্রী ও তাঁহার বাপের নাম এবং তাঁহাদের সাকিন', value: v('col3_wifeDetails') },
    {
      widthRatio: 0.24,
      num: '৪',
      title: 'মুসলমান রেজিস্ট্রারের সম্মুখে যে ব্যক্তি স্ত্রীকে সনাক্ত করে তাহার ও তাহার বাপের নাম, সাকিন ও আত্মীয়তা',
      value: v('col4_identifierDetails'),
    },
    {
      widthRatio: 0.23,
      num: '৫',
      title: 'স্বামীকে তালাক দিবার ক্ষমতা স্ত্রীকে অর্পণ করা হইয়াছে ইহা প্রমাণের দলিলের বিবরণ',
      value: v('col5_proofDocuments'),
    },
  ]);

  ctx1.fillStyle = '#0F172A';
  ctx1.font = `600 12px ${BN_SERIF}`;
  drawDottedLine(ctx1, L, 1020, L + 300);
  ctx1.textAlign = 'left';
  ctx1.fillText('যে স্ত্রীলোক তালাক দিয়াছেন তাহার দস্তখত', L, 1026);
  drawDottedLine(ctx1, R - 340, 1020, R);
  ctx1.textAlign = 'right';
  ctx1.fillText('যে স্ত্রীলোক তালাক দিয়াছেন তাঁহাকে যে সনাক্ত করেন তাহার দস্তখত', R, 1026);
  drawFooter(ctx1, 'পৃষ্ঠা ১ (২) — বাংলাদেশ ফরম নং ১৬০৫ বি', L, R);

  // Page 2 (Columns 6-11)
  const p2 = makePageCanvas(scale);
  const ctx2 = p2.ctx;
  ctx2.fillStyle = '#0F172A';
  ctx2.textBaseline = 'top';
  ctx2.textAlign = 'left';
  ctx2.font = `700 12.5px ${BN_SERIF}`;
  ctx2.fillText('বাংলাদেশ ফরম নং ১৬০৫ বি (অবশিষ্ট অংশ)', L, 28);
  ctx2.textAlign = 'right';
  ctx2.fillText('পৃষ্ঠা ২', R, 28);

  drawRegisterTable(ctx2, 62, 160, 710, [
    { widthRatio: 0.16, num: '৬', title: 'তালাকে-তফউইজের তারিখ (ইংরেজি ও বাংলা সন অনুযায়ী)', value: v('col6_tafweezDate') },
    { widthRatio: 0.14, num: '৭', title: 'মহরাণা', value: v('col7_dower') },
    { widthRatio: 0.18, num: '৮', title: 'যে গ্রাম ও শহরে, থানার এলাকায় ও জেলায় তালাকে-তফউইজ হয়', value: v('col8_placeOfTafweez') },
    { widthRatio: 0.16, num: '৯', title: 'যে ব্যক্তির ঘরে তালাকে-তফউইজ হয় তাহার নাম ও বাপের নাম', value: v('col9_houseOwner') },
    { widthRatio: 0.22, num: '১০', title: 'তালাকে-তফউইজের সাক্ষীদের নাম, বাপের নাম ও সাকিন', value: v('col10_witnesses') },
    { widthRatio: 0.14, num: '১১', title: 'রেজিস্টারী করিবার তারিখ (ইংরেজি পঞ্জি মত)', value: v('col11_regDate'), center: true },
  ]);

  ctx2.fillStyle = '#0F172A';
  ctx2.font = `600 12px ${BN_SERIF}`;
  drawDottedLine(ctx2, L, 1020, L + 310);
  ctx2.textAlign = 'left';
  ctx2.fillText('স্ত্রীলোক শিয়া হইলে তালাকের সাক্ষীদ্বয়ের দস্তখত', L, 1026);
  drawDottedLine(ctx2, R - 280, 1020, R);
  ctx2.textAlign = 'right';
  ctx2.fillText('মুসলমান রেজিস্ট্রারের দস্তখত ও সীল', R, 1026);
  drawFooter(ctx2, 'পৃষ্ঠা ২ (২) — বাংলাদেশ ফরম নং ১৬০৫ বি', L, R);

  return [p1.canvas, p2.canvas];
}

// ============================================================================
// 3 & 4. Canvas Renderer: Husband & Wife Section 7(1) Divorce Notices
// ============================================================================
async function renderDivorceNotice(
  values: UniversalFormValues,
  mode: 'filled' | 'blank',
  scale: number,
  isWife: boolean
): Promise<HTMLCanvasElement[]> {
  const L = 52;
  const R = A4_LOGICAL_WIDTH - 52;
  const CW = R - L;
  const v = (k: string) => fieldVal(values, mode, k);
  const sigImg =
    mode === 'filled' && values.signatureDataUrl ? await loadImage(values.signatureDataUrl) : null;

  const { canvas, ctx } = makePageCanvas(scale);
  ctx.fillStyle = '#0F172A';
  ctx.textBaseline = 'top';

  // Header
  ctx.textAlign = 'center';
  ctx.font = `700 22px ${BN_SERIF}`;
  ctx.fillText('১৯৬১ ইং সালের মুসলিম পারিবারিক আইন', A4_LOGICAL_WIDTH / 2, 42);
  ctx.font = `500 13.5px ${BN_SERIF}`;
  ctx.fillText('(৮নং অধ্যাদেশ, ৫২ নং আইন এর ৭(১) ধারা মতে)', A4_LOGICAL_WIDTH / 2, 72);

  if (isWife) {
    ctx.textAlign = 'left';
    ctx.font = `600 11.5px ${BN_SERIF}`;
    ctx.fillText(`বালাম নং- ${fillOrDots(v('balamNo'), 10)}`, R - 145, 42);
    ctx.fillText(`পৃষ্ঠা নং- ${fillOrDots(v('pageNo'), 10)}`, R - 145, 60);
    ctx.fillText(`তারিখ:- ${fillOrDots(v('noticeDate'), 10)}`, R - 145, 78);
  }

  // Title Box
  const titleText = isWife ? 'স্ত্রী কর্তৃক তালাক গ্রহণের নোটিশ' : 'স্বামী কর্তৃক তালাকের নোটিশ';
  const boxW = 310;
  const boxX = (A4_LOGICAL_WIDTH - boxW) / 2;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(boxX, 102, boxW, 38);
  ctx.textAlign = 'center';
  ctx.font = `700 18px ${BN_SERIF}`;
  ctx.fillText(titleText, A4_LOGICAL_WIDTH / 2, 111);

  // Recipient & Date
  ctx.textAlign = 'left';
  ctx.font = `600 14px ${BN_SERIF}`;
  ctx.fillText(isWife ? 'বরাবর / জনাব,' : 'বরাবর,', L, 162);
  ctx.font = `700 14px ${BN_SERIF}`;
  ctx.fillText(fillOrDots(v('recipientAddress'), 42), L, 184, CW - 180);
  if (!isWife) {
    ctx.textAlign = 'right';
    ctx.font = `600 14px ${BN_SERIF}`;
    ctx.fillText(`তারিখ: ${fillOrDots(v('noticeDate'), 16)}`, R, 162);
  }

  // Body Text
  const bodyPara1 = isWife
    ? `যথাযথ সম্মান পূর্বক আমি নিম্ন স্বাক্ষরকারিণী ${fillOrDots(v('wifeName'), 26)}, পিতা: ${fillOrDots(
        v('wifeFather'),
        22
      )}, মাতা: ${fillOrDots(v('wifeMother'), 22)}, ঠিকানা: ${fillOrDots(
        [v('wifePermanentAddress'), v('wifePresentAddress') ? `হাল সাং: ${v('wifePresentAddress')}` : '']
          .filter(Boolean)
          .join('; '),
        48
      )}, জানাইতেছি যে, বিগত ${fillOrDots(v('marriageDate'), 16)} খ্রি. তারিখে নিকাহনামা মূলে আপনি ${fillOrDots(
        v('husbandName'),
        26
      )}, পিতা: ${fillOrDots(v('husbandFather'), 22)}, মাতা: ${fillOrDots(
        v('husbandMother'),
        22
      )}, ঠিকানা: ${fillOrDots(
        [v('husbandPermanentAddress'), v('husbandPresentAddress') ? `হাল সাং: ${v('husbandPresentAddress')}` : '']
          .filter(Boolean)
          .join('; '),
        48
      )}, এর সহিত আমার বিবাহ হয়। বিবাহের পর হইতে আপনি আমাকে ${fillOrDots(
        v('divorceReason'),
        54
      )}, যাহা নিকাহনামার ১৮ নং কলামের পরিপন্থী। অদ্য ${fillOrDots(
        v('noticeDate'),
        16
      )} খ্রি. তারিখে আমি নিম্ন স্বাক্ষরকারিণী স্বেচ্ছায়, স্বজ্ঞানে, সুস্থ মস্তিষ্কে অন্যের বিনা প্ররোচনায় নিকাহনামার ১৮ নং কলামের প্রাপ্ত ক্ষমতাবলে নিজ নফসের উপর তালাকে তাফউইজ গ্রহণ করার মনস্থ করিয়া আপনাকে নোটিশ প্রদান করিলাম।`
    : `যথাযথ সম্মান পূর্বক আমি নিম্ন স্বাক্ষরকারী ${fillOrDots(v('husbandName'), 26)}, পিতা: ${fillOrDots(
        v('husbandFather'),
        22
      )}, মাতা: ${fillOrDots(v('husbandMother'), 22)}, ঠিকানা: ${fillOrDots(
        v('husbandAddress'),
        48
      )}, জানাইতেছি যে, বিগত ${fillOrDots(v('marriageDate'), 16)} খ্রি. তারিখে নিকাহনামা মূলে আপনি ${fillOrDots(
        v('wifeName'),
        26
      )}, পিতা: ${fillOrDots(v('wifeFather'), 22)}, মাতা: ${fillOrDots(
        v('wifeMother'),
        22
      )}, ঠিকানা: ${fillOrDots(v('wifeAddress'), 48)}, এর সহিত আমার বিবাহ হয়। বিবাহের পর হইতে আপনি আমাকে ${fillOrDots(
        v('divorceReason'),
        54
      )} যাহা শরীয়তের পরিপন্থী। অদ্য ${fillOrDots(
        v('noticeDate'),
        16
      )} খ্রি. তারিখে আমি নিম্ন স্বাক্ষরকারী স্বেচ্ছায়, স্বজ্ঞানে, সুস্থ মস্তিষ্কে অন্যের বিনা প্ররোচনায় আপনি ${fillOrDots(
        v('wifeName'),
        24
      )} কে ${fillOrDots(v('talakCount'), 10)} তালাকে বায়েন প্রদান করিয়া বৈবাহিক সম্পর্ক ছিন্ন করিলাম।`;

  const bodyPara2 =
    'তাই ১৯৬১ সালের মুসলিম পারিবারিক আইন এর ৭(১) ধারামতে আপনাকে উক্ত মর্মে অবহিত করানো হইল। যথাসময়ে আমাদের উভয়ের মাঝে পরিস্থিতির উন্নতি না হইলে অদ্য হইতে ৯০ দিন পর চূড়ান্ত ভাবে তালাক কার্যকর হইবে।';

  let y = 228;
  ctx.textAlign = 'left';
  ctx.font = `500 14px ${BN_SERIF}`;
  for (const line of wrapText(ctx, bodyPara1, CW, `500 14px ${BN_SERIF}`)) {
    ctx.fillText(line, L, y);
    y += 28;
  }
  y += 12;
  for (const line of wrapText(ctx, bodyPara2, CW, `500 14px ${BN_SERIF}`)) {
    ctx.fillText(line, L, y);
    y += 26;
  }

  // Two-column bottom section
  const footY = Math.max(y + 28, 720);
  const midX = L + CW / 2;

  if (isWife) {
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1;
    ctx.strokeRect(L, footY - 10, CW, 270);
    ctx.beginPath();
    ctx.moveTo(midX, footY - 10);
    ctx.lineTo(midX, footY + 260);
    ctx.stroke();
  }

  const leftPad = isWife ? L + 14 : L;
  const rightPad = isWife ? midX + 16 : midX + 20;
  const colWidth = CW / 2 - 28;

  ctx.textAlign = 'left';
  ctx.font = `700 13.5px ${BN_SERIF}`;
  ctx.fillText('অবগতির জন্য অনুলিপি প্রেরণ করা হইল:', leftPad, footY);

  const copies = [v('copy1'), v('copy2'), v('copy3')];
  let cy = footY + 32;
  ctx.font = `500 12.5px ${BN_SERIF}`;
  copies.forEach((cp, idx) => {
    const label = `${['১।', '২।', '৩।'][idx]} ${cp}`;
    const cLines = wrapText(ctx, label, colWidth, `500 12.5px ${BN_SERIF}`);
    cLines.slice(0, 2).forEach((cl) => {
      ctx.fillText(cl, leftPad, cy);
      cy += 20;
    });
    if (!cp) {
      drawDottedLine(ctx, leftPad + 22, cy - 4, leftPad + colWidth);
    }
    cy += 14;
  });

  // Right side: Applicant + Signature + Witnesses
  ctx.font = `700 13.5px ${BN_SERIF}`;
  ctx.fillText(isWife ? 'নিবেদিকা,' : 'নিবেদক,', rightPad, footY);

  if (sigImg && sigImg.naturalWidth > 0) {
    const sw = Math.min(140, (sigImg.naturalWidth / sigImg.naturalHeight) * 34);
    ctx.drawImage(sigImg, rightPad + 95, footY + 12, sw, 34);
  }
  ctx.font = `600 13px ${BN_SERIF}`;
  ctx.fillText('টিপসহি/স্বাক্ষর:', rightPad, footY + 52);
  drawDottedLine(ctx, rightPad + 96, footY + 67, R - (isWife ? 14 : 0));

  ctx.font = `700 13px ${BN_SERIF}`;
  ctx.fillText('সাক্ষী:', rightPad, footY + 90);
  const witnesses = [v('witness1'), v('witness2'), v('witness3')];
  let wy = footY + 114;
  ctx.font = `500 12px ${BN_SERIF}`;
  witnesses.forEach((wt, idx) => {
    ctx.fillText(`${['১।', '২।', '৩।'][idx]} ${wt}`, rightPad, wy, colWidth);
    if (!wt) {
      drawDottedLine(ctx, rightPad + 22, wy + 15, R - (isWife ? 14 : 0));
    }
    wy += 32;
  });

  drawFooter(
    ctx,
    isWife
      ? 'তালাকে তাফউইজ · নিকাহনামার ১৮ নং কলাম ও ধারা ৭(১)'
      : '১৯৬১ সালের মুসলিম পারিবারিক আইন · ধারা ৭(১)',
    L,
    R
  );

  return [canvas];
}

// ============================================================================
// 5 & 6. Canvas Renderer: April 7, 2025 Bangladesh Gazette Form 'ঘ ১' & Form 'ছ ১'
// ============================================================================
function renderGazetteCertificate(
  values: UniversalFormValues,
  mode: 'filled' | 'blank',
  scale: number,
  isMarriage: boolean
): HTMLCanvasElement[] {
  const L = 46;
  const R = A4_LOGICAL_WIDTH - 46;
  const CW = R - L;
  const v = (k: string) => fieldVal(values, mode, k);

  const { canvas, ctx } = makePageCanvas(scale);
  ctx.fillStyle = '#0F172A';
  ctx.textBaseline = 'top';

  // Gazette Running Head + Double Rule
  ctx.font = `600 13.5px ${BN_SERIF}`;
  if (isMarriage) {
    ctx.textAlign = 'left';
    ctx.fillText('৩৩৫৬', L, 28);
  } else {
    ctx.textAlign = 'right';
    ctx.fillText('৩৩৫৭', R, 28);
  }
  ctx.textAlign = 'center';
  ctx.fillText('বাংলাদেশ গেজেট, অতিরিক্ত, এপ্রিল ৭, ২০২৫', A4_LOGICAL_WIDTH / 2, 28);

  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(L, 52);
  ctx.lineTo(R, 52);
  ctx.stroke();
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(L, 56);
  ctx.lineTo(R, 56);
  ctx.stroke();

  // Form Code top-right
  ctx.textAlign = 'right';
  ctx.font = `700 13px ${BN_SERIF}`;
  ctx.fillText(isMarriage ? 'ফরম ‘ঘ ১’' : 'ফরম ‘ছ ১’', R, 64);
  ctx.font = `600 12px ${EN_SERIF}`;
  ctx.fillText(isMarriage ? "Form 'D 1'" : "Form 'G 1'", R, 82);

  // Official Centered Bilingual Header
  ctx.textAlign = 'center';
  ctx.font = `700 15px ${BN_SERIF}`;
  ctx.fillText('গণপ্রজাতন্ত্রী বাংলাদেশ সরকার', A4_LOGICAL_WIDTH / 2, 76);
  ctx.font = `700 13.5px ${EN_SERIF}`;
  ctx.fillText("Government of the People's Republic of Bangladesh", A4_LOGICAL_WIDTH / 2, 98);
  ctx.font = `700 14px ${BN_SERIF}`;
  ctx.fillText('নিকাহ রেজিস্ট্রারের কার্যালয়', A4_LOGICAL_WIDTH / 2, 118);
  ctx.font = `600 12.5px ${EN_SERIF}`;
  ctx.fillText('The office of the Nikah Registrar', A4_LOGICAL_WIDTH / 2, 138);

  // Jurisdiction & Address
  ctx.textAlign = 'left';
  const jX = 185;
  ctx.font = `600 12.5px ${BN_SERIF}`;
  ctx.fillText(`অধিক্ষেত্র / Jurisdiction: ${v('jurisdiction')}`, jX, 162, 430);
  drawDottedLine(ctx, jX + 132, 178, R - 110);
  ctx.fillText(`ঠিকানা / Address: ${v('officeAddress')}`, jX, 184, 430);
  drawDottedLine(ctx, jX + 104, 200, R - 110);

  // Rule & Title
  ctx.textAlign = 'center';
  ctx.font = `600 12px ${BN_SERIF}`;
  ctx.fillText(
    isMarriage
      ? '[মুসলিম বিবাহ ও তালাক (নিবন্ধন) বিধিমালা, ২০০৯ এর বিধি ২৭ (১ক) (ক) দ্রষ্টব্য]'
      : '[মুসলিম বিবাহ ও তালাক (নিবন্ধন) বিধিমালা, ২০০৯ এর বিধি ২৭ (১ক) (খ) দ্রষ্টব্য]',
    A4_LOGICAL_WIDTH / 2,
    214
  );
  ctx.font = `600 11.5px ${EN_SERIF}`;
  ctx.fillText(
    isMarriage
      ? '[See rule 27(1a) (a) of The Muslim Marriages and Divorces (Registration) Rules, 2009]'
      : '[See rule 27(1a) (b) of The Muslim Marriages and Divorces (Registration) Rules, 2009]',
    A4_LOGICAL_WIDTH / 2,
    232
  );

  ctx.font = `700 17px ${BN_SERIF}`;
  ctx.fillText(isMarriage ? 'বিবাহ সনদ' : 'তালাক সনদ', A4_LOGICAL_WIDTH / 2, 256);
  ctx.font = `700 13.5px ${EN_SERIF}`;
  ctx.fillText(
    isMarriage ? 'Certificate of Marriage' : 'Certificate of Divorce',
    A4_LOGICAL_WIDTH / 2,
    279
  );
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(A4_LOGICAL_WIDTH / 2 - 90, 298);
  ctx.lineTo(A4_LOGICAL_WIDTH / 2 + 90, 298);
  ctx.stroke();

  // Issue No & Date
  const midX = L + CW / 2 + 12;
  ctx.textAlign = 'left';
  ctx.font = `700 12.5px ${BN_SERIF}`;
  ctx.fillText(`ইস্যু নম্বর: ${v('issueNumber')}`, L, 316);
  drawDottedLine(ctx, L + 68, 333, midX - 26);
  ctx.font = `500 11px ${EN_SERIF}`;
  ctx.fillText('(Issue number)', L, 336);

  ctx.font = `700 12.5px ${BN_SERIF}`;
  ctx.fillText(`ইস্যুর তারিখ: ${v('issueDate')}`, midX, 316);
  drawDottedLine(ctx, midX + 82, 333, R);
  ctx.font = `500 11px ${EN_SERIF}`;
  ctx.fillText('(Date of issue)', midX, 336);

  // Side-by-side Bridegroom & Bride
  const partyRows = [
    ['বর', 'Bridegroom', 'কনে', 'Bride', 'groomName', 'brideName'],
    ['পিতা', 'Father', 'পিতা', 'Father', 'groomFather', 'brideFather'],
    ['মাতা', 'Mother', 'মাতা', 'Mother', 'groomMother', 'brideMother'],
    ['ঠিকানা', 'Address', 'ঠিকানা', 'Address', 'groomAddress', 'brideAddress'],
    ['জন্ম তারিখ', 'Date of birth', 'জন্ম তারিখ', 'Date of birth', 'groomDob', 'brideDob'],
  ];

  let y = 368;
  for (const [gBn, gEn, bBn, bEn, gKey, bKey] of partyRows) {
    // Left (Bridegroom)
    ctx.font = `700 12px ${BN_SERIF}`;
    ctx.fillText(gBn, L, y);
    ctx.font = `500 10.5px ${EN_SERIF}`;
    ctx.fillText(gEn, L, y + 16);
    ctx.font = `700 12px ${BN_SERIF}`;
    ctx.fillText(':', L + 84, y + 4);
    const gValLines = wrapText(ctx, v(gKey), CW / 2 - 115, `700 12px ${BN_SERIF}`);
    ctx.font = `700 12px ${BN_SERIF}`;
    gValLines.slice(0, 2).forEach((gl, idx) => ctx.fillText(gl, L + 94, y + 2 + idx * 16));
    drawDottedLine(ctx, L + 94, y + 28, midX - 26);

    // Right (Bride)
    ctx.font = `700 12px ${BN_SERIF}`;
    ctx.fillText(bBn, midX, y);
    ctx.font = `500 10.5px ${EN_SERIF}`;
    ctx.fillText(bEn, midX, y + 16);
    ctx.font = `700 12px ${BN_SERIF}`;
    ctx.fillText(':', midX + 84, y + 4);
    const bValLines = wrapText(ctx, v(bKey), CW / 2 - 115, `700 12px ${BN_SERIF}`);
    ctx.font = `700 12px ${BN_SERIF}`;
    bValLines.slice(0, 2).forEach((bl, idx) => ctx.fillText(bl, midX + 94, y + 2 + idx * 16));
    drawDottedLine(ctx, midX + 94, y + 28, R);

    y += 42;
  }

  y += 14;
  if (isMarriage) {
    const regRows = [
      ['বিবাহ সম্পাদনের তারিখ', 'Date of marriage', 'marriageDate'],
      ['বিবাহ নিবন্ধনের তারিখ', 'Date of registration of marriage', 'marriageRegDate'],
      ['নিবন্ধন নম্বর', 'Registration number', 'regNumber'],
      ['বহি নম্বর (প্রযোজ্য ক্ষেত্রে)', 'Book number (If applicable)', 'bookNumber'],
      ['ভলিউম নম্বর (প্রযোজ্য ক্ষেত্রে)', 'Volume number (If applicable)', 'volumeNumber'],
      ['পৃষ্ঠা নম্বর', 'Page number', 'pageNumber'],
      ['সাল', 'Year', 'year'],
    ];
    const rx = 140;
    for (const [bn, en, key] of regRows) {
      ctx.font = `700 12px ${BN_SERIF}`;
      ctx.fillText(bn, rx, y);
      ctx.font = `500 10.5px ${EN_SERIF}`;
      ctx.fillText(en, rx, y + 15);
      ctx.font = `700 12.5px ${BN_SERIF}`;
      ctx.fillText(':', rx + 245, y + 4);
      ctx.font = `700 12.5px ${MONO_FONT}`;
      ctx.fillText(v(key), rx + 260, y + 4);
      drawDottedLine(ctx, rx + 258, y + 25, R - 70);
      y += 37;
    }
  } else {
    const pairs: Array<[[string, string, string], [string, string, string]]> = [
      [
        ['বিবাহ সম্পাদনের তারিখ', 'Date of marriage', 'marriageDate'],
        ['বিবাহ নিবন্ধনের তারিখ', 'Date of registration of marriage', 'marriageRegDate'],
      ],
      [
        ['তালাক ঘোষণার তারিখ', 'Date of pronouncement of divorce', 'divorcePronouncedDate'],
        ['তালাক কার্যকরের তারিখ', 'Date of divorce effected', 'divorceEffectedDate'],
      ],
      [
        ['তালাক নিবন্ধনের তারিখ', 'Date of registration of divorce', 'divorceRegDate'],
        ['নিবন্ধন নম্বর', 'Registration number', 'regNumber'],
      ],
      [
        ['বহি নম্বর (প্রযোজ্য ক্ষেত্রে)', 'Book number (If applicable)', 'bookNumber'],
        ['ভলিউম নম্বর (প্রযোজ্য ক্ষেত্রে)', 'Volume number (If applicable)', 'volumeNumber'],
      ],
      [
        ['পৃষ্ঠা নম্বর', 'Page number', 'pageNumber'],
        ['সাল', 'Year', 'year'],
      ],
    ];
    for (const [leftItem, rightItem] of pairs) {
      // Left
      ctx.font = `700 11.5px ${BN_SERIF}`;
      ctx.fillText(leftItem[0], L, y);
      ctx.font = `500 10px ${EN_SERIF}`;
      ctx.fillText(leftItem[1], L, y + 15);
      ctx.font = `700 12px ${BN_SERIF}`;
      ctx.fillText(':', L + 168, y + 4);
      ctx.font = `700 12px ${MONO_FONT}`;
      ctx.fillText(v(leftItem[2]), L + 178, y + 4);
      drawDottedLine(ctx, L + 176, y + 24, midX - 24);

      // Right
      ctx.font = `700 11.5px ${BN_SERIF}`;
      ctx.fillText(rightItem[0], midX, y);
      ctx.font = `500 10px ${EN_SERIF}`;
      ctx.fillText(rightItem[1], midX, y + 15);
      ctx.font = `700 12px ${BN_SERIF}`;
      ctx.fillText(':', midX + 168, y + 4);
      ctx.font = `700 12px ${MONO_FONT}`;
      ctx.fillText(v(rightItem[2]), midX + 178, y + 4);
      drawDottedLine(ctx, midX + 176, y + 24, R);

      y += 42;
    }
  }

  // Bottom-Right Registrar Signature Block
  const sigY = Math.max(y + 42, 918);
  const sigCenter = R - 125;
  drawDottedLine(ctx, R - 245, sigY, R);
  ctx.textAlign = 'center';
  ctx.font = `700 12px ${BN_SERIF}`;
  ctx.fillText('স্বাক্ষর / Signature', sigCenter, sigY + 6);
  let sy = sigY + 24;
  if (v('registrarNameMobile')) {
    ctx.font = `700 12px ${BN_SERIF}`;
    ctx.fillText(v('registrarNameMobile'), sigCenter, sy, 250);
    sy += 18;
  }
  ctx.font = `500 11.5px ${BN_SERIF}`;
  ctx.fillStyle = '#334155';
  ctx.fillText('নিকাহ রেজিস্ট্রারের নাম (Name of the Nikah Registrar)', sigCenter, sy);
  ctx.fillText('মোবাইল নম্বর ও সীল (Mobile number and Seal)', sigCenter, sy + 18);

  drawFooter(
    ctx,
    `বাংলাদেশ গেজেট (৭ এপ্রিল ২০২৫) · ${isMarriage ? "ফরম ‘ঘ ১’ (Form 'D 1')" : "ফরম ‘ছ ১’ (Form 'G 1')"}`,
    L,
    R
  );

  return [canvas];
}

// ============================================================================
// 7. Canvas Renderer: Classic English Divorce Certificate
// ============================================================================
function renderEnglishDivorceCertificate(
  values: UniversalFormValues,
  mode: 'filled' | 'blank',
  scale: number
): HTMLCanvasElement[] {
  const v = (k: string) => fieldVal(values, mode, k);
  const { canvas, ctx } = makePageCanvas(scale);

  // Outer & Inner Double Frame
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, A4_LOGICAL_WIDTH - 56, A4_LOGICAL_HEIGHT - 56);
  ctx.lineWidth = 1;
  ctx.strokeRect(36, 36, A4_LOGICAL_WIDTH - 72, A4_LOGICAL_HEIGHT - 72);

  const L = 76;
  const R = A4_LOGICAL_WIDTH - 76;
  const CW = R - L;

  ctx.fillStyle = '#0F172A';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  ctx.font = `700 17px ${EN_SERIF}`;
  ctx.fillText("GOVERNMENT OF THE PEOPLE'S REPUBLIC OF BANGLADESH", A4_LOGICAL_WIDTH / 2, 82);
  ctx.font = `600 14px ${EN_SERIF}`;
  ctx.fillText('OFFICE OF THE MUSLIM MARRIAGE REGISTRAR & QAZI', A4_LOGICAL_WIDTH / 2, 110);
  ctx.font = `600 13px ${EN_SERIF}`;
  ctx.fillText('BANGLADESH', A4_LOGICAL_WIDTH / 2, 134);

  ctx.font = `700 25px ${EN_SERIF}`;
  ctx.fillText('DIVORCE CERTIFICATE', A4_LOGICAL_WIDTH / 2, 188);
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(A4_LOGICAL_WIDTH / 2 - 165, 222);
  ctx.lineTo(A4_LOGICAL_WIDTH / 2 + 165, 222);
  ctx.stroke();

  const firstRel = v('firstPartyRelation') || 'DAUGHTER OF';
  const secondRel = v('secondPartyRelation') || 'SON OF';
  const para = `This is to certify that ${fillOrDots(v('firstPartyName'), 28)} ${firstRel} ${fillOrDots(
    v('firstPartyFather'),
    26
  )}, MOTHER: ${fillOrDots(v('firstPartyMother'), 24)}, OF ${fillOrDots(
    v('firstPartyAddress'),
    46
  )} has legally effected Divorce to ${fillOrDots(v('secondPartyName'), 28)} ${secondRel} ${fillOrDots(
    v('secondPartyFather'),
    26
  )}, MOTHER: ${fillOrDots(v('secondPartyMother'), 24)}, OF ${fillOrDots(
    v('secondPartyAddress'),
    46
  )} by sound and written notice dated ${fillOrDots(v('noticeDate'), 14)}, Divorce Date ${fillOrDots(
    v('divorceDate'),
    14
  )}, and registered in my office on ${fillOrDots(v('registeredDate'), 14)}, Serial No. ${fillOrDots(
    v('serialNo'),
    8
  )}, Book No. ${fillOrDots(v('bookNo'), 10)}, Page No. ${fillOrDots(
    v('pageNo'),
    8
  )}, in the year of ${fillOrDots(v('regYear'), 8)}.`;

  ctx.textAlign = 'left';
  ctx.font = `500 15px ${EN_SERIF}`;
  let y = 278;
  for (const line of wrapText(ctx, para, CW, `500 15px ${EN_SERIF}`)) {
    ctx.fillText(line, L, y);
    y += 36;
  }

  const sigY = Math.max(y + 90, 880);
  ctx.font = `600 14px ${EN_SERIF}`;
  ctx.fillText(`Date of issue: ${fillOrDots(v('issueDate'), 16)}`, L, sigY + 12);

  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(R - 270, sigY + 6);
  ctx.lineTo(R, sigY + 6);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = `700 13px ${EN_SERIF}`;
  ctx.fillText('Muslim Marriage & Divorce Registrar & Qazi', R - 135, sigY + 14);
  if (v('registrarOfficeInfo')) {
    ctx.font = `500 12px ${EN_SERIF}`;
    ctx.fillStyle = '#334155';
    ctx.fillText(v('registrarOfficeInfo'), R - 135, sigY + 34, 270);
  }

  ctx.fillStyle = '#64748B';
  ctx.font = '500 10.5px "DM Sans", sans-serif';
  ctx.fillText(
    'Certificate Draft Prepared via VibeDesk.si · Requires Licensed Qazi Seal & Signature',
    A4_LOGICAL_WIDTH / 2,
    A4_LOGICAL_HEIGHT - 64
  );

  return [canvas];
}

// ============================================================================
// Public Canvas Dispatcher
// ============================================================================
export async function renderMarriageDivorceFormPages(
  form: FormDefinition,
  values: UniversalFormValues,
  mode: 'filled' | 'blank',
  scale: number
): Promise<HTMLCanvasElement[]> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore
    }
  }

  switch (form.templateVariant) {
    case 'nikahnama-1601':
      return renderNikahnama1601(values, mode, scale);
    case 'talak-tafweez-1605b':
      return renderTalak1605B(values, mode, scale);
    case 'husband-divorce-notice-7-1':
      return renderDivorceNotice(values, mode, scale, false);
    case 'wife-divorce-notice-7-1':
      return renderDivorceNotice(values, mode, scale, true);
    case 'marriage-certificate-d1':
      return renderGazetteCertificate(values, mode, scale, true);
    case 'divorce-certificate-g1':
      return renderGazetteCertificate(values, mode, scale, false);
    case 'divorce-certificate-en':
      return renderEnglishDivorceCertificate(values, mode, scale);
    default:
      return [];
  }
}

// ============================================================================
// Editable Word (.docx) Exporter tailored to all 7 Authentic Forms
// ============================================================================
function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function pXml(
  text: string,
  opts?: { center?: boolean; right?: boolean; bold?: boolean; sz?: number; after?: number; before?: number; pageBreak?: boolean }
): string {
  const jc = opts?.center ? '<w:jc w:val="center"/>' : opts?.right ? '<w:jc w:val="right"/>' : '';
  const br = opts?.pageBreak ? '<w:pageBreakBefore/>' : '';
  const spacing = `<w:spacing w:before="${opts?.before ?? 40}" w:after="${opts?.after ?? 80}"/>`;
  const bold = opts?.bold ? '<w:b/>' : '';
  const sz = opts?.sz ?? 22;
  return `<w:p><w:pPr>${jc}${br}${spacing}</w:pPr><w:r><w:rPr>${bold}<w:sz w:val="${sz}"/><w:rFonts w:ascii="Noto Serif Bengali" w:hAnsi="Noto Serif Bengali" w:cs="Noto Serif Bengali"/></w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r></w:p>`;
}

function buildMarriageDivorceDocxBody(
  form: FormDefinition,
  values: UniversalFormValues,
  mode: 'filled' | 'blank'
): { bodyXml: string; pageCount: number } {
  const v = (k: string) => fieldVal(values, mode, k);

  if (form.templateVariant === 'nikahnama-1601') {
    const clauses: Array<[string, string]> = [
      ['১। ওয়ার্ড, শহর/ইউনিয়ন, তহসিল, থানা ও জেলার নাম', v('clause1_place')],
      ['২। নিজ নিজ বাসস্থানসহ বর ও তাহার পিতা এবং মাতার নাম', v('clause2_groomDetails')],
      ['৩। বরের বয়স', v('clause3_groomAge')],
      ['৪। নিজ নিজ বাসস্থানসহ কন্যা ও তাহার পিতা এবং মাতার নাম', v('clause4_brideDetails')],
      ['৫। কন্যা কুমারী, বিধবা অথবা তালাকপ্রাপ্ত নারী কি না?', v('clause5_brideStatus')],
      ['৬। কন্যার বয়স', v('clause6_brideAge')],
      ['৭। কন্যার উকিলের নাম, পিতা-মাতার নাম ও ঠিকানা', v('clause7_brideVakil')],
      ['৮। কন্যার উকিল নিয়োগে সাক্ষীদের নাম ও বিবরণ', [v('clause8_brideVakilWitness1'), v('clause8_brideVakilWitness2')].filter(Boolean).join(' ; ')],
      ['৯। বরের উকিলের নাম, পিতা-মাতার নাম ও ঠিকানা', v('clause9_groomVakil')],
      ['১০। বরের উকিল নিয়োগে সাক্ষীদের নাম', [v('clause10_groomVakilWitness1'), v('clause10_groomVakilWitness2')].filter(Boolean).join(' ; ')],
      ['১১। বিবাহের সাক্ষীদের নাম, পিতা-মাতার নাম ও ঠিকানা', [v('clause11_marriageWitness1'), v('clause11_marriageWitness2')].filter(Boolean).join(' ; ')],
      ['১২। বিবাহের কথাবার্তা ঠিক হওয়ার তারিখ', v('clause12_settlementDate')],
      ['১৩। দেন মোহরের পরিমাণ', v('clause13_denmohor')],
      ['১৪। মুয়াজ্জল (তাৎক্ষণিক) ও মু’অজ্জল (বিলম্বিত) দেন মোহর', v('clause14_promptDeferred')],
      ['১৫। বিবাহের সময় পরিশোধিত অংশ', v('clause15_paidAtMarriage')],
      ['১৬। দেন মোহরের পরিবর্তে সম্পত্তি প্রদত্ত হইয়াছে কি না?', v('clause16_propertyInLieu')],
      ['১৭। বিশেষ শর্তাদি থাকিলে তাহা', v('clause17_specialConditions')],
      ['১৮। স্বামী স্ত্রীকে তালাক প্রদানের ক্ষমতা (তালাকে তাফউইজ) অর্পণ করিয়াছে কি না?', v('clause18_delegatedDivorce')],
      ['১৯। স্বামীর তালাক প্রদানের অধিকার খর্ব হইয়াছে কি না?', v('clause19_husbandRightCurtailed')],
      ['২০। দেন মোহর বা খোরপোশ বিষয়ে কোন দলিল করা হইয়াছে কি না?', v('clause20_dowerDeed')],
      ['২১। বরের বর্তমান স্ত্রী আছে কি না ও সালিশি কাউন্সিলের অনুমতি', v('clause21_existingWife')],
      ['২২। সালিশি কাউন্সিলের অনুমতিপত্রের নম্বর ও তারিখ', v('clause22_councilPermission')],
      ['২৩। যে ব্যক্তি বিবাহ পড়াইয়াছেন তাহার নাম, পিতা ও মাতার নাম', v('clause23_officiant')],
      ['২৪। বিবাহ রেজিস্ট্রি করার তারিখ', v('clause24_regDate')],
      [
        '২৫। পরিশোধিত রেজিস্ট্রি ফিস',
        `${fillOrDots(v('clause25_feeAmount'), 12)} /= টাকা (কথায় ${fillOrDots(v('clause25_feeWords'), 24)} টাকা মাত্র)`,
      ],
    ];
    const items = clauses.map(([lbl, val], idx) =>
      pXml(`${lbl} : ${fillOrDots(val, 26)}`, { pageBreak: idx === 15, sz: 21 })
    );
    return {
      pageCount: 2,
      bodyXml: [
        pXml(`বাংলাদেশ ফরম নং-১৬০১ (ফরম ‘ঘ’) — সত্যায়িত প্রতিলিপি (${v('copyFor') || 'কনের জন্য/বরের জন্য'})`, { bold: true, sz: 20 }),
        pXml('নিকাহ্‌নামা', { center: true, bold: true, sz: 34, after: 40 }),
        pXml('[বিধি ২৭ (১) (ক) দ্রষ্টব্য] · মুসলিম বিবাহ ও তালাক (নিবন্ধন) বিধিমালা, ২০০৯ (বিধি ২৮(১)(ক))', { center: true, sz: 19, after: 140 }),
        ...items,
        pXml('বরের স্বাক্ষর: .....................   কন্যার স্বাক্ষর: .....................   নিকাহ রেজিস্ট্রারের স্বাক্ষর ও সীল: .....................', { before: 240, sz: 20 }),
      ].join('\n'),
    };
  }

  if (form.templateVariant === 'husband-divorce-notice-7-1' || form.templateVariant === 'wife-divorce-notice-7-1') {
    const isWife = form.templateVariant === 'wife-divorce-notice-7-1';
    const body1 = isWife
      ? `যথাযথ সম্মান পূর্বক আমি নিম্ন স্বাক্ষরকারিণী ${fillOrDots(v('wifeName'), 20)}, পিতা: ${fillOrDots(v('wifeFather'), 18)}, মাতা: ${fillOrDots(v('wifeMother'), 18)}, ঠিকানা: ${fillOrDots(v('wifePermanentAddress'), 30)}, জানাইতেছি যে, বিগত ${fillOrDots(v('marriageDate'), 12)} খ্রি. তারিখে নিকাহনামা মূলে আপনি ${fillOrDots(v('husbandName'), 20)}, পিতা: ${fillOrDots(v('husbandFather'), 18)}, মাতা: ${fillOrDots(v('husbandMother'), 18)}, ঠিকানা: ${fillOrDots(v('husbandPermanentAddress'), 30)}, এর সহিত আমার বিবাহ হয়। বিবাহের পর হইতে আপনি আমাকে ${fillOrDots(v('divorceReason'), 35)}, যাহা নিকাহনামার ১৮ নং কলামের পরিপন্থী। অদ্য ${fillOrDots(v('noticeDate'), 12)} খ্রি. তারিখে আমি স্বেচ্ছায় ও সুস্থ মস্তিষ্কে নিকাহনামার ১৮ নং কলামের প্রাপ্ত ক্ষমতাবলে তালাকে তাফউইজ গ্রহণ করার মনস্থ করিয়া আপনাকে নোটিশ প্রদান করিলাম।`
      : `যথাযথ সম্মান পূর্বক আমি নিম্ন স্বাক্ষরকারী ${fillOrDots(v('husbandName'), 20)}, পিতা: ${fillOrDots(v('husbandFather'), 18)}, মাতা: ${fillOrDots(v('husbandMother'), 18)}, ঠিকানা: ${fillOrDots(v('husbandAddress'), 30)}, জানাইতেছি যে, বিগত ${fillOrDots(v('marriageDate'), 12)} খ্রি. তারিখে নিকাহনামা মূলে আপনি ${fillOrDots(v('wifeName'), 20)}, পিতা: ${fillOrDots(v('wifeFather'), 18)}, মাতা: ${fillOrDots(v('wifeMother'), 18)}, ঠিকানা: ${fillOrDots(v('wifeAddress'), 30)}, এর সহিত আমার বিবাহ হয়। বিবাহের পর হইতে আপনি আমাকে ${fillOrDots(v('divorceReason'), 35)} যাহা শরীয়তের পরিপন্থী। অদ্য ${fillOrDots(v('noticeDate'), 12)} খ্রি. তারিখে আমি স্বেচ্ছায় ও সুস্থ মস্তিষ্কে আপনি ${fillOrDots(v('wifeName'), 18)} কে ${fillOrDots(v('talakCount'), 8)} তালাকে বায়েন প্রদান করিয়া বৈবাহিক সম্পর্ক ছিন্ন করিলাম।`;
    return {
      pageCount: 1,
      bodyXml: [
        pXml('১৯৬১ ইং সালের মুসলিম পারিবারিক আইন', { center: true, bold: true, sz: 32, after: 40 }),
        pXml('(৮নং অধ্যাদেশ, ৫২ নং আইন এর ৭(১) ধারা মতে)', { center: true, sz: 22, after: 100 }),
        pXml(isWife ? 'স্ত্রী কর্তৃক তালাক গ্রহণের নোটিশ' : 'স্বামী কর্তৃক তালাকের নোটিশ', { center: true, bold: true, sz: 28, after: 160 }),
        pXml(`বরাবর: ${fillOrDots(v('recipientAddress'), 36)}          তারিখ: ${fillOrDots(v('noticeDate'), 14)}`, { bold: true, after: 160 }),
        pXml(body1, { sz: 22, after: 140 }),
        pXml('তাই ১৯৬১ সালের মুসলিম পারিবারিক আইন এর ৭(১) ধারামতে আপনাকে উক্ত মর্মে অবহিত করানো হইল। যথাসময়ে আমাদের উভয়ের মাঝে পরিস্থিতির উন্নতি না হইলে অদ্য হইতে ৯০ দিন পর চূড়ান্ত ভাবে তালাক কার্যকর হইবে।', { sz: 22, after: 200 }),
        pXml('অবগতির জন্য অনুলিপি প্রেরণ করা হইল:', { bold: true, sz: 21 }),
        pXml(`১। ${fillOrDots(v('copy1'), 30)}`, { sz: 20 }),
        pXml(`২। ${fillOrDots(v('copy2'), 30)}`, { sz: 20 }),
        pXml(`৩। ${fillOrDots(v('copy3'), 30)}`, { sz: 20, after: 160 }),
        pXml(`${isWife ? 'নিবেদিকা' : 'নিবেদক'} — টিপসহি/স্বাক্ষর: ....................................`, { bold: true, right: true, after: 120 }),
        pXml(`সাক্ষী: ১। ${fillOrDots(v('witness1'), 22)}   ২। ${fillOrDots(v('witness2'), 22)}   ৩। ${fillOrDots(v('witness3'), 22)}`, { sz: 20 }),
      ].join('\n'),
    };
  }

  if (form.templateVariant === 'divorce-certificate-en') {
    const firstRel = v('firstPartyRelation') || 'DAUGHTER OF';
    const secondRel = v('secondPartyRelation') || 'SON OF';
    return {
      pageCount: 1,
      bodyXml: [
        pXml("GOVERNMENT OF THE PEOPLE'S REPUBLIC OF BANGLADESH", { center: true, bold: true, sz: 26, after: 40 }),
        pXml('OFFICE OF THE MUSLIM MARRIAGE REGISTRAR & QAZI, BANGLADESH', { center: true, bold: true, sz: 22, after: 140 }),
        pXml('DIVORCE CERTIFICATE', { center: true, bold: true, sz: 34, after: 200 }),
        pXml(
          `This is to certify that ${fillOrDots(v('firstPartyName'), 22)} ${firstRel} ${fillOrDots(v('firstPartyFather'), 20)}, MOTHER: ${fillOrDots(v('firstPartyMother'), 20)}, OF ${fillOrDots(v('firstPartyAddress'), 34)} has legally effected Divorce to ${fillOrDots(v('secondPartyName'), 22)} ${secondRel} ${fillOrDots(v('secondPartyFather'), 20)}, MOTHER: ${fillOrDots(v('secondPartyMother'), 20)}, OF ${fillOrDots(v('secondPartyAddress'), 34)} by sound and written notice dated ${fillOrDots(v('noticeDate'), 12)}, Divorce Date ${fillOrDots(v('divorceDate'), 12)}, and registered in my office on ${fillOrDots(v('registeredDate'), 12)}, Serial No. ${fillOrDots(v('serialNo'), 8)}, Book No. ${fillOrDots(v('bookNo'), 8)}, Page No. ${fillOrDots(v('pageNo'), 8)}, in the year of ${fillOrDots(v('regYear'), 6)}.`,
          { sz: 23, after: 240 }
        ),
        pXml(`Date of issue: ${fillOrDots(v('issueDate'), 14)}                    Muslim Marriage & Divorce Registrar & Qazi`, { bold: true, sz: 21 }),
        v('registrarOfficeInfo') ? pXml(v('registrarOfficeInfo'), { right: true, sz: 20 }) : '',
      ].join('\n'),
    };
  }

  // Gazette Form D 1, Form G 1, and Form 1605-B structured Word tables
  const fields = form.seed.customFields ?? [];
  const rowsXml = fields
    .map((f) => {
      const val = v(f.key) || ' ';
      return `<w:tr><w:tc><w:tcPr><w:tcW w:w="4000" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F8FAFC"/></w:tcPr>${pXml(f.labelBn, { bold: true, sz: 20 })}</w:tc><w:tc><w:tcPr><w:tcW w:w="5600" w:type="dxa"/></w:tcPr>${pXml(val, { sz: 21 })}</w:tc></w:tr>`;
    })
    .join('\n');

  const isGazette =
    form.templateVariant === 'marriage-certificate-d1' ||
    form.templateVariant === 'divorce-certificate-g1';

  return {
    pageCount: form.templateVariant === 'talak-tafweez-1605b' ? 2 : 1,
    bodyXml: [
      isGazette
        ? pXml('বাংলাদেশ গেজেট, অতিরিক্ত, এপ্রিল ৭, ২০২৫', { center: true, bold: true, sz: 22, after: 40 })
        : pXml('বাংলাদেশ ফরম নং ১৬০৫ বি', { bold: true, sz: 22, after: 40 }),
      pXml(form.bengaliTitle, { center: true, bold: true, sz: 28, after: 60 }),
      pXml(form.authority, { center: true, sz: 20, after: 140 }),
      `<w:tbl><w:tblPr><w:tblW w:w="9600" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="6" w:space="0" w:color="0F172A"/><w:left w:val="single" w:sz="6" w:space="0" w:color="0F172A"/><w:bottom w:val="single" w:sz="6" w:space="0" w:color="0F172A"/><w:right w:val="single" w:sz="6" w:space="0" w:color="0F172A"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="334155"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="334155"/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="4000"/><w:gridCol w:w="5600"/></w:tblGrid>${rowsXml}</w:tbl>`,
      pXml('স্বাক্ষর ও সীল (নিকাহ রেজিস্ট্রার / সংশ্লিষ্ট কর্তৃপক্ষ): ....................................', { before: 260, right: true, sz: 20 }),
    ].join('\n'),
  };
}

export async function exportMarriageDivorceDocx(
  form: FormDefinition,
  values: UniversalFormValues,
  mode: 'filled' | 'blank',
  onProgress?: PdfExportProgressCallback
): Promise<UniversalExportResult> {
  onProgress?.(1, 2, 'আসল ফরমের Word (.docx) ফাইল প্রস্তুত হচ্ছে...');
  const { bodyXml, pageCount } = buildMarriageDivorceDocxBody(form, values, mode);

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${bodyXml}
    ${pXml('Form Prepared by VibeDesk.si', { center: true, before: 240, sz: 17 })}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900"/>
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
  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
  const suffix = mode === 'blank' ? 'blank' : 'filled';
  return {
    blob,
    filename: `${form.slug}-${suffix}-vibedesk.docx`,
    sizeBytes: blob.size,
    pageCount,
  };
}
