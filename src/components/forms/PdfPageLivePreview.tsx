import React, { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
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
}

export function PdfPageLivePreview({
  pageIndex,
  onChangePage,
  data,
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
      {/* Preview Toolbar: Single row, zero horizontal scrollbar on mobile */}
      <div className="px-3 sm:px-4 py-2.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-1.5">
        <div className="grid grid-cols-5 gap-1 flex-1 max-w-[320px] font-bengali">
          {[
            { idx: 0, bn: '১', full: 'পৃষ্ঠা ১' },
            { idx: 1, bn: '২', full: 'পৃষ্ঠা ২' },
            { idx: 2, bn: '৩', full: 'পৃষ্ঠা ৩' },
            { idx: 3, bn: '৪', full: 'পৃষ্ঠা ৪' },
            { idx: 4, bn: '৫', full: 'পৃষ্ঠা ৫' },
          ].map((p) => (
            <button
              key={p.idx}
              type="button"
              onClick={() => onChangePage(p.idx)}
              className={`min-h-[38px] sm:min-h-[32px] px-1.5 sm:px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors text-center whitespace-nowrap ${
                pageIndex === p.idx
                  ? 'bg-[#4F46E5] text-white'
                  : 'text-[#64748B] hover:text-[#0F172A] bg-white/80 hover:bg-white border border-[#E2E8F0]/70'
              }`}
            >
              <span className="sm:hidden">পৃ. {p.bn}</span>
              <span className="hidden sm:inline">{p.full}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setZoom((z) => (z === 'fit' ? 'zoom' : 'fit'))}
          aria-label={zoom === 'fit' ? 'Zoom in preview' : 'Fit preview to width'}
          className="inline-flex items-center justify-center gap-1 min-h-[38px] sm:min-h-[32px] px-2.5 py-1 text-xs font-semibold bg-white text-[#0F172A] border border-[#E2E8F0] rounded-lg whitespace-nowrap shrink-0"
        >
          {zoom === 'fit' ? (
            <>
              <ZoomIn className="w-3.5 h-3.5 text-[#4F46E5]" />
              <span>Zoom</span>
            </>
          ) : (
            <>
              <ZoomOut className="w-3.5 h-3.5 text-[#4F46E5]" />
              <span>Fit</span>
            </>
          )}
        </button>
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
            ? 'পৃষ্ঠা ৫ (৫) · নির্দেশনাবলী'
            : `পৃষ্ঠা ${pageIndex + 1} / ৫ · প্রিভিউ`}
        </span>
        <span>A4 Print Ready</span>
      </div>
    </div>
  );
}
