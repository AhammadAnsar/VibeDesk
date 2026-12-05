/**
 * Passport Portrait Photo Cropper & Preview (`35:45` aspect ratio)
 *
 * Enforces ONE consistent portrait aspect ratio (`35:45`, default school-print
 * physical spec 35 mm × 45 mm — configurable) across:
 * - Empty placeholder box
 * - Interactive cropper (zoom + horizontal/vertical pan)
 * - In-form preview thumbnail
 * - Exported JPEG data URL embedded into Page 1 and Page 5 slip frames
 *
 * Facial proportions are always preserved (uniform scale, zero stretching).
 */

import React, { useEffect, useRef, useState } from 'react';
import { Camera, Crop, Trash2, ZoomIn, ZoomOut, Move, Check, X } from 'lucide-react';

export interface PassportPhotoSpecMm {
  widthMm: number;
  heightMm: number;
}

export const DEFAULT_PASSPORT_PHOTO_SPEC_MM: PassportPhotoSpecMm = {
  widthMm: 35,
  heightMm: 45,
};

export interface PassportPhotoCropperProps {
  locale: 'bn' | 'en';
  valueDataUrl: string;
  onChange: (dataUrl: string) => void;
  specMm?: PassportPhotoSpecMm;
}

const OUTPUT_WIDTH_PX = 700;
const OUTPUT_HEIGHT_PX = 900; // Exact 35:45 ratio (700 / 900 = 35 / 45)

