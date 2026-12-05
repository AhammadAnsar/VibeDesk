import React, { useState, useEffect, useRef } from 'react';
import {
  Upload,
  Download,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Image as ImageIcon,
  Copy,
  Check,
} from 'lucide-react';
import { ToolDefinition } from '../../data/toolRegistry';
import { useSiteLocale } from '../../context/LocaleContext';

interface ImageToolRunnerProps {
  tool: ToolDefinition;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`;
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): string {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

export function ImageToolRunner({ tool }: ImageToolRunnerProps) {
  const { locale } = useSiteLocale();
  const bn = locale === 'bn';

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [naturalWidth, setNaturalWidth] = useState<number>(0);
  const [naturalHeight, setNaturalHeight] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [previewCompare, setPreviewCompare] = useState<'processed' | 'original'>('processed');

  // Output state
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputSize, setOutputSize] = useState<number>(0);
  const [outputWidth, setOutputWidth] = useState<number>(0);
  const [outputHeight, setOutputHeight] = useState<number>(0);

  // Settings
  const [quality, setQuality] = useState<number>(78);
  const [outputFormat, setOutputFormat] = useState<'image/jpeg' | 'image/webp' | 'image/png'>(
    tool.id === 'convert-image' ? 'image/webp' : 'image/jpeg'
  );
  const [targetWidth, setTargetWidth] = useState<number>(0);
  const [targetHeight, setTargetHeight] = useState<number>(0);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [resizeFitMode, setResizeFitMode] = useState<'crop' | 'pad' | 'stretch'>('crop');
  const [targetMaxKb, setTargetMaxKb] = useState<number>(0);
  const [activeJobPreset, setActiveJobPreset] = useState<string>('custom');
  const [achievedQualityPct, setAchievedQualityPct] = useState<number>(78);
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [cropPreset, setCropPreset] = useState<'none' | '1:1' | '16:9' | '4:3'>('none');

  // Color Picker state
  const [sampledColor, setSampledColor] = useState<{
    hex: string;
    rgb: string;
    hsl: string;
    x: number;
    y: number;
  }>({
    hex: '#075F53',
    rgb: 'rgb(7, 95, 83)',
    hsl: 'hsl(172, 86%, 20%)',
    x: 0,
    y: 0,
  });
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const inspectorCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setSourceFile(null);
    setSourceUrl(null);
    setOutputUrl(null);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setCropPreset('none');
    setPreviewCompare('processed');
    setOutputFormat(tool.id === 'convert-image' ? 'image/webp' : 'image/jpeg');
  }, [tool.id]);

  const loadSelectedImage = (file: File) => {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setSourceFile(file);
      setSourceUrl(url);
      setNaturalWidth(img.naturalWidth);
      setNaturalHeight(img.naturalHeight);
      setTargetWidth(img.naturalWidth);
      setTargetHeight(img.naturalHeight);
      setPreviewCompare('processed');

      if (tool.id === 'image-inspector-color-picker' && inspectorCanvasRef.current) {
        const c = inspectorCanvasRef.current;
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        const pixel = ctx.getImageData(
          Math.floor(img.naturalWidth / 2),
          Math.floor(img.naturalHeight / 2),
          1,
          1
        ).data;
        setSampledColor({
          hex: rgbToHex(pixel[0], pixel[1], pixel[2]),
          rgb: `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`,
          hsl: rgbToHsl(pixel[0], pixel[1], pixel[2]),
          x: Math.floor(img.naturalWidth / 2),
          y: Math.floor(img.naturalHeight / 2),
        });
      }
    };
    img.src = url;
  };

  const handleLoadSampleArtwork = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext('2d')!;

    // Calm paper & deep-teal architectural sample composition
    const grad = ctx.createLinearGradient(0, 0, 1200, 800);
    grad.addColorStop(0, '#075F53');
    grad.addColorStop(0.55, '#2E6F95');
    grad.addColorStop(1, '#182B29');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 800);

    // Muted terracotta & maize geometric highlights
    ctx.fillStyle = '#B85D3B';
    ctx.beginPath();
    ctx.arc(920, 240, 140, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#C9922E';
    ctx.fillRect(140, 150, 260, 260);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(80, 520, 1040, 200);

    ctx.fillStyle = '#182B29';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText('VibeDesk Sample Image', 120, 605);
    ctx.fillStyle = '#435652';
    ctx.font = '26px sans-serif';
    ctx.fillText('1200 x 800 px · Local Browser Canvas', 120, 660);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          const sample = new File([blob], 'vibedesk-sample.png', { type: 'image/png' });
          loadSelectedImage(sample);
        }
      },
      'image/png'
    );
  };

  useEffect(() => {
    if (!sourceUrl || !naturalWidth || !naturalHeight || tool.id === 'image-inspector-color-picker') {
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.onload = async () => {
      if (cancelled) return;
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;

      if (tool.id === 'crop-rotate-image' && cropPreset !== 'none') {
        const [rw, rh] = cropPreset.split(':').map(Number);
        const targetRatio = rw / rh;
        const currentRatio = sw / sh;
        if (currentRatio > targetRatio) {
          sw = Math.round(sh * targetRatio);
          sx = Math.round((img.naturalWidth - sw) / 2);
        } else {
          sh = Math.round(sw / targetRatio);
          sy = Math.round((img.naturalHeight - sh) / 2);
        }
      }

      const destW = tool.id === 'resize-image' && targetWidth > 0 ? targetWidth : sw;
      const destH = tool.id === 'resize-image' && targetHeight > 0 ? targetHeight : sh;

      const isRotated90 = rotation % 180 !== 0;
      const canvas = document.createElement('canvas');
      canvas.width = isRotated90 ? destH : destW;
      canvas.height = isRotated90 ? destW : destH;

      const ctx = canvas.getContext('2d')!;
      if (outputFormat === 'image/jpeg' || (tool.id === 'resize-image' && resizeFitMode === 'pad')) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

      if (tool.id === 'resize-image' && !lockAspect) {
        if (resizeFitMode === 'crop') {
          const targetRatio = destW / destH;
          const srcRatio = sw / sh;
          let cropW = sw;
          let cropH = sh;
          let cropX = sx;
          let cropY = sy;
          if (srcRatio > targetRatio) {
            cropW = Math.round(sh * targetRatio);
            cropX = sx + Math.round((sw - cropW) / 2);
          } else {
            cropH = Math.round(sw / targetRatio);
            cropY = sy + Math.round((sh - cropH) / 2);
          }
          ctx.drawImage(img, cropX, cropY, cropW, cropH, -destW / 2, -destH / 2, destW, destH);
        } else if (resizeFitMode === 'pad') {
          const scale = Math.min(destW / sw, destH / sh);
          const drawW = Math.round(sw * scale);
          const drawH = Math.round(sh * scale);
          ctx.drawImage(img, sx, sy, sw, sh, -drawW / 2, -drawH / 2, drawW, drawH);
        } else {
          ctx.drawImage(img, sx, sy, sw, sh, -destW / 2, -destH / 2, destW, destH);
        }
      } else {
        ctx.drawImage(img, sx, sy, sw, sh, -destW / 2, -destH / 2, destW, destH);
      }
      ctx.restore();

      const encodeAtQuality = (qNormalized: number): Promise<Blob | null> =>
        new Promise((resolve) =>
          canvas.toBlob(
            (b) => resolve(b),
            outputFormat,
            outputFormat === 'image/png' ? undefined : qNormalized
          )
        );

      let chosenBlob: Blob | null = null;
      let usedQualityPct = quality;

      if (targetMaxKb > 0 && outputFormat !== 'image/png') {
        const targetBytes = targetMaxKb * 1000;
        let low = 0.08;
        let high = 0.94;
        let bestUnderTarget: { blob: Blob; q: number } | null = null;
        let smallestBlob: { blob: Blob; q: number } | null = null;

        for (let step = 0; step < 7; step++) {
          const mid = (low + high) / 2;
          const candidate = await encodeAtQuality(mid);
          if (!candidate) break;
          if (!smallestBlob || candidate.size < smallestBlob.blob.size) {
            smallestBlob = { blob: candidate, q: mid };
          }
          if (candidate.size <= targetBytes) {
            bestUnderTarget = { blob: candidate, q: mid };
            low = mid;
          } else {
            high = mid;
          }
        }
        if (bestUnderTarget) {
          chosenBlob = bestUnderTarget.blob;
          usedQualityPct = Math.round(bestUnderTarget.q * 100);
        } else if (smallestBlob) {
          chosenBlob = smallestBlob.blob;
          usedQualityPct = Math.round(smallestBlob.q * 100);
        }
      } else {
        chosenBlob = await encodeAtQuality(quality / 100);
        usedQualityPct = quality;
      }

      if (cancelled || !chosenBlob) return;
      setAchievedQualityPct(usedQualityPct);
      setOutputUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(chosenBlob!);
      });
      setOutputSize(chosenBlob.size);
      setOutputWidth(canvas.width);
      setOutputHeight(canvas.height);
    };
    img.src = sourceUrl;

    return () => {
      cancelled = true;
    };
  }, [
    sourceUrl,
    naturalWidth,
    naturalHeight,
    quality,
    outputFormat,
    targetWidth,
    targetHeight,
    lockAspect,
    resizeFitMode,
    targetMaxKb,
    rotation,
    flipH,
    flipV,
    cropPreset,
    tool.id,
  ]);

  const handleCanvasSampleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = inspectorCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = Math.max(0, Math.min(canvas.width - 1, Math.floor((e.clientX - rect.left) * scaleX)));
    const y = Math.max(0, Math.min(canvas.height - 1, Math.floor((e.clientY - rect.top) * scaleY)));
    const ctx = canvas.getContext('2d')!;
    const pixel = ctx.getImageData(x, y, 1, 1).data;
    setSampledColor({
      hex: rgbToHex(pixel[0], pixel[1], pixel[2]),
      rgb: `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`,
      hsl: rgbToHsl(pixel[0], pixel[1], pixel[2]),
      x,
      y,
    });
  };

  const copyColorValue = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedToken(val);
    setTimeout(() => setCopiedToken(null), 1500);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f && f.type.startsWith('image/')) {
      loadSelectedImage(f);
    }
  };

  const ext =
    outputFormat === 'image/png' ? 'png' : outputFormat === 'image/webp' ? 'webp' : 'jpg';
  const savingsPercent =
    sourceFile && outputSize > 0
      ? Math.round(((sourceFile.size - outputSize) / sourceFile.size) * 100)
      : 0;

  return (
    <div className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-5 sm:p-7">
      {!sourceFile ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-7 sm:p-10 text-center transition-colors ${
            isDragging
              ? 'border-[#075F53] bg-[#EDF5F3]'
              : 'border-[#C7D3D0] bg-[#F5F7F6]/60 hover:border-[#075F53]/60'
          }`}
        >
          <div className="w-12 h-12 rounded-xl bg-[#FFFFFF] border border-[#E3EAE8] text-[#075F53] flex items-center justify-center mx-auto mb-3">
            <Upload className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-[#182B29]">
            {bn
              ? 'JPG, PNG বা WebP ছবি বেছে নিন, অথবা এখানে ছেড়ে দিন'
              : 'Choose a JPG, PNG, or WebP image, or drop it here'}
          </h2>
          <p className="text-sm text-[#435652] mt-1">
            {bn
              ? 'সব কাজ সরাসরি আপনার ব্রাউজারে হবে — ছবি সার্ভারে পাঠানো হয় না।'
              : 'Processed locally in your browser with live size comparison.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <label className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 text-base font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]">
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>{bn ? 'ছবি বেছে নিন' : 'Choose Image'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) loadSelectedImage(f);
                }}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={handleLoadSampleArtwork}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#182B29] bg-[#FFFFFF] hover:bg-[#EDF5F3] border border-[#C7D3D0] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <ImageIcon className="w-4 h-4 text-[#075F53]" aria-hidden="true" />
              <span>{bn ? 'নমুনা ছবি দিয়ে দেখুন' : 'Try sample image'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Top File Meta Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E3EAE8]">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-[#182B29] truncate">{sourceFile.name}</h2>
              <p className="text-sm text-[#435652] tabular-nums">
                {bn ? 'মূল ছবি:' : 'Original:'} {naturalWidth} × {naturalHeight} px ·{' '}
                {formatBytes(sourceFile.size)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSourceFile(null);
                setSourceUrl(null);
                setOutputUrl(null);
              }}
              className="px-3.5 py-2 text-sm font-semibold text-[#182B29] bg-[#FFFFFF] hover:bg-[#F5F7F6] border border-[#C7D3D0] rounded-lg min-h-[40px]"
            >
              {bn ? 'অন্য ছবি নিন' : 'Change image'}
            </button>
          </div>

          {tool.id === 'image-inspector-color-picker' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Primary Image Canvas Surface */}
              <div className="lg:col-span-7 space-y-2">
                <p className="text-sm text-[#435652]">
                  {bn
                    ? 'যেকোনো পিক্সেলের রঙের কোড দেখতে ছবির ওপর ক্লিক করুন:'
                    : 'Click anywhere on the image to sample pixel color values:'}
                </p>
                <div className="border border-[#C7D3D0] rounded-xl overflow-hidden bg-[#F5F7F6] flex items-center justify-center p-3">
                  <canvas
                    ref={inspectorCanvasRef}
                    onClick={handleCanvasSampleClick}
                    className="max-h-[460px] max-w-full w-auto cursor-crosshair rounded-lg"
                  />
                </div>
              </div>

              {/* Controls / Sampled Readings Beside Canvas on Desktop, Below on Mobile */}
              <div className="lg:col-span-5 space-y-4">
                <div className="p-4 rounded-xl bg-[#F5F7F6] border border-[#E3EAE8] space-y-3">
                  <h3 className="text-sm font-semibold text-[#182B29]">
                    {bn ? 'নির্বাচিত পিক্সেলের রং' : 'Sampled pixel color'}
                  </h3>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-lg border border-[#C7D3D0] shrink-0"
                      style={{ backgroundColor: sampledColor.hex }}
                    />
                    <div className="text-sm text-[#435652] tabular-nums">
                      X {sampledColor.x}, Y {sampledColor.y}
                    </div>
                  </div>

                  {[
                    { label: 'HEX', val: sampledColor.hex },
                    { label: 'RGB', val: sampledColor.rgb },
                    { label: 'HSL', val: sampledColor.hsl },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-2 px-3 py-2 bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg"
                    >
                      <span className="text-sm font-mono text-[#182B29]">{row.val}</span>
                      <button
                        type="button"
                        onClick={() => copyColorValue(row.val)}
                        aria-label={`Copy ${row.label} color`}
                        className="text-xs font-semibold text-[#075F53] hover:underline inline-flex items-center gap-1 min-h-[32px] px-2"
                      >
                        {copiedToken === row.val ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#075F53]" />
                            <span>{bn ? 'কপি হয়েছে' : 'Copied'}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{bn ? 'কপি' : 'Copy'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-[#F5F7F6] border border-[#E3EAE8] space-y-2 text-sm">
                  <h3 className="font-semibold text-[#182B29]">
                    {bn ? 'ছবির তথ্য' : 'Image details'}
                  </h3>
                  <div className="flex justify-between text-[#435652] tabular-nums">
                    <span>{bn ? 'মাপ' : 'Dimensions'}</span>
                    <span className="font-mono text-[#182B29]">
                      {naturalWidth} × {naturalHeight} px
                    </span>
                  </div>
                  <div className="flex justify-between text-[#435652] tabular-nums">
                    <span>{bn ? 'মেগাপিক্সেল' : 'Megapixels'}</span>
                    <span className="font-mono text-[#182B29]">
                      {((naturalWidth * naturalHeight) / 1e6).toFixed(2)} MP
                    </span>
                  </div>
                  <div className="flex justify-between text-[#435652] tabular-nums">
                    <span>{bn ? 'ফাইল সাইজ' : 'File size'}</span>
                    <span className="font-mono text-[#182B29]">{formatBytes(sourceFile.size)}</span>
                  </div>
                  <div className="flex justify-between text-[#435652]">
                    <span>{bn ? 'ধরন' : 'MIME type'}</span>
                    <span className="font-mono text-[#182B29]">{sourceFile.type || 'image/*'}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Primary Image Canvas (left on desktop, top on mobile) + Settings Panel (right on desktop, below on mobile) */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Live Image Preview Canvas */}
              <div className="lg:col-span-7 space-y-3">
                <div className="rounded-xl border border-[#C7D3D0] bg-[#F5F7F6] overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#FFFFFF] border-b border-[#E3EAE8]">
                    <div className="inline-flex rounded-lg border border-[#C7D3D0] overflow-hidden text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => setPreviewCompare('processed')}
                        aria-pressed={previewCompare === 'processed'}
                        className={`px-3 py-1.5 min-h-[34px] transition-colors ${
                          previewCompare === 'processed'
                            ? 'bg-[#075F53] text-[#FFFFFF]'
                            : 'bg-[#FFFFFF] text-[#182B29] hover:bg-[#F5F7F6]'
                        }`}
                      >
                        {bn ? `আউটপুট (${ext.toUpperCase()})` : `Processed (${ext.toUpperCase()})`}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewCompare('original')}
                        aria-pressed={previewCompare === 'original'}
                        className={`px-3 py-1.5 min-h-[34px] border-l border-[#C7D3D0] transition-colors ${
                          previewCompare === 'original'
                            ? 'bg-[#075F53] text-[#FFFFFF]'
                            : 'bg-[#FFFFFF] text-[#182B29] hover:bg-[#F5F7F6]'
                        }`}
                      >
                        {bn ? 'মূল ছবি' : 'Original'}
                      </button>
                    </div>

                    {outputSize > 0 && (
                      <div className="text-xs sm:text-sm font-mono font-semibold text-[#182B29] tabular-nums">
                        {previewCompare === 'original' ? (
                          <span>
                            {naturalWidth} × {naturalHeight} px · {formatBytes(sourceFile.size)}
                          </span>
                        ) : (
                          <span className="text-[#075F53]">
                            {outputWidth} × {outputHeight} px · {formatBytes(outputSize)}
                            {savingsPercent > 0 ? ` (-${savingsPercent}%)` : ''}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex items-center justify-center min-h-[260px] sm:min-h-[360px]">
                    <img
                      src={previewCompare === 'original' ? sourceUrl! : outputUrl ?? sourceUrl!}
                      alt={
                        previewCompare === 'original'
                          ? bn
                            ? 'মূল ছবির প্রিভিউ'
                            : 'Original image preview'
                          : bn
                          ? 'প্রস্তুত ছবির প্রিভিউ'
                          : 'Processed image preview'
                      }
                      className="max-h-[400px] max-w-full object-contain bg-[#FFFFFF] rounded-lg border border-[#E3EAE8]"
                    />
                  </div>
                </div>

                {/* Actual Output Size Summary + Export Bar */}
                {outputUrl && (
                  <div className="p-4 rounded-xl border border-[#075F53]/35 bg-[#EDF5F3] flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5 tabular-nums">
                      <div className="text-sm font-semibold text-[#182B29]">
                        {bn ? 'ডাউনলোডের জন্য প্রস্তুত' : 'Ready to download'}
                      </div>
                      <div className="text-xs sm:text-sm text-[#435652] font-mono">
                        {outputWidth} × {outputHeight} px · {(outputSize / 1000).toFixed(1)} KB (
                        {formatBytes(outputSize)})
                        {targetMaxKb > 0
                          ? outputSize <= targetMaxKb * 1000
                            ? ` · <= ${targetMaxKb} KB (Q${achievedQualityPct}%)`
                            : ` · > ${targetMaxKb} KB`
                          : ''}
                      </div>
                    </div>
                    <a
                      href={outputUrl}
                      download={`${sourceFile.name.replace(/\.[^.]+$/, '')}-vibedesk.${ext}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {bn
                          ? `${ext.toUpperCase()} ছবি ডাউনলোড করুন`
                          : `Download ${ext.toUpperCase()}`}
                      </span>
                    </a>
                  </div>
                )}
              </div>

              {/* Settings Panel Beside Canvas on Desktop, Below on Mobile */}
              <div className="lg:col-span-5 p-4 sm:p-5 rounded-xl bg-[#F5F7F6] border border-[#E3EAE8] space-y-5">
                {tool.id === 'resize-image' && (
                  <div className="space-y-4">
                    <div>
                      <span className="block text-sm font-semibold text-[#182B29] mb-2">
                        {bn
                          ? 'বাংলাদেশ সরকারি পোর্টাল ও টেলিটক প্রিসেট'
                          : 'Bangladesh portal & Teletalk presets'}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {[
                          {
                            id: 'teletalk-photo',
                            labelEn: 'Teletalk Photo (300×300 · ≤100 KB)',
                            labelBn: 'টেলিটক ছবি (৩০০×৩০০ · ≤১০০ KB)',
                            w: 300,
                            h: 300,
                            maxKb: 100,
                            fit: 'crop' as const,
                          },
                          {
                            id: 'teletalk-sig',
                            labelEn: 'Teletalk Signature (300×80 · ≤60 KB)',
                            labelBn: 'টেলিটক স্বাক্ষর (৩০০×৮০ · ≤৬০ KB)',
                            w: 300,
                            h: 80,
                            maxKb: 60,
                            fit: 'pad' as const,
                          },
                          {
                            id: 'passport-bd',
                            labelEn: 'Passport / BDRIS (450×570 · ≤100 KB)',
                            labelBn: 'পাসপোর্ট / জন্মনিবন্ধন (৪৫০×৫৭০)',
                            w: 450,
                            h: 570,
                            maxKb: 100,
                            fit: 'crop' as const,
                          },
                          {
                            id: 'gov-attachment-scan',
                            labelEn: 'e-Mutation Scan (1200×1600 · ≤200 KB)',
                            labelBn: 'ই-নামজারি স্ক্যান (১২০০×১৬০০)',
                            w: 1200,
                            h: 1600,
                            maxKb: 200,
                            fit: 'pad' as const,
                          },
                          {
                            id: 'custom',
                            labelEn: 'Custom pixels',
                            labelBn: 'নিজের মাপ',
                            w: naturalWidth,
                            h: naturalHeight,
                            maxKb: 0,
                            fit: 'crop' as const,
                          },
                        ].map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              setActiveJobPreset(preset.id);
                              setTargetWidth(preset.w);
                              setTargetHeight(preset.h);
                              setLockAspect(preset.id === 'custom');
                              setResizeFitMode(preset.fit);
                              setTargetMaxKb(preset.maxKb);
                              if (preset.id !== 'custom') {
                                setOutputFormat('image/jpeg');
                              }
                            }}
                            className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors min-h-[38px] text-left ${
                              activeJobPreset === preset.id
                                ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                                : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0] hover:border-[#075F53]'
                            }`}
                          >
                            {bn ? preset.labelBn : preset.labelEn}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="img-width-input"
                          className="block text-sm font-semibold text-[#182B29] mb-1"
                        >
                          {bn ? 'প্রস্থ (px)' : 'Width (px)'}
                        </label>
                        <input
                          id="img-width-input"
                          type="number"
                          min={16}
                          max={8000}
                          value={targetWidth}
                          onChange={(e) => {
                            const w = Math.max(1, Number(e.target.value));
                            setActiveJobPreset('custom');
                            setTargetWidth(w);
                            if (lockAspect && naturalWidth > 0) {
                              setTargetHeight(Math.round((w * naturalHeight) / naturalWidth));
                            }
                          }}
                          className="w-full px-3 py-2 text-base bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg font-mono tabular-nums min-h-[44px]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="img-height-input"
                          className="block text-sm font-semibold text-[#182B29] mb-1"
                        >
                          {bn ? 'উচ্চতা (px)' : 'Height (px)'}
                        </label>
                        <input
                          id="img-height-input"
                          type="number"
                          min={16}
                          max={8000}
                          value={targetHeight}
                          onChange={(e) => {
                            const h = Math.max(1, Number(e.target.value));
                            setActiveJobPreset('custom');
                            setTargetHeight(h);
                            if (lockAspect && naturalHeight > 0) {
                              setTargetWidth(Math.round((h * naturalWidth) / naturalHeight));
                            }
                          }}
                          className="w-full px-3 py-2 text-base bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg font-mono tabular-nums min-h-[44px]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                      <div>
                        <label
                          htmlFor="img-fit-select"
                          className="block text-sm font-semibold text-[#182B29] mb-1"
                        >
                          {bn ? 'রেশিও ফিট মোড' : 'Aspect fit mode'}
                        </label>
                        <select
                          id="img-fit-select"
                          value={lockAspect ? 'locked' : resizeFitMode}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val === 'locked') {
                              setLockAspect(true);
                              if (naturalWidth > 0) {
                                setTargetHeight(
                                  Math.round((targetWidth * naturalHeight) / naturalWidth)
                                );
                              }
                            } else {
                              setLockAspect(false);
                              setResizeFitMode(val as 'crop' | 'pad' | 'stretch');
                            }
                          }}
                          className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[44px]"
                        >
                          <option value="crop">
                            {bn ? 'সেন্টার-ক্রপ (বিকৃতি ছাড়া)' : 'Center-crop (no stretch)'}
                          </option>
                          <option value="pad">
                            {bn ? 'সাদা প্যাডিং (স্বাক্ষরের জন্য)' : 'Fit & white pad'}
                          </option>
                          <option value="locked">
                            {bn ? 'মূল অনুপাত লক রাখুন' : 'Lock original aspect ratio'}
                          </option>
                          <option value="stretch">
                            {bn ? 'নির্দিষ্ট মাপে টেনে বসান' : 'Exact stretch to W×H'}
                          </option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        {[0.5, 0.75].map((pct) => (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => {
                              setActiveJobPreset('custom');
                              setLockAspect(true);
                              setTargetWidth(Math.round(naturalWidth * pct));
                              setTargetHeight(Math.round(naturalHeight * pct));
                            }}
                            className="flex-1 px-3 py-2 text-sm font-semibold bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg hover:border-[#075F53] min-h-[44px]"
                          >
                            {pct * 100}%
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#E3EAE8] space-y-2">
                      <span className="block text-sm font-semibold text-[#182B29]">
                        {bn ? 'সর্বোচ্চ ফাইল সাইজ লক্ষ্য' : 'Target max file size'}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { kb: 0, label: bn ? 'ম্যানুয়াল' : 'Manual' },
                          { kb: 30, label: '≤ 30 KB' },
                          { kb: 50, label: '≤ 50 KB' },
                          { kb: 60, label: '≤ 60 KB' },
                          { kb: 100, label: '≤ 100 KB' },
                          { kb: 200, label: '≤ 200 KB' },
                        ].map((opt) => (
                          <button
                            key={opt.kb}
                            type="button"
                            onClick={() => {
                              setTargetMaxKb(opt.kb);
                              if (opt.kb > 0 && outputFormat === 'image/png') {
                                setOutputFormat('image/jpeg');
                              }
                            }}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border min-h-[36px] transition-colors ${
                              targetMaxKb === opt.kb
                                ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                                : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0] hover:border-[#075F53]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {tool.id === 'crop-rotate-image' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setRotation((r) => (r + 90) % 360)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg hover:border-[#075F53] min-h-[42px]"
                      >
                        <RotateCw className="w-4 h-4 text-[#075F53]" aria-hidden="true" />
                        <span>{bn ? 'ঘোরান +৯০°' : 'Rotate +90°'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setFlipH((f) => !f)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold border rounded-lg min-h-[42px] ${
                          flipH
                            ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                            : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0]'
                        }`}
                      >
                        <FlipHorizontal className="w-4 h-4" aria-hidden="true" />
                        <span>{bn ? 'আড়াআড়ি উল্টান' : 'Flip H'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setFlipV((f) => !f)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold border rounded-lg min-h-[42px] ${
                          flipV
                            ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                            : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0]'
                        }`}
                      >
                        <FlipVertical className="w-4 h-4" aria-hidden="true" />
                        <span>{bn ? 'লম্বালম্বি উল্টান' : 'Flip V'}</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      <span className="block text-sm font-semibold text-[#182B29]">
                        {bn ? 'ক্রপ অনুপাত' : 'Crop ratio'}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {(['none', '1:1', '16:9', '4:3'] as const).map((ratio) => (
                          <button
                            key={ratio}
                            type="button"
                            onClick={() => setCropPreset(ratio)}
                            className={`px-3.5 py-2 text-sm font-semibold rounded-lg border min-h-[40px] ${
                              cropPreset === ratio
                                ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                                : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0]'
                            }`}
                          >
                            {ratio === 'none' ? (bn ? 'মূল মাপ' : 'Original') : ratio}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="img-format-select"
                    className="block text-sm font-semibold text-[#182B29] mb-1.5"
                  >
                    {bn ? 'আউটপুট ফরম্যাট' : 'Output format'}
                  </label>
                  <select
                    id="img-format-select"
                    value={outputFormat}
                    onChange={(e) =>
                      setOutputFormat(e.target.value as 'image/jpeg' | 'image/webp' | 'image/png')
                    }
                    className="w-full px-3 py-2 text-base bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[44px]"
                  >
                    <option value="image/jpeg">
                      {bn ? 'JPEG (.jpg) — ছবির জন্য উপযোগী' : 'JPEG (.jpg) — Best for photos'}
                    </option>
                    <option value="image/webp">
                      {bn ? 'WebP (.webp) — ছোট ফাইল সাইজ' : 'WebP (.webp) — Modern compression'}
                    </option>
                    <option value="image/png">
                      {bn ? 'PNG (.png) — লসলেস গ্রাফিক্স' : 'PNG (.png) — Lossless graphics'}
                    </option>
                  </select>
                </div>

                {outputFormat !== 'image/png' && (
                  <div>
                    <div className="flex items-center justify-between text-sm font-semibold text-[#182B29] mb-1.5">
                      <label htmlFor="img-quality-slider">
                        {bn ? 'কম্প্রেশন কোয়ালিটি' : 'Compression quality'}
                      </label>
                      <span className="font-mono text-[#075F53] tabular-nums">{quality}%</span>
                    </div>
                    <input
                      id="img-quality-slider"
                      type="range"
                      min={15}
                      max={95}
                      value={quality}
                      onChange={(e) => {
                        setTargetMaxKb(0);
                        setQuality(Number(e.target.value));
                      }}
                      className="w-full accent-[#075F53]"
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
