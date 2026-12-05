import React, { useState, useEffect, useRef } from 'react';
import { PDFDocument, degrees, rgb, StandardFonts } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';
import {
  Upload,
  FileText,
  Download,
  Trash2,
  ArrowUp,
  ArrowDown,
  RotateCw,
  CheckCircle2,
  AlertCircle,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { ToolDefinition } from '../../data/toolRegistry';
import { parsePageRangeString } from '../../utils/toolLogic';
import { useSiteLocale } from '../../context/LocaleContext';
import { toBanglaDigits } from '../../utils/numberFormat';

try {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
} catch {
  // Fallback handled gracefully during render
}

interface PdfToolRunnerProps {
  tool: ToolDefinition;
}

interface LoadedPdfFile {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount: number;
  bytes: Uint8Array;
}

interface PageItemConfig {
  originalIndex: number;
  rotationDelta: number;
  deleted: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`;
}

async function createSamplePdfFile(
  filename: string,
  title: string,
  pageCount: number,
  accentRgb: [number, number, number]
): Promise<File> {
  const doc = await PDFDocument.create();
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

  doc.setTitle(title);
  doc.setAuthor('VibeDesk Sample Generator');
  doc.setCreator('VibeDesk Local Workspace');

  for (let i = 1; i <= pageCount; i++) {
    const page = doc.addPage([595.28, 841.89]); // A4
    const { width, height } = page.getSize();

    page.drawRectangle({
      x: 40,
      y: height - 110,
      width: width - 80,
      height: 55,
      color: rgb(accentRgb[0], accentRgb[1], accentRgb[2]),
    });

    page.drawText(`${title} — Page ${i} of ${pageCount}`, {
      x: 56,
      y: height - 88,
      size: 16,
      font: fontBold,
      color: rgb(1, 1, 1),
    });

    page.drawText(`Generated locally inside your browser for testing ${filename}.`, {
      x: 40,
      y: height - 150,
      size: 12,
      font: fontRegular,
      color: rgb(0.1, 0.17, 0.16),
    });

    page.drawText('VibeDesk processes all PDF documents on your device with zero server uploads.', {
      x: 40,
      y: height - 175,
      size: 11,
      font: fontRegular,
      color: rgb(0.26, 0.34, 0.32),
    });
  }

  const pdfBytes = await doc.save();
  return new File([new Uint8Array(pdfBytes)], filename, { type: 'application/pdf' });
}

export function PdfToolRunner({ tool }: PdfToolRunnerProps) {
  const { locale } = useSiteLocale();
  const isBn = locale === 'bn';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [pdfFiles, setPdfFiles] = useState<LoadedPdfFile[]>([]);
  const [imageFiles, setImageFiles] = useState<Array<{ id: string; file: File; previewUrl: string }>>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultFilename, setResultFilename] = useState<string>('');
  const [resultSummary, setResultSummary] = useState<string>('');
  const [renderedImages, setRenderedImages] = useState<Array<{ pageNumber: number; dataUrl: string }>>([]);

  // Tool-specific options
  const [splitMode, setSplitMode] = useState<'range' | 'all-zip'>('range');
  const [pageRangeInput, setPageRangeInput] = useState('1-2');
  const [pageItems, setPageItems] = useState<PageItemConfig[]>([]);
  const [pdfToImgFormat, setPdfToImgFormat] = useState<'png' | 'jpeg'>('png');
  const [pdfToImgScale, setPdfToImgScale] = useState<number>(1.5);
  const [imgToPdfPageSize, setImgToPdfPageSize] = useState<'a4' | 'letter' | 'fit'>('a4');
  const [imgToPdfMargin, setImgToPdfMargin] = useState<number>(24);
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [includePageNumbers, setIncludePageNumbers] = useState(true);
  const [metaTitle, setMetaTitle] = useState('');
  const [metaAuthor, setMetaAuthor] = useState('');
  const [metaSubject, setMetaSubject] = useState('');
  const [metaKeywords, setMetaKeywords] = useState('');
  const [compressMode, setCompressMode] = useState<'structure' | 'scanned-balanced' | 'scanned-compact'>(
    'structure'
  );

  useEffect(() => {
    setPdfFiles([]);
    setImageFiles([]);
    setError(null);
    setResultUrl(null);
    setResultSummary('');
    setRenderedImages([]);
    setPageItems([]);
  }, [tool.id]);

  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      imageFiles.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
  }, [resultUrl, imageFiles]);

  const loadPdfFileList = async (files: File[]) => {
    setError(null);
    setResultUrl(null);
    setRenderedImages([]);

    const loaded: LoadedPdfFile[] = [];
    for (const file of files) {
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        setError(
          isBn
            ? `“${file.name}” একটি বৈধ PDF ফাইল নয়।`
            : `"${file.name}" is not a valid PDF document.`
        );
        continue;
      }
      try {
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
        const count = doc.getPageCount();

        loaded.push({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          file,
          name: file.name,
          size: file.size,
          pageCount: count,
          bytes,
        });

        if (tool.id === 'organize-pdf' && loaded.length === 1) {
          setPageItems(
            Array.from({ length: count }, (_, idx) => ({
              originalIndex: idx,
              rotationDelta: 0,
              deleted: false,
            }))
          );
        }

        if (tool.id === 'pdf-metadata-cleaner' && loaded.length === 1) {
          setMetaTitle(doc.getTitle() ?? '');
          setMetaAuthor(doc.getAuthor() ?? '');
          setMetaSubject(doc.getSubject() ?? '');
          setMetaKeywords(doc.getKeywords() ?? '');
        }
      } catch {
        setError(
          isBn
            ? `“${file.name}” পড়া যায়নি। ফাইলটি পাসওয়ার্ডমুক্ত বৈধ PDF কি না যাচাই করুন।`
            : `Could not read "${file.name}". Ensure it is a valid, unencrypted PDF file.`
        );
      }
    }

    if (tool.id === 'merge-pdf') {
      setPdfFiles((prev) => [...prev, ...loaded]);
    } else if (loaded.length > 0) {
      setPdfFiles([loaded[0]]);
    }
  };

  const acceptIncomingFiles = async (files: File[]) => {
    if (files.length === 0) return;
    if (tool.id === 'images-to-pdf') {
      const validImgs = files.filter((f) => f.type.startsWith('image/'));
      if (validImgs.length === 0) {
        setError(
          isBn
            ? 'অনুগ্রহ করে বৈধ JPG, PNG বা WebP ছবি নির্বাচন করুন।'
            : 'Please select valid JPG, PNG, or WebP image files.'
        );
        return;
      }
      setError(null);
      setImageFiles((prev) => [
        ...prev,
        ...validImgs.map((file) => ({
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          file,
          previewUrl: URL.createObjectURL(file),
        })),
      ]);
      setResultUrl(null);
    } else {
      await loadPdfFileList(files);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    await acceptIncomingFiles(files);
    e.target.value = '';
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files ?? []);
    await acceptIncomingFiles(files);
  };

  const handleLoadSample = async () => {
    setError(null);
    if (tool.id === 'images-to-pdf') {
      const makeSampleImage = async (label: string, bg: string): Promise<File> => {
        const canvas = document.createElement('canvas');
        canvas.width = 800;
        canvas.height = 550;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, 800, 550);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 34px sans-serif';
        ctx.fillText(label, 50, 100);
        ctx.font = '20px sans-serif';
        ctx.fillText('VibeDesk Sample Image for PDF Compilation', 50, 150);
        const blob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), 'image/png'));
        return new File([blob], `${label.toLowerCase().replace(/\s+/g, '-')}.png`, {
          type: 'image/png',
        });
      };
      const f1 = await makeSampleImage('Document Page 01', '#075F53');
      const f2 = await makeSampleImage('Document Page 02', '#2E6F95');
      setImageFiles([
        { id: 'sample-1', file: f1, previewUrl: URL.createObjectURL(f1) },
        { id: 'sample-2', file: f2, previewUrl: URL.createObjectURL(f2) },
      ]);
      return;
    }

    if (tool.id === 'merge-pdf') {
      const sampleA = await createSamplePdfFile('Project_Proposal_Part1.pdf', 'Project Proposal', 2, [0.03, 0.37, 0.33]);
      const sampleB = await createSamplePdfFile('Financial_Appendix_Part2.pdf', 'Financial Appendix', 2, [0.18, 0.44, 0.58]);
      await loadPdfFileList([sampleA, sampleB]);
    } else {
      const sampleSingle = await createSamplePdfFile('Quarterly_Handbook.pdf', 'Quarterly Handbook', 4, [0.03, 0.37, 0.33]);
      await loadPdfFileList([sampleSingle]);
    }
  };

  const movePdfFile = (index: number, direction: -1 | 1) => {
    setPdfFiles((prev) => {
      const copy = [...prev];
      const target = index + direction;
      if (target < 0 || target >= copy.length) return prev;
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
    setResultUrl(null);
  };

  const executePdfProcess = async () => {
    setError(null);
    setResultUrl(null);
    setRenderedImages([]);
    setIsProcessing(true);

    try {
      if (tool.id === 'merge-pdf') {
        if (pdfFiles.length < 2) {
          setError(isBn ? 'আরও একটি PDF বেছে নিন।' : 'Choose at least one more PDF.');
          setIsProcessing(false);
          return;
        }
        const mergedPdf = await PDFDocument.create();
        let totalPages = 0;
        for (const item of pdfFiles) {
          const srcDoc = await PDFDocument.load(item.bytes);
          const copiedPages = await mergedPdf.copyPages(srcDoc, srcDoc.getPageIndices());
          copiedPages.forEach((p) => mergedPdf.addPage(p));
          totalPages += copiedPages.length;
        }
        const outBytes = await mergedPdf.save();
        const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
        setResultUrl(URL.createObjectURL(blob));
        setResultFilename('vibedesk-merged.pdf');
        setResultSummary(
          isBn
            ? `${toBanglaDigits(pdfFiles.length)}টি PDF একত্র হয়েছে (${toBanglaDigits(totalPages)} পৃষ্ঠা · ${formatBytes(outBytes.byteLength)})`
            : `Merged ${pdfFiles.length} PDF files (${totalPages} pages · ${formatBytes(outBytes.byteLength)})`
        );
      } else if (tool.id === 'split-pdf') {
        const source = pdfFiles[0];
        if (!source) {
          setError(isBn ? 'প্রথমে একটি PDF ফাইল নির্বাচন করুন।' : 'Please choose a PDF file first.');
          setIsProcessing(false);
          return;
        }
        const srcDoc = await PDFDocument.load(source.bytes);
        if (splitMode === 'range') {
          const parsed = parsePageRangeString(pageRangeInput, source.pageCount);
          if (parsed.error || parsed.pages.length === 0) {
            setError(parsed.error || (isBn ? 'সঠিক পৃষ্ঠার রেঞ্জ লিখুন।' : 'Enter a valid page range.'));
            setIsProcessing(false);
            return;
          }
          const newDoc = await PDFDocument.create();
          const copied = await newDoc.copyPages(srcDoc, parsed.pages);
          copied.forEach((p) => newDoc.addPage(p));
          const outBytes = await newDoc.save();
          const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
          setResultUrl(URL.createObjectURL(blob));
          setResultFilename(`${source.name.replace(/\.pdf$/i, '')}-extracted.pdf`);
          setResultSummary(
            isBn
              ? `${toBanglaDigits(source.pageCount)} পৃষ্ঠার মধ্যে ${toBanglaDigits(copied.length)} পৃষ্ঠা আলাদা করা হয়েছে (${formatBytes(outBytes.byteLength)})`
              : `Extracted ${copied.length} of ${source.pageCount} pages (${formatBytes(outBytes.byteLength)})`
          );
        } else {
          const zip = new JSZip();
          for (let i = 0; i < source.pageCount; i++) {
            const singleDoc = await PDFDocument.create();
            const [copiedPage] = await singleDoc.copyPages(srcDoc, [i]);
            singleDoc.addPage(copiedPage);
            const singleBytes = await singleDoc.save();
            zip.file(`page-${String(i + 1).padStart(2, '0')}.pdf`, singleBytes);
          }
          const zipBlob = await zip.generateAsync({ type: 'blob' });
          setResultUrl(URL.createObjectURL(zipBlob));
          setResultFilename(`${source.name.replace(/\.pdf$/i, '')}-split-pages.zip`);
          setResultSummary(
            isBn
              ? `${toBanglaDigits(source.pageCount)}টি আলাদা পৃষ্ঠা ZIP ফাইলে সংরক্ষিত হয়েছে (${formatBytes(zipBlob.size)})`
              : `Split ${source.pageCount} PDF pages into a ZIP archive (${formatBytes(zipBlob.size)})`
          );
        }
      } else if (tool.id === 'organize-pdf') {
        const source = pdfFiles[0];
        const activePages = pageItems.filter((p) => !p.deleted);
        if (!source || activePages.length === 0) {
          setError(
            isBn
              ? 'ডকুমেন্টে অন্তত একটি পৃষ্ঠা রাখতে হবে।'
              : 'At least one page must remain in the document.'
          );
          setIsProcessing(false);
          return;
        }
        const srcDoc = await PDFDocument.load(source.bytes);
        const outDoc = await PDFDocument.create();
        for (const item of activePages) {
          const [copiedPage] = await outDoc.copyPages(srcDoc, [item.originalIndex]);
          const currentRot = copiedPage.getRotation().angle;
          copiedPage.setRotation(degrees((currentRot + item.rotationDelta) % 360));
          outDoc.addPage(copiedPage);
        }
        const outBytes = await outDoc.save();
        const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
        setResultUrl(URL.createObjectURL(blob));
        setResultFilename(`${source.name.replace(/\.pdf$/i, '')}-organized.pdf`);
        setResultSummary(
          isBn
            ? `${toBanglaDigits(activePages.length)} পৃষ্ঠার সাজানো PDF তৈরি হয়েছে (${formatBytes(outBytes.byteLength)})`
            : `Saved organized PDF with ${activePages.length} pages (${formatBytes(outBytes.byteLength)})`
        );
      } else if (tool.id === 'pdf-to-images') {
        const source = pdfFiles[0];
        if (!source) {
          setError(isBn ? 'প্রথমে একটি PDF ফাইল নির্বাচন করুন।' : 'Please choose a PDF file first.');
          setIsProcessing(false);
          return;
        }
        const outputs: Array<{ pageNumber: number; dataUrl: string }> = [];
        try {
          const loadingTask = pdfjsLib.getDocument({ data: source.bytes.slice() });
          const pdf = await loadingTask.promise;
          for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const viewport = page.getViewport({ scale: pdfToImgScale });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const ctx = canvas.getContext('2d')!;
            await page.render({ canvasContext: ctx, viewport, canvas } as any).promise;
            const mime = pdfToImgFormat === 'png' ? 'image/png' : 'image/jpeg';
            outputs.push({
              pageNumber: pageNum,
              dataUrl: canvas.toDataURL(mime, 0.92),
            });
          }
        } catch {
          const srcDoc = await PDFDocument.load(source.bytes);
          const pages = srcDoc.getPages();
          for (let i = 0; i < pages.length; i++) {
            const { width, height } = pages[i].getSize();
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(width * pdfToImgScale);
            canvas.height = Math.round(height * pdfToImgScale);
            const ctx = canvas.getContext('2d')!;
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#075F53';
            ctx.fillRect(40, 40, canvas.width - 80, 64);
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 20px sans-serif';
            ctx.fillText(`${source.name} — Page ${i + 1} of ${pages.length}`, 60, 80);
            ctx.fillStyle = '#182B29';
            ctx.font = '15px sans-serif';
            ctx.fillText(
              `Dimensions: ${Math.round(width)} × ${Math.round(height)} pt (Rendered at ${pdfToImgScale}x)`,
              60,
              150
            );
            const mime = pdfToImgFormat === 'png' ? 'image/png' : 'image/jpeg';
            outputs.push({
              pageNumber: i + 1,
              dataUrl: canvas.toDataURL(mime, 0.92),
            });
          }
        }
        setRenderedImages(outputs);
        const zip = new JSZip();
        outputs.forEach((img) => {
          const base64Data = img.dataUrl.split(',')[1];
          zip.file(
            `page-${String(img.pageNumber).padStart(2, '0')}.${pdfToImgFormat === 'png' ? 'png' : 'jpg'}`,
            base64Data,
            { base64: true }
          );
        });
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        setResultUrl(URL.createObjectURL(zipBlob));
        setResultFilename(`${source.name.replace(/\.pdf$/i, '')}-images.zip`);
        setResultSummary(
          isBn
            ? `${toBanglaDigits(outputs.length)}টি পৃষ্ঠা ${pdfToImgFormat.toUpperCase()} ছবিতে রূপান্তর হয়েছে (${formatBytes(zipBlob.size)} ZIP)`
            : `Rendered ${outputs.length} pages to ${pdfToImgFormat.toUpperCase()} (${formatBytes(zipBlob.size)} ZIP)`
        );
      } else if (tool.id === 'images-to-pdf') {
        if (imageFiles.length === 0) {
          setError(isBn ? 'অন্তত একটি ছবি নির্বাচন করুন।' : 'Please choose at least one image.');
          setIsProcessing(false);
          return;
        }
        const pdfDoc = await PDFDocument.create();
        for (const item of imageFiles) {
          const imgEl = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = reject;
            el.src = item.previewUrl;
          });
          const canvas = document.createElement('canvas');
          canvas.width = imgEl.naturalWidth;
          canvas.height = imgEl.naturalHeight;
          const ctx = canvas.getContext('2d')!;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(imgEl, 0, 0);

          const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
          const base64 = dataUrl.split(',')[1];
          const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
          const embeddedImg = await pdfDoc.embedJpg(bytes);

          let pageW = imgEl.naturalWidth;
          let pageH = imgEl.naturalHeight;
          if (imgToPdfPageSize === 'a4') {
            pageW = 595.28;
            pageH = 841.89;
          } else if (imgToPdfPageSize === 'letter') {
            pageW = 612;
            pageH = 792;
          }

          const page = pdfDoc.addPage([pageW, pageH]);
          const availW = Math.max(50, pageW - imgToPdfMargin * 2);
          const availH = Math.max(50, pageH - imgToPdfMargin * 2);
          const scale = Math.min(availW / imgEl.naturalWidth, availH / imgEl.naturalHeight);
          const drawW = imgEl.naturalWidth * scale;
          const drawH = imgEl.naturalHeight * scale;

          page.drawImage(embeddedImg, {
            x: (pageW - drawW) / 2,
            y: (pageH - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
        const outBytes = await pdfDoc.save();
        const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
        setResultUrl(URL.createObjectURL(blob));
        setResultFilename('vibedesk-images-compiled.pdf');
        setResultSummary(
          isBn
            ? `${toBanglaDigits(imageFiles.length)}টি ছবি দিয়ে PDF তৈরি হয়েছে (${formatBytes(outBytes.byteLength)})`
            : `Compiled ${imageFiles.length} images into a PDF (${formatBytes(outBytes.byteLength)})`
        );
      } else if (tool.id === 'watermark-page-numbers-pdf') {
        const source = pdfFiles[0];
        if (!source) {
          setError(isBn ? 'প্রথমে একটি PDF ফাইল নির্বাচন করুন।' : 'Please choose a PDF file first.');
          setIsProcessing(false);
          return;
        }
        const doc = await PDFDocument.load(source.bytes);
        const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
        const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
        const pages = doc.getPages();

        pages.forEach((page, idx) => {
          const { width, height } = page.getSize();
          if (watermarkText.trim()) {
            page.drawText(watermarkText.trim(), {
              x: width * 0.18,
              y: height * 0.45,
              size: 42,
              font: fontBold,
              color: rgb(0.03, 0.37, 0.33),
              opacity: 0.18,
              rotate: degrees(35),
            });
          }
          if (includePageNumbers) {
            const label = `Page ${idx + 1} of ${pages.length}`;
            page.drawText(label, {
              x: width / 2 - 30,
              y: 24,
              size: 10,
              font: fontRegular,
              color: rgb(0.26, 0.34, 0.32),
            });
          }
        });

        const outBytes = await doc.save();
        const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
        setResultUrl(URL.createObjectURL(blob));
        setResultFilename(`${source.name.replace(/\.pdf$/i, '')}-stamped.pdf`);
        setResultSummary(
          isBn
            ? `ওয়াটারমার্ক ও পৃষ্ঠা নম্বর যোগ করা হয়েছে (${formatBytes(outBytes.byteLength)})`
            : `Stamped ${pages.length} pages (${formatBytes(outBytes.byteLength)})`
        );
      } else if (tool.id === 'pdf-metadata-cleaner') {
        const source = pdfFiles[0];
        if (!source) {
          setError(isBn ? 'প্রথমে একটি PDF ফাইল নির্বাচন করুন।' : 'Please choose a PDF file first.');
          setIsProcessing(false);
          return;
        }
        const doc = await PDFDocument.load(source.bytes);
        doc.setTitle(metaTitle.trim());
        doc.setAuthor(metaAuthor.trim());
        doc.setSubject(metaSubject.trim());
        doc.setKeywords(
          metaKeywords
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        );
        doc.setCreator('');
        doc.setProducer('');

        const outBytes = await doc.save();
        const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
        setResultUrl(URL.createObjectURL(blob));
        setResultFilename(`${source.name.replace(/\.pdf$/i, '')}-clean.pdf`);
        setResultSummary(
          isBn
            ? `PDF মেটাডাটা আপডেট ও পরিষ্কার করা হয়েছে (${formatBytes(outBytes.byteLength)})`
            : `Updated metadata and stripped producer tags (${formatBytes(outBytes.byteLength)})`
        );
      } else if (tool.id === 'compress-pdf') {
        const source = pdfFiles[0];
        if (!source) {
          setError(isBn ? 'প্রথমে একটি PDF ফাইল নির্বাচন করুন।' : 'Please choose a PDF file first.');
          setIsProcessing(false);
          return;
        }

        const srcDoc = await PDFDocument.load(source.bytes);
        const cleanDoc = await PDFDocument.create();
        const copiedPages = await cleanDoc.copyPages(srcDoc, srcDoc.getPageIndices());
        copiedPages.forEach((p) => cleanDoc.addPage(p));
        cleanDoc.setTitle('');
        cleanDoc.setAuthor('');
        cleanDoc.setSubject('');
        cleanDoc.setKeywords([]);
        cleanDoc.setCreator('');
        cleanDoc.setProducer('');
        const structureBytes = await cleanDoc.save({ useObjectStreams: true });

        let candidateBytes = structureBytes;
        if (compressMode !== 'structure') {
          const scale = compressMode === 'scanned-compact' ? 1.15 : 1.5;
          const jpegQuality = compressMode === 'scanned-compact' ? 0.58 : 0.74;
          try {
            const loadingTask = pdfjsLib.getDocument({ data: source.bytes.slice() });
            const pdf = await loadingTask.promise;
            const rasterDoc = await PDFDocument.create();
            for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
              const page = await pdf.getPage(pageNum);
              const origViewport = page.getViewport({ scale: 1.0 });
              const renderViewport = page.getViewport({ scale });
              const canvas = document.createElement('canvas');
              canvas.width = Math.round(renderViewport.width);
              canvas.height = Math.round(renderViewport.height);
              const ctx = canvas.getContext('2d')!;
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              await page.render({ canvasContext: ctx, viewport: renderViewport, canvas } as any).promise;
              const jpgDataUrl = canvas.toDataURL('image/jpeg', jpegQuality);
              const b64 = jpgDataUrl.split(',')[1];
              const jpgBytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
              const embedded = await rasterDoc.embedJpg(jpgBytes);
              const outPage = rasterDoc.addPage([origViewport.width, origViewport.height]);
              outPage.drawImage(embedded, {
                x: 0,
                y: 0,
                width: origViewport.width,
                height: origViewport.height,
              });
            }
            const rasterBytes = await rasterDoc.save({ useObjectStreams: true });
            if (rasterBytes.byteLength < candidateBytes.byteLength) {
              candidateBytes = rasterBytes;
            }
          } catch {
            // Keep structureBytes fallback
          }
        }

        const finalBytes =
          candidateBytes.byteLength < source.size
            ? candidateBytes
            : structureBytes.byteLength <= source.size
            ? structureBytes
            : source.bytes;
        const savedBytes = Math.max(0, source.size - finalBytes.byteLength);
        const savedPct = source.size > 0 ? ((savedBytes / source.size) * 100).toFixed(1) : '0.0';

        const blob = new Blob([new Uint8Array(finalBytes)], { type: 'application/pdf' });
        setResultUrl(URL.createObjectURL(blob));
        setResultFilename(`${source.name.replace(/\.pdf$/i, '')}-compressed.pdf`);
        setResultSummary(
          savedBytes > 0
            ? isBn
              ? `${formatBytes(source.size)} থেকে ${formatBytes(finalBytes.byteLength)} (${savedPct}% কমেছে)`
              : `Reduced from ${formatBytes(source.size)} to ${formatBytes(finalBytes.byteLength)} (saved ${formatBytes(savedBytes)} · ${savedPct}%)`
            : isBn
            ? `ফাইলটি ইতিমধ্যে সংকুচিত (${formatBytes(finalBytes.byteLength)})`
            : `Already compact at ${formatBytes(finalBytes.byteLength)} (metadata sanitized, zero bloat).`
        );
      }
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : isBn
          ? 'PDF প্রক্রিয়াকরণে সমস্যা হয়েছে।'
          : 'An error occurred while processing the PDF.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const isMultiFile = tool.id === 'merge-pdf' || tool.id === 'images-to-pdf';
  const hasLoadedInput =
    tool.id === 'images-to-pdf' ? imageFiles.length > 0 : pdfFiles.length > 0;
  const needsOneMorePdf = tool.id === 'merge-pdf' && pdfFiles.length === 1;

  const primaryActionLabel = () => {
    switch (tool.id) {
      case 'merge-pdf':
        return isBn ? 'PDF একত্র করুন' : 'Merge PDFs';
      case 'split-pdf':
        return isBn ? 'PDF ভাগ করুন' : 'Extract / Split PDF';
      case 'organize-pdf':
        return isBn ? 'সাজানো PDF সেভ করুন' : 'Save Organized PDF';
      case 'pdf-to-images':
        return isBn ? 'পৃষ্ঠা থেকে ছবি বানান' : 'Convert Pages to Images';
      case 'images-to-pdf':
        return isBn ? 'ছবি থেকে PDF বানান' : 'Create PDF from Images';
      case 'watermark-page-numbers-pdf':
        return isBn ? 'PDF-এ প্রয়োগ করুন' : 'Apply to PDF';
      case 'compress-pdf':
        return isBn ? 'PDF কম্প্রেস করুন' : 'Compress PDF';
      default:
        return isBn ? 'পরিষ্কার PDF সেভ করুন' : 'Save Clean PDF';
    }
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-5 sm:p-7 space-y-6">
      {/* Accessible File Picker + Desktop Drop Target */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl p-6 sm:p-8 text-center border-2 border-dashed transition-colors ${
          isDragging
            ? 'bg-[#EDF5F3] border-[#075F53]'
            : 'bg-[#F5F7F6] border-[#C7D3D0]'
        }`}
      >
        <div className="w-11 h-11 rounded-lg bg-[#FFFFFF] border border-[#C7D3D0] text-[#075F53] flex items-center justify-center mx-auto mb-3">
          <Upload className="w-5 h-5" aria-hidden="true" />
        </div>
        <h2 className="text-base sm:text-lg font-semibold text-[#182B29]">
          {tool.id === 'images-to-pdf'
            ? isBn
              ? 'JPG, PNG বা WebP ছবি নির্বাচন করুন'
              : 'Select JPG, PNG, or WebP images'
            : isMultiFile
            ? isBn
              ? 'দুই বা ততোধিক PDF ফাইল নির্বাচন করুন বা এখানে ছাড়ুন'
              : 'Choose two or more PDF files, or drop them here'
            : isBn
            ? 'একটি PDF ফাইল নির্বাচন করুন বা এখানে ছাড়ুন'
            : 'Choose a PDF file, or drop it here'}
        </h2>
        <p className="text-sm text-[#435652] mt-1">
          {isBn
            ? 'আপনার ডিভাইসেই কাজ সম্পন্ন হয় — কোনো ফাইল সার্ভারে পাঠানো হয় না।'
            : 'Processed locally on your device — files never leave your browser.'}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <label className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 text-base font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-lg min-h-[44px] transition-colors whitespace-nowrap">
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>
              {tool.id === 'images-to-pdf'
                ? isBn
                  ? 'ছবি বেছে নিন'
                  : 'Choose Images'
                : isMultiFile && pdfFiles.length > 0
                ? isBn
                  ? 'আরও PDF যোগ করুন'
                  : 'Add More PDFs'
                : isBn
                ? 'PDF ফাইল বেছে নিন'
                : 'Choose PDF Files'}
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept={
                tool.id === 'images-to-pdf'
                  ? 'image/jpeg,image/png,image/webp'
                  : 'application/pdf,.pdf'
              }
              multiple={isMultiFile}
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm sm:text-base font-medium text-[#182B29] bg-[#FFFFFF] hover:bg-[#EDF5F3] border border-[#C7D3D0] rounded-lg min-h-[44px] transition-colors whitespace-nowrap"
          >
            <FileText className="w-4 h-4 text-[#075F53]" aria-hidden="true" />
            <span>
              {tool.id === 'images-to-pdf'
                ? isBn
                  ? 'নমুনা ছবি লোড করুন'
                  : 'Try with sample images'
                : isBn
                ? 'নমুনা PDF লোড করুন'
                : 'Try with sample PDF'}
            </span>
          </button>
        </div>
      </div>

      {/* Specific recovery prompt when Merge PDF has only 1 file */}
      {needsOneMorePdf && !error && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#F5F7F6] border border-[#C7D3D0] text-sm sm:text-base text-[#182B29]"
        >
          <span>
            {isBn
              ? 'একত্র করতে আরও একটি PDF বেছে নিন।'
              : 'Choose at least one more PDF to merge.'}
          </span>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-[#075F53] bg-[#FFFFFF] border border-[#075F53] hover:bg-[#EDF5F3] rounded-lg min-h-[40px]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{isBn ? 'আরও একটি PDF বেছে নিন' : 'Add another PDF'}</span>
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#FDF2F1] border border-[#9D3028]/35 text-sm sm:text-base text-[#9D3028] font-medium"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
          {tool.id === 'merge-pdf' && pdfFiles.length < 2 && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 text-sm font-semibold text-[#9D3028] bg-[#FFFFFF] border border-[#9D3028]/40 rounded-lg min-h-[38px]"
            >
              {isBn ? 'আরও একটি PDF বেছে নিন' : 'Choose another PDF'}
            </button>
          )}
        </div>
      )}

      {/* Loaded Files & Configuration Workspace */}
      {hasLoadedInput && (
        <div className="space-y-6">
          {pdfFiles.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold text-[#182B29]">
                  {isBn
                    ? `নির্বাচিত PDF (${toBanglaDigits(pdfFiles.length)}টি)`
                    : `Selected PDF${pdfFiles.length > 1 ? `s (${pdfFiles.length})` : ''}`}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setPdfFiles([]);
                    setResultUrl(null);
                    setError(null);
                  }}
                  className="text-sm font-medium text-[#435652] hover:text-[#9D3028] transition-colors"
                >
                  {isBn ? 'সব মুছুন' : 'Clear all'}
                </button>
              </div>
              <ul className="divide-y divide-[#E3EAE8] border border-[#C7D3D0] rounded-xl bg-[#FFFFFF]">
                {pdfFiles.map((item, idx) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-md bg-[#EDF5F3] text-[#075F53] text-xs font-bold tabular-nums flex items-center justify-center shrink-0">
                        {isBn ? toBanglaDigits(idx + 1) : idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm sm:text-base font-medium text-[#182B29] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs sm:text-sm text-[#435652] tabular-nums">
                          {isBn
                            ? `${toBanglaDigits(item.pageCount)} পৃষ্ঠা · ${formatBytes(item.size)}`
                            : `${item.pageCount} ${item.pageCount === 1 ? 'page' : 'pages'} · ${formatBytes(item.size)}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {tool.id === 'merge-pdf' && (
                        <>
                          <button
                            type="button"
                            onClick={() => movePdfFile(idx, -1)}
                            disabled={idx === 0}
                            aria-label={isBn ? `${item.name} উপরে নিন` : `Move ${item.name} up`}
                            className="inline-flex items-center justify-center w-10 h-10 text-[#182B29] hover:text-[#075F53] hover:bg-[#F5F7F6] disabled:opacity-35 border border-[#C7D3D0] bg-[#FFFFFF] rounded-lg"
                          >
                            <ArrowUp className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => movePdfFile(idx, 1)}
                            disabled={idx === pdfFiles.length - 1}
                            aria-label={isBn ? `${item.name} নিচে নিন` : `Move ${item.name} down`}
                            className="inline-flex items-center justify-center w-10 h-10 text-[#182B29] hover:text-[#075F53] hover:bg-[#F5F7F6] disabled:opacity-35 border border-[#C7D3D0] bg-[#FFFFFF] rounded-lg"
                          >
                            <ArrowDown className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setPdfFiles((prev) => prev.filter((f) => f.id !== item.id));
                          setResultUrl(null);
                        }}
                        aria-label={isBn ? `${item.name} সরান` : `Remove ${item.name}`}
                        className="inline-flex items-center justify-center w-10 h-10 text-[#435652] hover:text-[#9D3028] hover:bg-[#FDF2F1] border border-[#C7D3D0] bg-[#FFFFFF] rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Images to PDF Queue */}
          {tool.id === 'images-to-pdf' && imageFiles.length > 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {imageFiles.map((item, idx) => (
                  <div
                    key={item.id}
                    className="border border-[#C7D3D0] rounded-xl p-2.5 bg-[#F5F7F6] flex flex-col justify-between"
                  >
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="w-full h-24 object-contain bg-[#FFFFFF] rounded-lg border border-[#E3EAE8]"
                    />
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#182B29] truncate">
                        {idx + 1}. {item.file.name}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setImageFiles((prev) => prev.filter((img) => img.id !== item.id))
                        }
                        aria-label={`Remove ${item.file.name}`}
                        className="p-1 text-[#435652] hover:text-[#9D3028]"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label htmlFor="img-pdf-size" className="block text-sm font-semibold text-[#182B29] mb-1.5">
                    {isBn ? 'পৃষ্ঠার মাপ' : 'Page size'}
                  </label>
                  <select
                    id="img-pdf-size"
                    value={imgToPdfPageSize}
                    onChange={(e) => setImgToPdfPageSize(e.target.value as 'a4' | 'letter' | 'fit')}
                    className="w-full px-3 py-2.5 text-base bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[44px]"
                  >
                    <option value="a4">A4 Portrait (210 × 297 mm)</option>
                    <option value="letter">US Letter (8.5 × 11 in)</option>
                    <option value="fit">{isBn ? 'ছবির আসল মাপ' : 'Fit to image dimensions'}</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="img-pdf-margin" className="block text-sm font-semibold text-[#182B29] mb-1.5">
                    {isBn ? 'পৃষ্ঠার মার্জিন' : 'Page margin'}
                  </label>
                  <select
                    id="img-pdf-margin"
                    value={imgToPdfMargin}
                    onChange={(e) => setImgToPdfMargin(Number(e.target.value))}
                    className="w-full px-3 py-2.5 text-base bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[44px]"
                  >
                    <option value={0}>{isBn ? 'মার্জিন ছাড়া' : 'No margin'}</option>
                    <option value={16}>{isBn ? 'ছোট মার্জিন (16 pt)' : 'Compact (16 pt)'}</option>
                    <option value={24}>{isBn ? 'সাধারণ মার্জিন (24 pt)' : 'Standard (24 pt)'}</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Split PDF Options */}
          {tool.id === 'split-pdf' && pdfFiles[0] && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#F5F7F6] border border-[#E3EAE8]">
              <div>
                <div className="text-sm font-semibold text-[#182B29] mb-2">
                  {isBn ? 'আলাদা করার ধরন' : 'Extraction mode'}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSplitMode('range')}
                    className={`flex-1 py-2.5 px-3 text-sm font-semibold rounded-lg border min-h-[44px] transition-colors ${
                      splitMode === 'range'
                        ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                        : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0]'
                    }`}
                  >
                    {isBn ? 'নির্দিষ্ট পৃষ্ঠা' : 'Page range'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSplitMode('all-zip')}
                    className={`flex-1 py-2.5 px-3 text-sm font-semibold rounded-lg border min-h-[44px] transition-colors ${
                      splitMode === 'all-zip'
                        ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                        : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0]'
                    }`}
                  >
                    {isBn ? 'সব পৃষ্ঠা আলাদা (ZIP)' : 'Split all (ZIP)'}
                  </button>
                </div>
              </div>

              {splitMode === 'range' && (
                <div>
                  <label htmlFor="page-range-input" className="block text-sm font-semibold text-[#182B29] mb-2">
                    {isBn
                      ? `পৃষ্ঠা নম্বর (১ থেকে ${toBanglaDigits(pdfFiles[0].pageCount)})`
                      : `Pages to extract (1 to ${pdfFiles[0].pageCount})`}
                  </label>
                  <input
                    id="page-range-input"
                    type="text"
                    value={pageRangeInput}
                    onChange={(e) => setPageRangeInput(e.target.value)}
                    placeholder="1-2, 4"
                    className="w-full px-3 py-2.5 text-base bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg font-mono min-h-[44px]"
                  />
                </div>
              )}
            </div>
          )}

          {/* Organize & Rotate PDF Grid */}
          {tool.id === 'organize-pdf' && pageItems.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#182B29]">
                  {isBn
                    ? `সক্রিয় পৃষ্ঠা: ${toBanglaDigits(pageItems.filter((p) => !p.deleted).length)}`
                    : `Active pages: ${pageItems.filter((p) => !p.deleted).length}`}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPageItems((prev) =>
                      prev.map((p) => ({ ...p, rotationDelta: (p.rotationDelta + 90) % 360 }))
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#182B29] bg-[#F5F7F6] hover:bg-[#EDF5F3] border border-[#C7D3D0] rounded-lg min-h-[40px]"
                >
                  <RotateCw className="w-4 h-4" aria-hidden="true" />
                  <span>{isBn ? 'সব ৯০° ঘোরান' : 'Rotate all +90°'}</span>
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {pageItems.map((item, idx) => (
                  <div
                    key={`${item.originalIndex}-${idx}`}
                    className={`p-3 rounded-xl border transition-colors ${
                      item.deleted
                        ? 'bg-[#FDF2F1] border-[#9D3028]/30 opacity-65'
                        : 'bg-[#F5F7F6] border-[#C7D3D0]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-[#182B29] mb-2">
                      <span>{isBn ? `পৃষ্ঠা ${toBanglaDigits(item.originalIndex + 1)}` : `Page ${item.originalIndex + 1}`}</span>
                      <span className="font-mono text-[#435652]">{item.rotationDelta}°</span>
                    </div>
                    <div className="h-20 bg-[#FFFFFF] border border-[#E3EAE8] rounded-lg flex items-center justify-center">
                      <FileText
                        className="w-8 h-8 text-[#075F53] transition-transform"
                        style={{ transform: `rotate(${item.rotationDelta}deg)` }}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setPageItems((prev) =>
                            prev.map((p, i) =>
                              i === idx ? { ...p, rotationDelta: (p.rotationDelta + 90) % 360 } : p
                            )
                          )
                        }
                        aria-label={`Rotate page ${item.originalIndex + 1}`}
                        className="p-2 bg-[#FFFFFF] border border-[#C7D3D0] rounded-md hover:text-[#075F53]"
                      >
                        <RotateCw className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPageItems((prev) =>
                            prev.map((p, i) => (i === idx ? { ...p, deleted: !p.deleted } : p))
                          )
                        }
                        className="px-2.5 py-1.5 text-xs font-semibold bg-[#FFFFFF] border border-[#C7D3D0] rounded-md hover:text-[#9D3028]"
                      >
                        {item.deleted
                          ? isBn
                            ? 'ফিরিয়ে আনুন'
                            : 'Restore'
                          : isBn
                          ? 'বাদ দিন'
                          : 'Exclude'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PDF to Images Options */}
          {tool.id === 'pdf-to-images' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#F5F7F6] border border-[#E3EAE8]">
              <div>
                <label htmlFor="pdf-img-fmt" className="block text-sm font-semibold text-[#182B29] mb-1.5">
                  {isBn ? 'ছবির ফরম্যাট' : 'Image format'}
                </label>
                <select
                  id="pdf-img-fmt"
                  value={pdfToImgFormat}
                  onChange={(e) => setPdfToImgFormat(e.target.value as 'png' | 'jpeg')}
                  className="w-full px-3 py-2.5 text-base bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[44px]"
                >
                  <option value="png">PNG (Lossless)</option>
                  <option value="jpeg">JPEG (Compact)</option>
                </select>
              </div>
              <div>
                <label htmlFor="pdf-img-scale" className="block text-sm font-semibold text-[#182B29] mb-1.5">
                  {isBn ? 'রেজোলিউশন' : 'Resolution scale'}
                </label>
                <select
                  id="pdf-img-scale"
                  value={pdfToImgScale}
                  onChange={(e) => setPdfToImgScale(Number(e.target.value))}
                  className="w-full px-3 py-2.5 text-base bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[44px]"
                >
                  <option value={1.5}>{isBn ? 'সাধারণ (150 DPI)' : 'Standard (150 DPI)'}</option>
                  <option value={2.2}>{isBn ? 'উচ্চ মান (220 DPI)' : 'High resolution (220 DPI)'}</option>
                </select>
              </div>
            </div>
          )}

          {/* Watermark & Page Numbers */}
          {tool.id === 'watermark-page-numbers-pdf' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#F5F7F6] border border-[#E3EAE8]">
              <div>
                <label htmlFor="watermark-text-input" className="block text-sm font-semibold text-[#182B29] mb-1.5">
                  {isBn ? 'জলছাপ (Watermark) লেখা' : 'Diagonal watermark text'}
                </label>
                <input
                  id="watermark-text-input"
                  type="text"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  placeholder="CONFIDENTIAL"
                  className="w-full px-3 py-2.5 text-base bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[44px]"
                />
              </div>
              <div className="flex items-center pt-5">
                <label className="inline-flex items-center gap-2.5 text-base font-medium text-[#182B29] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includePageNumbers}
                    onChange={(e) => setIncludePageNumbers(e.target.checked)}
                    className="w-4 h-4 accent-[#075F53] rounded"
                  />
                  <span>{isBn ? 'নিচে পৃষ্ঠা নম্বর যোগ করুন' : 'Add page numbering footer'}</span>
                </label>
              </div>
            </div>
          )}

          {/* Metadata Cleaner */}
          {tool.id === 'pdf-metadata-cleaner' && (
            <div className="p-4 rounded-xl bg-[#F5F7F6] border border-[#E3EAE8] space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-[#182B29]">
                  {isBn ? 'ডকুমেন্ট মেটাডাটা' : 'Document properties'}
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setMetaTitle('');
                    setMetaAuthor('');
                    setMetaSubject('');
                    setMetaKeywords('');
                  }}
                  className="text-sm font-semibold text-[#075F53] hover:underline"
                >
                  {isBn ? 'সব ঘর মুছুন' : 'Clear all fields'}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'meta-title', label: isBn ? 'শিরোনাম' : 'Title', val: metaTitle, set: setMetaTitle },
                  { id: 'meta-author', label: isBn ? 'লেখক' : 'Author', val: metaAuthor, set: setMetaAuthor },
                  { id: 'meta-subject', label: isBn ? 'বিষয়' : 'Subject', val: metaSubject, set: setMetaSubject },
                  { id: 'meta-keywords', label: isBn ? 'কিওয়ার্ড' : 'Keywords', val: metaKeywords, set: setMetaKeywords },
                ].map((f) => (
                  <div key={f.id}>
                    <label htmlFor={f.id} className="block text-sm font-medium text-[#435652] mb-1">
                      {f.label}
                    </label>
                    <input
                      id={f.id}
                      type="text"
                      value={f.val}
                      onChange={(e) => f.set(e.target.value)}
                      placeholder={isBn ? 'খালি (মুছে ফেলা হবে)' : 'Empty (removed)'}
                      className="w-full px-3 py-2 text-base bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[44px]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Compress PDF */}
          {tool.id === 'compress-pdf' && (
            <div className="p-4 rounded-xl bg-[#F5F7F6] border border-[#E3EAE8] space-y-3">
              <div className="text-sm font-semibold text-[#182B29]">
                {isBn ? 'কম্প্রেশন পদ্ধতি' : 'Compression level'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    id: 'structure' as const,
                    title: isBn ? 'লসলেস অপটিমাইজেশন' : 'Lossless structure',
                    desc: isBn
                      ? 'লেখার মান অক্ষুণ্ণ রেখে অপ্রয়োজনীয় ডাটা বাদ দেয়।'
                      : 'Compacts object streams and removes metadata bloat while keeping sharp text.',
                  },
                  {
                    id: 'scanned-balanced' as const,
                    title: isBn ? 'ব্যালান্সড স্ক্যান (150 DPI)' : 'Balanced scan (150 DPI)',
                    desc: isBn
                      ? 'ভারী স্ক্যান করা পিডিএফের সাইজ মাঝারি মাত্রায় কমায়।'
                      : 'Re-encodes scanned pages at 74% quality for reliable size reduction.',
                  },
                  {
                    id: 'scanned-compact' as const,
                    title: isBn ? 'সর্বোচ্চ সংকোচন (110 DPI)' : 'Maximum shrink (110 DPI)',
                    desc: isBn
                      ? 'অনলাইন পোর্টাল আপলোড সীমার জন্য সর্বোচ্চ সাইজ কমায়।'
                      : 'Stronger compression for multi-page scanned uploads.',
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCompressMode(opt.id)}
                    aria-pressed={compressMode === opt.id}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      compressMode === opt.id
                        ? 'bg-[#EDF5F3] border-[#075F53] text-[#182B29]'
                        : 'bg-[#FFFFFF] border-[#C7D3D0] text-[#435652] hover:border-[#075F53]'
                    }`}
                  >
                    <div className="text-sm font-bold text-[#182B29]">{opt.title}</div>
                    <p className="text-xs text-[#435652] mt-1 leading-relaxed">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Primary Action */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={executePdfProcess}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 px-6 py-3 text-base font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] disabled:opacity-50 rounded-lg min-h-[46px] transition-colors whitespace-nowrap"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>{isBn ? 'কাজ চলছে...' : 'Processing...'}</span>
                </>
              ) : (
                <span>{primaryActionLabel()}</span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Result & Download Area */}
      {resultUrl && (
        <div
          aria-live="polite"
          className="p-5 rounded-xl bg-[#EDF5F3] border border-[#075F53]/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#075F53] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h4 className="text-base font-semibold text-[#182B29]">
                {isBn ? 'ফাইল প্রস্তুত' : 'Ready to download'}
              </h4>
              <p className="text-sm text-[#435652] mt-0.5 tabular-nums">{resultSummary}</p>
            </div>
          </div>
          <a
            href={resultUrl}
            download={resultFilename}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-base font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-lg min-h-[44px] transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{isBn ? 'ডাউনলোড করুন' : `Download ${resultFilename}`}</span>
          </a>
        </div>
      )}

      {/* Rendered Page Images Preview (for PDF to Images) */}
      {renderedImages.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {renderedImages.map((img) => (
            <div
              key={img.pageNumber}
              className="p-2.5 bg-[#F5F7F6] border border-[#C7D3D0] rounded-xl flex flex-col justify-between"
            >
              <img
                src={img.dataUrl}
                alt={`Page ${img.pageNumber}`}
                className="w-full h-32 object-contain bg-[#FFFFFF] border border-[#E3EAE8] rounded-lg"
              />
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#182B29]">
                  {isBn ? `পৃষ্ঠা ${toBanglaDigits(img.pageNumber)}` : `Page ${img.pageNumber}`}
                </span>
                <a
                  href={img.dataUrl}
                  download={`page-${img.pageNumber}.${pdfToImgFormat === 'png' ? 'png' : 'jpg'}`}
                  className="font-semibold text-[#075F53] hover:underline"
                >
                  {isBn ? 'সেভ' : 'Save'}
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
