import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Loader2, RefreshCw, ZoomIn, ZoomOut } from 'lucide-react';
import type { PdfOverflowWarning } from '../../utils/admissionPdfEngine';
import { toBengaliDigits } from '../../data/admissionFormSchema';

interface AdmissionPdfPreviewProps {
  pdfBytes: Uint8Array | null;
  isGenerating: boolean;
  error: string | null;
  warnings: PdfOverflowWarning[];
  pageIndex: number; // 0..4
  onChangePage: (pageIndex: number) => void;
  onJumpToField?: (fieldId: string, page: number) => void;
  onRetry?: () => void;
  locale: 'en' | 'bn';
}

const PAGE_LABELS = [
  { en: 'Page 1 · Student & Parents', bn: 'পৃষ্ঠা ১ · শিক্ষার্থী ও অভিভাবক' },
  { en: 'Page 2 · Address & Stipend', bn: 'পৃষ্ঠা ২ · ঠিকানা ও উপবৃত্তি' },
  { en: 'Page 3 · Fees, Subjects & Office', bn: 'পৃষ্ঠা ৩ · ফি, বিষয় ও অফিস' },
  { en: 'Page 4 · UID Supplementary', bn: 'পৃষ্ঠা ৪ · ইউনিক আইডি (UID)' },
  { en: 'Page 5 · Admit & Confirmation', bn: 'পৃষ্ঠা ৫ · প্রবেশপত্র ও নিশ্চায়ন' },
];

let pdfjsReadyPromise: Promise<typeof import('pdfjs-dist')> | null = null;

async function loadPdfJs() {
  if (!pdfjsReadyPromise) {
    pdfjsReadyPromise = Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ]).then(([pdfjs, workerMod]) => {
      pdfjs.GlobalWorkerOptions.workerSrc = workerMod.default;
      return pdfjs;
    });
  }
  return pdfjsReadyPromise;
}