export const PassportPhotoCropper: React.FC<PassportPhotoCropperProps> = ({
  locale,
  valueDataUrl,
  onChange,
  specMm = DEFAULT_PASSPORT_PHOTO_SPEC_MM,
}) => {
  const isBn = locale === 'bn';
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [sourceImageUrl, setSourceImageUrl] = useState<string | null>(null);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0); // -1..1 normalized pan
  const [offsetY, setOffsetY] = useState(0); // -1..1 normalized pan
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const aspectRatio = specMm.widthMm / specMm.heightMm;

  const drawCropToCanvas = (
    canvas: HTMLCanvasElement,
    img: HTMLImageElement,
    z: number,
    ox: number,
    oy: number
  ) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cw = canvas.width;
    const ch = canvas.height;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, cw, ch);

    // Cover-fit scale preserves exact facial proportions (never stretches X vs Y!)
    const baseScale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const scale = baseScale * z;
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;

    const maxPanX = Math.max(0, (drawW - cw) / 2);
    const maxPanY = Math.max(0, (drawH - ch) / 2);

    const dx = (cw - drawW) / 2 + ox * maxPanX;
    const dy = (ch - drawH) / 2 + oy * maxPanY;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, dx, dy, drawW, drawH);
  };

  useEffect(() => {
    if (!sourceImg || !previewCanvasRef.current) return;
    drawCropToCanvas(previewCanvasRef.current, sourceImg, zoom, offsetX, offsetY);
  }, [sourceImg, zoom, offsetX, offsetY]);

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg(
        isBn
          ? 'অনুগ্রহ করে JPG বা PNG ছবি নির্বাচন করুন।'
          : 'Please select a valid JPG or PNG image file.'
      );
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg(
        isBn
          ? 'ছবির ফাইল ১০ মেগাবাইটের কম হতে হবে।'
          : 'Image file must be under 10 MB.'
      );
      return;
    }
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      const url = typeof reader.result === 'string' ? reader.result : '';
      if (!url) return;
      const img = new Image();
      img.onload = () => {
        setSourceImageUrl(url);
        setSourceImg(img);
        setZoom(1);
        setOffsetX(0);
        setOffsetY(0);
      };
      img.onerror = () => {
        setErrorMsg(isBn ? 'ছবিটি পড়া যায়নি।' : 'Could not load the selected image.');
      };
      img.src = url;
    };
    reader.readAsDataURL(file);
  };

  const applyCrop = () => {
    if (!sourceImg) return;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = OUTPUT_WIDTH_PX;
    outCanvas.height = Math.round(OUTPUT_WIDTH_PX / aspectRatio); // 900 for 35:45
    drawCropToCanvas(outCanvas, sourceImg, zoom, offsetX, offsetY);
    const dataUrl = outCanvas.toDataURL('image/jpeg', 0.92);
    onChange(dataUrl);
    setSourceImageUrl(null);
    setSourceImg(null);
  };

  const cancelCrop = () => {
    setSourceImageUrl(null);
    setSourceImg(null);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-col sm:flex-row items-start gap-4">
        {/* Strict 35:45 Portrait Placeholder / Preview */}
        <div
          className="relative w-28 sm:w-32 shrink-0 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 overflow-hidden flex items-center justify-center"
          style={{ aspectRatio: `${specMm.widthMm} / ${specMm.heightMm}` }}
        >
          {valueDataUrl ? (
            <img
              src={valueDataUrl}
              alt={isBn ? 'আবেদনকারীর পাসপোর্ট ছবি' : 'Applicant passport photo'}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center px-2 py-3 text-slate-400">
              <Camera className="w-6 h-6 mx-auto mb-1" />
              <div className="text-[11px] font-semibold leading-tight text-slate-500">
                {isBn ? 'পাসপোর্ট ছবি' : 'Passport Photo'}
              </div>
              <div className="text-[10px] mt-0.5 tabular-nums">
                {specMm.widthMm}×{specMm.heightMm} mm
              </div>
            </div>
          )}
        </div>

        {/* Actions & guidance */}
        <div className="flex-1 space-y-2">
          <div className="text-xs font-semibold text-slate-800">
            {isBn ? 'আবেদনকারীর ছবি (পাসপোর্ট পোর্ট্রেট)' : 'Applicant Photo (Passport Portrait)'}
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            {isBn
              ? `অনুপাত ${specMm.widthMm}:${specMm.heightMm} (${specMm.widthMm}×${specMm.heightMm} মিমি প্রিন্ট মান)। ছবি আপলোড করে জুম ও অবস্থান ঠিক করলে পৃষ্ঠা ১ ও পৃষ্ঠা ৫-এর প্রবেশপত্র/নিশ্চিতকরণ পত্রে একই আনুপাতিক মাপে বসবে।`
              : `Locked ${specMm.widthMm}:${specMm.heightMm} portrait ratio (${specMm.widthMm}×${specMm.heightMm} mm print default). Crop & position once — fits proportionally on Page 1 and Page 5 slip frames without stretching.`}
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              handleFileSelected(e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg bg-[#075F53] text-white text-xs font-semibold hover:bg-[#064c42]"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>
                {valueDataUrl
                  ? isBn
                    ? 'ছবি পরিবর্তন ও ক্রপ'
                    : 'Replace & Crop'
                  : isBn
                    ? 'ছবি আপলোড করুন'
                    : 'Upload Photo'}
              </span>
            </button>

            {valueDataUrl && (
              <button
                type="button"
                onClick={() => {
                  const img = new Image();
                  img.onload = () => {
                    setSourceImageUrl(valueDataUrl);
                    setSourceImg(img);
                    setZoom(1);
                    setOffsetX(0);
                    setOffsetY(0);
                  };
                  img.src = valueDataUrl;
                }}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Crop className="w-3.5 h-3.5" />
                <span>{isBn ? 'আবার ক্রপ' : 'Re-crop'}</span>
              </button>
            )}

            {valueDataUrl && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg border border-red-200 bg-white text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isBn ? 'মুছুন' : 'Remove'}</span>
              </button>
            )}
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs font-medium text-red-700">
              {errorMsg}
            </p>
          )}
        </div>
      </div>

      {/* Inline Interactive Portrait Cropper (works cleanly on mobile and desktop) */}
      {sourceImageUrl && sourceImg && (
        <div className="rounded-xl border border-[#075F53]/30 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Crop className="w-4 h-4 text-[#075F53]" />
              <span>
                {isBn
                  ? `ছবি ক্রপ ও পজিশন (${specMm.widthMm}×${specMm.heightMm} মিমি)`
                  : `Crop & Position Photo (${specMm.widthMm}×${specMm.heightMm} mm)`}
              </span>
            </h4>
            <button
              type="button"
              onClick={cancelCrop}
              aria-label={isBn ? 'ক্রপ বাতিল' : 'Cancel crop'}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div
              className="w-44 shrink-0 rounded-lg border-2 border-[#075F53] overflow-hidden bg-slate-100"
              style={{ aspectRatio: `${specMm.widthMm} / ${specMm.heightMm}` }}
            >
              <canvas
                ref={previewCanvasRef}
                width={280}
                height={360}
                className="w-full h-full block"
              />
            </div>

            <div className="flex-1 w-full space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1">
                  <span className="inline-flex items-center gap-1">
                    <ZoomIn className="w-3.5 h-3.5" />
                    {isBn ? 'জুম' : 'Zoom'}
                  </span>
                  <span className="tabular-nums">{Math.round(zoom * 100)}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <ZoomOut className="w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="range"
                    min={1}
                    max={2.6}
                    step={0.05}
                    value={zoom}
                    aria-label={isBn ? 'ছবির জুম' : 'Photo zoom'}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full accent-[#075F53]"
                  />
                  <ZoomIn className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1">
                  <span className="inline-flex items-center gap-1">
                    <Move className="w-3.5 h-3.5" />
                    {isBn ? 'ডানে-বামে অবস্থান' : 'Horizontal Position'}
                  </span>
                </div>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.02}
                  value={offsetX}
                  aria-label={isBn ? 'ডানে-বামে অবস্থান' : 'Horizontal position'}
                  onChange={(e) => setOffsetX(Number(e.target.value))}
                  className="w-full accent-[#075F53]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1">
                  <span className="inline-flex items-center gap-1">
                    <Move className="w-3.5 h-3.5" />
                    {isBn ? 'উপরে-নিচে অবস্থান' : 'Vertical Position'}
                  </span>
                </div>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.02}
                  value={offsetY}
                  aria-label={isBn ? 'উপরে-নিচে অবস্থান' : 'Vertical position'}
                  onChange={(e) => setOffsetY(Number(e.target.value))}
                  className="w-full accent-[#075F53]"
                />
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={applyCrop}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-lg bg-[#075F53] text-white text-xs font-semibold hover:bg-[#064c42]"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isBn ? 'ক্রপ সংরক্ষণ করুন' : 'Save Cropped Photo'}</span>
                </button>
                <button
                  type="button"
                  onClick={cancelCrop}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <span>{isBn ? 'বাতিল' : 'Cancel'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
