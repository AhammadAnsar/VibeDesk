import React, { useState } from 'react';
import JSZip from 'jszip';
import {
  Upload,
  FolderArchive,
  Download,
  Trash2,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  FileText,
} from 'lucide-react';
import { ToolDefinition } from '../../data/toolRegistry';
import { useSiteLocale } from '../../context/LocaleContext';

interface FileUtilityRunnerProps {
  tool: ToolDefinition;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`;
}

async function computeBufferDigest(buffer: ArrayBuffer, algo: string): Promise<string> {
  const hashBuffer = await crypto.subtle.digest(algo, buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function FileUtilityRunner({ tool }: FileUtilityRunnerProps) {
  const { locale } = useSiteLocale();
  const bn = locale === 'bn';

  // 1. ZIP Archive Creator state
  const [zipFiles, setZipFiles] = useState<File[]>([]);
  const [archiveName, setArchiveName] = useState('vibedesk-bundle.zip');
  const [compressionLevel, setCompressionLevel] = useState<number>(6);
  const [zipResultUrl, setZipResultUrl] = useState<string | null>(null);
  const [zipResultSize, setZipResultSize] = useState<number>(0);

  // 2. File Hash & Checksum state
  const [hashTargetFile, setHashTargetFile] = useState<File | null>(null);
  const [digests, setDigests] = useState<{
    sha256: string;
    sha384: string;
    sha512: string;
    sha1: string;
  } | null>(null);
  const [expectedHash, setExpectedHash] = useState('');
  const [copiedAlgo, setCopiedAlgo] = useState<string | null>(null);

  if (tool.id === 'zip-archive-creator') {
    const totalInputSize = zipFiles.reduce((acc, f) => acc + f.size, 0);

    const handleLoadSampleBundle = () => {
      const f1 = new File(
        ['# VibeDesk Project Notes\nAll files in this archive were bundled locally in your browser.'],
        'README.md',
        { type: 'text/markdown' }
      );
      const f2 = new File(
        [JSON.stringify({ portal: 'VibeDesk', localProcessing: true }, null, 2)],
        'manifest.json',
        { type: 'application/json' }
      );
      setZipFiles([f1, f2]);
      setZipResultUrl(null);
    };

    const handleBuildZip = async () => {
      if (zipFiles.length === 0) return;
      const zip = new JSZip();
      zipFiles.forEach((f) => {
        zip.file(f.name, f);
      });
      const blob = await zip.generateAsync({
        type: 'blob',
        compression: compressionLevel === 0 ? 'STORE' : 'DEFLATE',
        compressionOptions: { level: compressionLevel || 6 },
      });
      if (zipResultUrl) URL.revokeObjectURL(zipResultUrl);
      setZipResultUrl(URL.createObjectURL(blob));
      setZipResultSize(blob.size);
    };

    return (
      <div className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-5 sm:p-7 space-y-6">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const list = Array.from(e.dataTransfer.files ?? []);
            if (list.length > 0) {
              setZipFiles((prev) => [...prev, ...list]);
              setZipResultUrl(null);
            }
          }}
          className="border-2 border-dashed border-[#C7D3D0] hover:border-[#075F53]/60 rounded-xl p-7 sm:p-9 text-center bg-[#F5F7F6]/60"
        >
          <div className="w-12 h-12 rounded-xl bg-[#FFFFFF] border border-[#E3EAE8] text-[#075F53] flex items-center justify-center mx-auto mb-3">
            <FolderArchive className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-[#182B29]">
            {bn ? '.ZIP আর্কাইভ তৈরি করতে ফাইল বেছে নিন' : 'Select files to package into a .ZIP archive'}
          </h2>
          <p className="text-sm text-[#435652] mt-1">
            {bn
              ? 'সরাসরি ব্রাউজার মেমরিতেই DEFLATE কম্প্রেশনে জিপ তৈরি হবে।'
              : 'Bundled locally in browser memory using DEFLATE compression.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <label className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 text-base font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-lg min-h-[44px]">
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>{bn ? 'ফাইল যোগ করুন' : 'Add files'}</span>
              <input
                type="file"
                multiple
                onChange={(e) => {
                  const list = Array.from(e.target.files ?? []);
                  if (list.length > 0) {
                    setZipFiles((prev) => [...prev, ...list]);
                    setZipResultUrl(null);
                  }
                  e.target.value = '';
                }}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={handleLoadSampleBundle}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#182B29] bg-[#FFFFFF] hover:bg-[#EDF5F3] border border-[#C7D3D0] rounded-lg min-h-[44px]"
            >
              <FileText className="w-4 h-4 text-[#075F53]" aria-hidden="true" />
              <span>{bn ? 'নমুনা ফাইল লোড করুন' : 'Load sample files'}</span>
            </button>
          </div>
        </div>

        {zipFiles.length > 0 && (
          <div className="space-y-4">
            <ul className="divide-y divide-[#E3EAE8] border border-[#C7D3D0] rounded-xl bg-[#F5F7F6]">
              {zipFiles.map((file, idx) => (
                <li key={`${file.name}-${idx}`} className="flex items-center justify-between px-4 py-3 text-sm">
                  <span className="font-medium text-[#182B29] truncate">{file.name}</span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-xs text-[#435652] tabular-nums">
                      {formatBytes(file.size)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setZipFiles((prev) => prev.filter((_, i) => i !== idx));
                        setZipResultUrl(null);
                      }}
                      aria-label={`Remove ${file.name}`}
                      className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#435652] hover:text-[#9D3028] hover:bg-[#FDF2F1]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#F5F7F6] border border-[#E3EAE8]">
              <div>
                <label htmlFor="zip-name-input" className="block text-sm font-semibold text-[#182B29] mb-1">
                  {bn ? 'আর্কাইভ ফাইলের নাম' : 'Archive filename'}
                </label>
                <input
                  id="zip-name-input"
                  type="text"
                  value={archiveName}
                  onChange={(e) => setArchiveName(e.target.value)}
                  className="w-full px-3.5 py-2 text-base bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg font-mono min-h-[44px]"
                />
              </div>
              <div>
                <label htmlFor="zip-level-select" className="block text-sm font-semibold text-[#182B29] mb-1">
                  {bn ? 'কম্প্রেশন মাত্রা' : 'Compression level'}
                </label>
                <select
                  id="zip-level-select"
                  value={compressionLevel}
                  onChange={(e) => setCompressionLevel(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[44px]"
                >
                  <option value={0}>
                    {bn ? 'কম্প্রেশন ছাড়া (দ্রুততম)' : 'Store only (0 — Fastest)'}
                  </option>
                  <option value={6}>
                    {bn ? 'স্ট্যান্ডার্ড DEFLATE (স্তর ৬)' : 'Standard DEFLATE (Level 6)'}
                  </option>
                  <option value={9}>
                    {bn ? 'সর্বোচ্চ DEFLATE (স্তর ৯)' : 'Maximum DEFLATE (Level 9)'}
                  </option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleBuildZip}
              className="px-6 py-3 text-base font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-lg transition-colors min-h-[46px]"
            >
              {bn
                ? `ZIP আর্কাইভ তৈরি করুন (${zipFiles.length} ফাইল · ${formatBytes(totalInputSize)})`
                : `Build ZIP archive (${zipFiles.length} files · ${formatBytes(totalInputSize)})`}
            </button>
          </div>
        )}

        {zipResultUrl && (
          <div className="p-4 rounded-xl bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-base font-semibold text-[#182B29]">
              <CheckCircle2 className="w-5 h-5 text-[#075F53]" aria-hidden="true" />
              <span>
                {bn ? `আর্কাইভ প্রস্তুত (${formatBytes(zipResultSize)})` : `Archive ready (${formatBytes(zipResultSize)})`}
              </span>
            </div>
            <a
              href={zipResultUrl}
              download={archiveName.endsWith('.zip') ? archiveName : `${archiveName}.zip`}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-lg min-h-[44px]"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{bn ? `ডাউনলোড ${archiveName}` : `Download ${archiveName}`}</span>
            </a>
          </div>
        )}
      </div>
    );
  }

  // File Hash & Checksum Verifier
  const handleFileForHashing = async (file: File) => {
    setHashTargetFile(file);
    const buffer = await file.arrayBuffer();
    const [sha256, sha384, sha512, sha1] = await Promise.all([
      computeBufferDigest(buffer, 'SHA-256'),
      computeBufferDigest(buffer, 'SHA-384'),
      computeBufferDigest(buffer, 'SHA-512'),
      computeBufferDigest(buffer, 'SHA-1'),
    ]);
    setDigests({ sha256, sha384, sha512, sha1 });
  };

  const cleanExpected = expectedHash.trim().toLowerCase();
  const matchedAlgo =
    digests && cleanExpected
      ? Object.entries(digests).find(([, val]) => val.toLowerCase() === cleanExpected)?.[0]
      : undefined;

  return (
    <div className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-5 sm:p-7 space-y-6">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) handleFileForHashing(f);
        }}
        className="border-2 border-dashed border-[#C7D3D0] hover:border-[#075F53]/60 rounded-xl p-7 sm:p-9 text-center bg-[#F5F7F6]/60"
      >
        <h2 className="text-lg font-semibold text-[#182B29]">
          {bn
            ? 'SHA চেকসাম ও হ্যাশ বের করতে যেকোনো ফাইল বেছে নিন'
            : 'Select any file to compute cryptographic SHA digests locally'}
        </h2>
        <p className="text-sm text-[#435652] mt-1">
          {bn
            ? 'ব্রাউজারের নিজস্ব Web Crypto API ব্যবহার করে ফাইল যাচাই করা হয়।'
            : 'Computed locally via the browser Web Crypto API (crypto.subtle.digest).'}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <label className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 text-base font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-lg min-h-[44px]">
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>{bn ? 'ফাইল বেছে নিন' : 'Choose file to hash'}</span>
            <input
              type="file"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileForHashing(f);
              }}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              const sample = new File(
                ['VibeDesk Deterministic Integrity Verification Sample Payload\n'],
                'vibedesk-release-v1.txt',
                { type: 'text/plain' }
              );
              handleFileForHashing(sample);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#182B29] bg-[#FFFFFF] hover:bg-[#EDF5F3] border border-[#C7D3D0] rounded-lg min-h-[44px]"
          >
            <FileText className="w-4 h-4 text-[#075F53]" aria-hidden="true" />
            <span>{bn ? 'নমুনা ফাইল যাচাই করুন' : 'Hash sample file'}</span>
          </button>
        </div>
      </div>

      {hashTargetFile && digests && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-[#F5F7F6] border border-[#E3EAE8] flex items-center justify-between text-sm">
            <span className="font-semibold text-[#182B29]">{hashTargetFile.name}</span>
            <span className="font-mono text-xs text-[#435652] tabular-nums">
              {formatBytes(hashTargetFile.size)}
            </span>
          </div>

          <div>
            <label htmlFor="expected-checksum" className="block text-sm font-semibold text-[#182B29] mb-1.5">
              {bn ? 'প্রত্যাশিত চেকসামের সাথে মেলান (ঐচ্ছিক)' : 'Compare with expected checksum (optional)'}
            </label>
            <input
              id="expected-checksum"
              type="text"
              value={expectedHash}
              onChange={(e) => setExpectedHash(e.target.value)}
              placeholder={
                bn
                  ? 'SHA-256, SHA-512 বা SHA-1 হ্যাশ পেস্ট করুন...'
                  : 'Paste an expected SHA-256, SHA-512, or SHA-1 hash...'
              }
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F5F7F6] border border-[#C7D3D0] rounded-lg min-h-[44px]"
            />
            {cleanExpected && (
              <div
                aria-live="polite"
                className={`mt-2 flex items-center gap-2 text-sm font-semibold ${
                  matchedAlgo ? 'text-[#075F53]' : 'text-[#9D3028]'
                }`}
              >
                {matchedAlgo ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {bn
                        ? `সঠিক মিল পাওয়া গেছে (${matchedAlgo.toUpperCase()})`
                        : `Verified match (${matchedAlgo.toUpperCase()})`}
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {bn ? 'হিসাব করা হ্যাশের সাথে মেলেনি' : 'No match against computed digests'}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            {(
              [
                { key: 'sha256', label: 'SHA-256', val: digests.sha256 },
                { key: 'sha384', label: 'SHA-384', val: digests.sha384 },
                { key: 'sha512', label: 'SHA-512', val: digests.sha512 },
                { key: 'sha1', label: 'SHA-1', val: digests.sha1 },
              ] as const
            ).map((row) => (
              <div
                key={row.key}
                className="p-3.5 rounded-xl border border-[#C7D3D0] bg-[#FFFFFF] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-[#182B29]">{row.label}</span>
                  <p className="text-xs font-mono text-[#435652] break-all mt-0.5">{row.val}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(row.val);
                    setCopiedAlgo(row.key);
                    setTimeout(() => setCopiedAlgo(null), 1600);
                  }}
                  aria-label={`Copy ${row.label} hash`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#075F53] bg-[#F5F7F6] hover:bg-[#EDF5F3] border border-[#C7D3D0] rounded-lg shrink-0 min-h-[38px]"
                >
                  {copiedAlgo === row.key ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{bn ? 'কপি হয়েছে' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{bn ? 'কপি' : 'Copy'}</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