export function AdmissionPdfPreview({
  pdfBytes,
  isGenerating,
  error,
  warnings,
  pageIndex,
  onChangePage,
  onJumpToField,
  onRetry,
  locale,
}: AdmissionPdfPreviewProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [containerWidth, setContainerWidth] = useState(540);
  const [zoomPercent, setZoomPercent] = useState<'fit' | number>('fit');
  const [renderingPage, setRenderingPage] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [pageMeta, setPageMeta] = useState<{ widthPt: number; heightPt: number; numPages: number } | null>(null);
  const [loadedDoc, setLoadedDoc] = useState<Awaited<ReturnType<Awaited<ReturnType<typeof loadPdfJs>>['getDocument']>['promise']> | null>(null);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      if (w > 0) setContainerWidth(Math.max(260, w - 24));
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const activeTaskRef = useRef<{ destroy?: () => Promise<void> } | null>(null);

  // Destroy any remaining PDF.js worker task on unmount
  useEffect(() => {
    return () => {
      try {
        activeTaskRef.current?.destroy?.().catch(() => {});
      } catch {
        // ignore unmount cleanup errors
      }
      activeTaskRef.current = null;
    };
  }, []);

  // Effect 1: Parse PDF document ONLY when generated pdfBytes change.
  // Keep previous doc alive until replacement resolves so page switches mid-regeneration never hit a destroyed transport.
  useEffect(() => {
    if (!pdfBytes) return;
    let cancelled = false;
    let pendingTask: { destroy?: () => Promise<void> } | null = null;

    setRenderError(null);
    (async () => {
      try {
        const pdfjs = await loadPdfJs();
        if (cancelled) return;
        const bytesCopy = new Uint8Array(pdfBytes);
        const loadingTask = pdfjs.getDocument({
          data: bytesCopy,
          verbosity: 0,
        });
        pendingTask = loadingTask;
        const pdfDoc = await loadingTask.promise;
        if (cancelled) {
          await loadingTask.destroy?.().catch(() => {});
          return;
        }
        const previousTask = activeTaskRef.current;
        activeTaskRef.current = loadingTask;
        setLoadedDoc(pdfDoc);
        // Defer destroying superseded task slightly so any in-flight page render finishes cleanly
        if (previousTask && previousTask !== loadingTask) {
          window.setTimeout(() => {
            try {
              previousTask.destroy?.().catch(() => {});
            } catch {
              // ignore cleanup errors
            }
          }, 500);
        }
      } catch (err) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : String(err);
          if (!msg.toLowerCase().includes('cancel')) {
            setRenderError(msg);
          }
        }
      }
    })();

    return () => {
      cancelled = true;
      if (pendingTask && pendingTask !== activeTaskRef.current) {
        try {
          pendingTask.destroy?.().catch(() => {});
        } catch {
          // ignore cleanup errors
        }
      }
    };
  }, [pdfBytes]);

  // Effect 2: Render active page into offscreen canvas, then blit atomically onto visible canvas
  useEffect(() => {
    if (!loadedDoc || !canvasRef.current) return;
    let cancelled = false;
    let activeRenderTask: { cancel?: () => void; promise: Promise<unknown> } | null = null;

    setRenderingPage(true);
    setRenderError(null);

    (async () => {
      try {
        const safePageNum = Math.min(Math.max(1, pageIndex + 1), loadedDoc.numPages);
        const page = await loadedDoc.getPage(safePageNum);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        setPageMeta({
          widthPt: Number(baseViewport.width.toFixed(2)),
          heightPt: Number(baseViewport.height.toFixed(2)),
          numPages: loadedDoc.numPages,
        });

        const cssTargetWidth =
          zoomPercent === 'fit'
            ? containerWidth
            : Math.round(baseViewport.width * 1.333 * (zoomPercent / 100));
        const cssScale = cssTargetWidth / baseViewport.width;
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        const renderViewport = page.getViewport({ scale: cssScale * dpr });

        const offscreen = document.createElement('canvas');
        offscreen.width = Math.round(renderViewport.width);
        offscreen.height = Math.round(renderViewport.height);
        const offCtx = offscreen.getContext('2d');
        if (!offCtx || cancelled) return;

        const renderTask = page.render({
          canvasContext: offCtx,
          viewport: renderViewport,
          canvas: offscreen,
        });
        activeRenderTask = renderTask;
        await renderTask.promise;

        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = offscreen.width;
        canvas.height = offscreen.height;
        canvas.style.width = `${Math.round(baseViewport.width * cssScale)}px`;
        canvas.style.height = `${Math.round(baseViewport.height * cssScale)}px`;
        ctx.drawImage(offscreen, 0, 0);

        if (!cancelled) {
          setRenderingPage(false);
        }
      } catch (err) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : String(err);
          if (!msg.toLowerCase().includes('cancel')) {
            setRenderError(msg);
          }
          setRenderingPage(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      try {
        activeRenderTask?.cancel?.();
      } catch {
        // ignore cancel errors
      }
    };
  }, [loadedDoc, pageIndex, containerWidth, zoomPercent]);

  const activeLabel = PAGE_LABELS[pageIndex] ?? PAGE_LABELS[0];

  return (
    <div
      className="bg-white border border-[#D9E2DE] rounded-xl overflow-hidden flex flex-col"
      data-testid="admission-pdf-preview"
      data-rendering={renderingPage ? 'true' : 'false'}
    >
      {/* Top Page Switcher & Zoom Toolbar */}
      <div className="px-3 py-2.5 border-b border-[#D9E2DE] bg-[#F5F7F6] flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label={locale === 'bn' ? 'পিডিএফ পৃষ্ঠা নির্বাচন' : 'Select PDF page'}
          className="grid grid-cols-5 gap-1 flex-1 min-w-[210px] max-w-[330px]"
        >
          {[0, 1, 2, 3, 4].map((idx) => {
            const active = pageIndex === idx;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                data-testid={`pdf-page-tab-${idx + 1}`}
                aria-selected={active}
                onClick={() => onChangePage(idx)}
                className={`min-h-[40px] sm:min-h-[34px] px-2 py-1 text-xs font-semibold rounded-lg transition-colors text-center whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12649A] ${
                  active
                    ? 'bg-[#075F53] text-white'
                    : 'bg-white text-[#4E5B55] hover:text-[#151B18] border border-[#D9E2DE]'
                }`}
              >
                {locale === 'bn' ? `পৃ. ${toBengaliDigits(idx + 1)}` : `P.${idx + 1}`}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1">
          {(isGenerating || renderingPage) && (
            <span className="inline-flex items-center gap-1 text-xs text-[#4E5B55] px-1">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#075F53]" />
              <span className="hidden sm:inline">
                {locale === 'bn' ? 'আপডেট হচ্ছে' : 'Rendering'}
              </span>
            </span>
          )}
          <button
            type="button"
            onClick={() =>
              setZoomPercent((z) => {
                const cur = z === 'fit' ? 100 : z;
                return Math.max(60, cur - 20);
              })
            }
            aria-label={locale === 'bn' ? 'জুম কমান' : 'Zoom out'}
            title={locale === 'bn' ? 'জুম কমান' : 'Zoom out'}
            className="inline-flex items-center justify-center min-h-[40px] min-w-[36px] sm:min-h-[34px] px-2 text-xs font-semibold bg-white text-[#151B18] border border-[#D9E2DE] rounded-lg hover:bg-[#F5F7F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12649A]"
          >
            <ZoomOut className="w-3.5 h-3.5 text-[#075F53]" />
          </button>
          <button
            type="button"
            onClick={() => setZoomPercent((z) => (z === 'fit' ? 100 : 'fit'))}
            aria-label={
              zoomPercent === 'fit'
                ? locale === 'bn'
                  ? '১০০% জুমে দেখুন'
                  : 'Switch to 100% zoom'
                : locale === 'bn'
                  ? 'পৃষ্ঠা ফিট করুন'
                  : 'Fit page to preview width'
            }
            className="inline-flex items-center justify-center min-h-[40px] sm:min-h-[34px] px-2.5 text-xs font-semibold bg-white text-[#151B18] border border-[#D9E2DE] rounded-lg hover:bg-[#F5F7F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12649A]"
          >
            {zoomPercent === 'fit'
              ? locale === 'bn'
                ? 'ফিট'
                : 'Fit'
              : `${locale === 'bn' ? toBengaliDigits(zoomPercent) : zoomPercent}%`}
          </button>
          <button
            type="button"
            onClick={() =>
              setZoomPercent((z) => {
                const cur = z === 'fit' ? 100 : z;
                return Math.min(180, cur + 20);
              })
            }
            aria-label={locale === 'bn' ? 'জুম বাড়ান' : 'Zoom in'}
            title={locale === 'bn' ? 'জুম বাড়ান' : 'Zoom in'}
            className="inline-flex items-center justify-center min-h-[40px] min-w-[36px] sm:min-h-[34px] px-2 text-xs font-semibold bg-white text-[#151B18] border border-[#D9E2DE] rounded-lg hover:bg-[#F5F7F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12649A]"
          >
            <ZoomIn className="w-3.5 h-3.5 text-[#075F53]" />
          </button>
        </div>
      </div>

      {/* Overflow warnings surfaced directly above preview */}
      {warnings.length > 0 && (
        <div
          role="alert"
          className="px-3 py-2 bg-[#FFFBEB] border-b border-[#F59E0B]/40 text-xs text-[#92400E]"
        >
          <div className="flex items-center gap-1.5 font-semibold mb-1">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>
              {locale === 'bn'
                ? `${toBengaliDigits(warnings.length)}টি ঘরে লেখা বক্সের চেয়ে বড় হয়েছে:`
                : `${warnings.length} field(s) exceed box width at minimum legible size:`}
            </span>
          </div>
          <ul className="space-y-0.5 list-disc list-inside">
            {warnings.slice(0, 4).map((w) => (
              <li key={w.manifestId}>
                <button
                  type="button"
                  onClick={() => onJumpToField?.(w.fieldId, w.page)}
                  className="underline text-left hover:text-[#78350F] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#12649A]"
                >
                  {locale === 'bn' ? w.messageBn : w.messageEn}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Exact Generated PDF Canvas Viewport */}
      <div
        ref={viewportRef}
        className={`relative bg-[#E6ECE9] p-2 sm:p-3 max-w-full ${
          zoomPercent !== 'fit' ? 'max-h-[760px] overflow-auto' : 'overflow-x-auto flex justify-center'
        }`}
      >
        {error || renderError ? (
          <div className="my-12 p-5 bg-white border border-[#D9E2DE] rounded-xl text-center max-w-sm">
            <p className="text-sm font-semibold text-[#151B18] mb-1">
              {locale === 'bn' ? 'পিডিএফ প্রিভিউ লোড করা যায়নি' : 'Could not render PDF preview'}
            </p>
            <p className="text-xs text-[#4E5B55] mb-3">{error || renderError}</p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#075F53] text-white rounded-lg"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {locale === 'bn' ? 'আবার চেষ্টা করুন' : 'Retry'}
              </button>
            )}
          </div>
        ) : (
          <div className="relative bg-white shadow-sm border border-[#CBD5D0]">
            <canvas
              ref={canvasRef}
              data-testid="admission-pdf-canvas"
              aria-label={locale === 'bn' ? activeLabel.bn : activeLabel.en}
              className="block"
            />
            {!pdfBytes && (
              <div className="w-[320px] sm:w-[440px] aspect-[595/842] flex flex-col items-center justify-center gap-2 text-[#4E5B55] bg-white">
                <Loader2 className="w-6 h-6 animate-spin text-[#075F53]" />
                <span className="text-xs">
                  {locale === 'bn'
                    ? '৫ পৃষ্ঠার ভেক্টর পিডিএফ প্রস্তুত হচ্ছে...'
                    : 'Preparing 5-page vector PDF...'}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Geometry Readout */}
      <div className="px-3 py-2 border-t border-[#D9E2DE] bg-[#F5F7F6] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4E5B55]">
        <span className="font-medium text-[#151B18]">
          {locale === 'bn' ? activeLabel.bn : activeLabel.en}
        </span>
        <span>
          {pageMeta
            ? `A4 · ${pageMeta.widthPt} × ${pageMeta.heightPt} pt · ${pageMeta.numPages} ${
                locale === 'bn' ? 'পৃষ্ঠা' : 'pages'
              }`
            : 'A4 · 595.44 × 841.68 pt · 5 pages'}
        </span>
      </div>
    </div>
  );
}
