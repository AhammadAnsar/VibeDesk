import React, { useRef, useState, useEffect } from 'react';
import { PenTool, Upload, Trash2, Check } from 'lucide-react';

interface SignatureInputProps {
  label: string;
  bengaliLabel: string;
  valueDataUrl: string;
  onChange: (dataUrl: string) => void;
}

export function SignatureInput({
  label,
  bengaliLabel,
  valueDataUrl,
  onChange,
}: SignatureInputProps) {
  const [mode, setMode] = useState<'draw' | 'upload'>('draw');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const [hasStroke, setHasStroke] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.4;
  }, [mode]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    isDrawingRef.current = true;
    setHasStroke(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas) {
      onChange(canvas.toDataURL('image/png'));
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasStroke(false);
    onChange('');
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-semibold text-[#0F172A]">{label}</h4>
          <p className="text-xs font-bengali text-[#64748B]">{bengaliLabel}</p>
        </div>
        <div className="inline-flex p-0.5 bg-white border border-[#E2E8F0] rounded-lg">
          <button
            type="button"
            onClick={() => setMode('draw')}
            className={`inline-flex items-center gap-1 min-h-[38px] sm:min-h-[30px] px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
              mode === 'draw' ? 'bg-[#075F53] text-white' : 'text-[#64748B]'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>Draw</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`inline-flex items-center gap-1 min-h-[38px] sm:min-h-[30px] px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
              mode === 'upload' ? 'bg-[#075F53] text-white' : 'text-[#64748B]'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload</span>
          </button>
        </div>
      </div>

      {mode === 'draw' ? (
        <div className="space-y-2">
          <div className="relative bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
            <canvas
              ref={canvasRef}
              width={420}
              height={130}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="w-full h-28 touch-none cursor-crosshair block"
            />
            {!hasStroke && !valueDataUrl && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-[#64748B]/70 px-3 text-center">
                Sign here using mouse, trackpad, or touch
              </div>
            )}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#64748B]">
              {valueDataUrl ? (
                <span className="inline-flex items-center gap-1 text-[#059669] font-medium">
                  <Check className="w-3.5 h-3.5" /> Signature attached to Pages 1–4
                </span>
              ) : (
                'Draw smoothly inside the box'
              )}
            </span>
            <button
              type="button"
              onClick={clearCanvas}
              className="inline-flex items-center gap-1 min-h-[36px] px-2 text-xs font-medium text-[#64748B] hover:text-[#DC2626]"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <label className="cursor-pointer flex flex-col items-center justify-center p-4 bg-white border border-dashed border-[#E2E8F0] hover:border-[#075F53]/50 rounded-lg text-center">
            <Upload className="w-4 h-4 text-[#075F53] mb-1" />
            <span className="text-xs font-semibold text-[#0F172A]">
              Choose PNG or JPG signature image
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleUpload}
              className="sr-only"
            />
          </label>
          {valueDataUrl && (
            <div className="flex items-center justify-between gap-3 p-2 bg-white border border-[#E2E8F0] rounded-lg">
              <img
                src={valueDataUrl}
                alt={`${label} preview`}
                className="h-10 object-contain"
              />
              <button
                type="button"
                onClick={() => onChange('')}
                className="text-xs font-medium text-[#DC2626] hover:underline"
              >
                Remove
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
