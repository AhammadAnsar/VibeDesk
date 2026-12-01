import React, { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, Printer } from 'lucide-react';
import { UpobrittiFormData } from '../../data/upobrittiSchema';
import {
  UpobrittiVectorPage,
  A4_LOGICAL_WIDTH,
  A4_LOGICAL_HEIGHT,
} from './UpobrittiVectorDocument';

interface PdfPageLivePreviewProps {
  pageIndex: number; // 0..4
  onChangePage: (pageIndex: number) => void;
  data: UpobrittiFormData;
  onPrint?: () => void;
}

export function PdfPageLivePreview({
  pageIndex,
  onChangePage,
  data,
  onPrint,
}: PdfPageLivePreviewProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(560);
  const [zoom, setZoom] = useState<'fit' | 'zoom'>('fit');

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateWidth = () => {
      const w = el.clientWidth;
      if (w > 0) {
        setContainerWidth(Math.max(240, w - 24));
      }
    };

    updateWidth();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateWidth);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const scale = zoom === 'fit' ? Math.min(1, containerWidth / A4_LOGICAL_WIDTH) : 1;
  const scaledWidth = Math.round(A4_LOGICAL_WIDTH * scale);
  const scaledHeight = Math.round(A4_LOGICAL_HEIGHT * scale);

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden flex flex-col">
      {/* Preview Toolbar (>= 44px hitboxes on mobile) */}
      <div className="px-3 sm:px-4 py-2.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 overflow-x-auto max-w-full">
          {[0, 1, 2, 3, 4].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onChangePage(idx)}
              className={`min-h-[38px] sm:min-h-[32px] px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                pageIndex === idx
                  ? 'bg-[#4F46E5] text-white'
                  : 'text-[#64748B] hover:text-[#0F172A] hover:bg-white'
              }`}
            >
              Page {idx + 1}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onPrint && (
            <button
              type="button"
              onClick={onPrint}
              className="inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-[32px] px-2.5 py-1 text-xs font-semibold bg-white text-[#0F172A] hover:bg-[#E2E8F0]/40 border border-[#E2E8F0] rounded-lg transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-[#4F46E5]" />
              <span>Print</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setZoom((z) => (z === 'fit' ? 'zoom' : 'fit'))}
            aria-label={zoom === 'fit' ? 'Zoom in preview' : 'Fit preview to width'}
            className="inline-flex items-center gap-1 min-h-[38px] sm:min-h-[32px] px-2.5 py-1 text-xs font-medium bg-white text-[#0F172A] border border-[#E2E8F0] rounded-lg"
          >
            {zoom === 'fit' ? (
              <>
                <ZoomIn className="w-3.5 h-3.5" />
                <span>Zoom</span>
              </>
            ) : (
              <>
                <ZoomOut className="w-3.5 h-3.5" />
                <span>Fit</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Crisp Pure-Vector A4 Preview Viewport */}
      <div
        ref={viewportRef}
        className={`relative bg-[#E2E8F0]/45 p-3 sm:p-4 ${
          zoom === 'zoom'
            ? 'max-h-[780px] overflow-auto'
            : 'overflow-visible'
        }`}
      >
        <div
          data-testid="upobritti-preview-sheet"
          style={{
            width: `${scaledWidth}px`,
            height: `${scaledHeight}px`,
          }}
          className="relative mx-auto shadow-xs bg-white"
        >
          <div
            style={{
              width: `${A4_LOGICAL_WIDTH}px`,
              height: `${A4_LOGICAL_HEIGHT}px`,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            <UpobrittiVectorPage pageIndex={pageIndex} data={data} />
          </div>
        </div>
      </div>

      <div className="px-4 py-2 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between text-[11px] text-[#64748B]">
        <span>
          {pageIndex === 4
            ? 'Page 5 (Official Mandatory Guidelines) · Vector A4'
            : `Crisp Vector Form Replica · Page ${pageIndex + 1} of 5`}
        </span>
        <span className="font-mono tabular-nums">300-DPI Print Ready</span>
      </div>
    </div>
  );
}
