import React from 'react';
import {
  CheckCircle2,
  Download,
  Printer,
  AlertTriangle,
  X,
  Loader2,
  RotateCcw,
} from 'lucide-react';

export interface ExportOverlayState {
  status: 'idle' | 'generating' | 'ready' | 'error';
  format: 'pdf' | 'docx';
  title: string;
  currentPage: number;
  totalPages: number;
  stageLabel: string;
  filename?: string;
  sizeBytes?: number;
  blobUrl?: string;
  errorMessage?: string;
}

export const INITIAL_EXPORT_OVERLAY: ExportOverlayState = {
  status: 'idle',
  format: 'pdf',
  title: '',
  currentPage: 0,
  totalPages: 1,
  stageLabel: '',
};

interface ExportProgressOverlayProps {
  state: ExportOverlayState;
  onSaveAgain: () => void;
  onPrint?: () => void;
  onRetry?: () => void;
  onClose: () => void;
}

export function ExportProgressOverlay({
  state,
  onSaveAgain,
  onPrint,
  onRetry,
  onClose,
}: ExportProgressOverlayProps) {
  if (state.status === 'idle') return null;

  const progressPct =
    state.status === 'ready'
      ? 100
      : state.totalPages > 0
      ? Math.min(96, Math.max(10, Math.round((state.currentPage / state.totalPages) * 100)))
      : 20;

  const sizeKb = state.sizeBytes ? Math.max(1, Math.round(state.sizeBytes / 1024)) : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Document export progress"
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0F172A]/45 backdrop-blur-[2px]"
      onClick={state.status !== 'generating' ? onClose : undefined}
    >
      <div
        className="w-full sm:max-w-md bg-white border border-[#E2E8F0] rounded-t-2xl sm:rounded-2xl p-6 space-y-5 font-bengali shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#0F172A] leading-snug">
              {state.status === 'generating'
                ? state.format === 'docx'
                  ? 'Word ফাইল (.docx) তৈরি হচ্ছে...'
                  : 'ফরম PDF তৈরি হচ্ছে...'
                : state.status === 'ready'
                ? state.format === 'docx'
                  ? 'Word ফাইল ডাউনলোডের জন্য প্রস্তুত'
                  : 'আপনার PDF ফরম ডাউনলোডের জন্য প্রস্তুত'
                : 'ফাইল তৈরিতে সমস্যা হয়েছে'}
            </h2>
            {state.title && (
              <p className="text-xs text-[#64748B] mt-0.5 truncate">{state.title}</p>
            )}
          </div>

          {state.status !== 'generating' && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] rounded-lg hover:bg-[#F8FAFC] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Generating Progress */}
        {state.status === 'generating' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-2 font-semibold text-[#075F53]">
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>{state.stageLabel || 'পৃষ্ঠা সাজানো হচ্ছে...'}</span>
              </span>
              <span className="font-mono tabular-nums font-semibold text-[#0F172A]">
                {progressPct}%
              </span>
            </div>

            <div className="w-full h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#075F53] transition-all duration-200 ease-out rounded-full"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <p className="text-xs text-[#64748B] leading-relaxed">
              ফাইলটি সরাসরি আপনার ডিভাইসে তৈরি হচ্ছে। তৈরি হওয়া মাত্রই ডাউনলোড শুরু হবে—অনুগ্রহ করে ব্রাউজার বন্ধ করবেন না।
            </p>
          </div>
        )}

        {/* Ready State */}
        {state.status === 'ready' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
              <div className="min-w-0 text-xs space-y-1">
                <p className="font-bold text-[#065F46]">
                  ডাউনলোড সম্পন্ন না হলে নিচের বাটনে চাপ দিয়ে ফাইলটি সেভ করুন।
                </p>
                {state.filename && (
                  <p className="text-[#047857] font-mono tabular-nums break-all">
                    {state.filename}
                    {sizeKb ? ` · ${sizeKb} KB` : ''}
                    {state.totalPages > 1 ? ` · ${state.totalPages} Pages` : ''}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={onSaveAgain}
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 text-sm font-semibold text-white bg-[#075F53] hover:bg-[#054A41] rounded-xl transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>
                  {state.format === 'docx' ? 'Word ফাইল সেভ করুন' : 'PDF সেভ করুন'}
                </span>
              </button>

              {state.format === 'pdf' && onPrint && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onPrint();
                  }}
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 text-sm font-semibold text-[#0F172A] bg-[#F8FAFC] hover:bg-[#E2E8F0]/60 border border-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap"
                >
                  <Printer className="w-4 h-4 text-[#075F53] shrink-0" />
                  <span>প্রিন্ট করুন</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[40px] py-2 text-xs font-medium text-[#64748B] hover:text-[#0F172A] transition-colors"
            >
              ফরম এডিটিংয়ে ফিরে যান
            </button>
          </div>
        )}

        {/* Error State */}
        {state.status === 'error' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
              <div className="text-xs text-[#991B1B] space-y-1">
                <p className="font-bold">ফাইল তৈরি করা যায়নি</p>
                <p>{state.errorMessage || 'অনুগ্রহ করে আবার চেষ্টা করুন অথবা সরাসরি প্রিন্ট বাটন ব্যবহার করুন।'}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-xs font-semibold text-white bg-[#075F53] hover:bg-[#054A41] rounded-xl transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>আবার চেষ্টা করুন</span>
                </button>
              )}
              {onPrint && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onPrint();
                  }}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl"
                >
                  <Printer className="w-4 h-4 text-[#075F53]" />
                  <span>প্রিন্ট করুন</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
