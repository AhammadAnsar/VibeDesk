/**
 * VibeDesk Centralized Tool Registry
 * Defines all categories, subcategories, and published/planned tools.
 * Only tools with status === 'published' are exposed as active tools on the public portal.
 */

import { BATCH_3_4_5_CALCULATOR_TOOLS } from './calculatorBatch345Entries';

export type ToolCategorySlug =
  | 'pdf'
  | 'images'
  | 'calculators'
  | 'converters'
  | 'text-tools'
  | 'file-utilities';

export type WorkspaceType = 'file' | 'calculator' | 'text';

export type ToolStatus = 'planned' | 'in-development' | 'testing' | 'published';

export interface ToolFAQ {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  id: string;
  name: string;
  slug: string;
  aliases?: string[]; // Additional slugs or 'category/slug' aliases that resolve to this canonical tool
  category: ToolCategorySlug;
  subcategory: string;
  icon: string;
  shortDescription: string;
  introduction: string;
  searchKeywords: string[];
  supportedInputs: string[];
  supportedOutputs: string[];
  workspaceType: WorkspaceType;
  processingEngine: string;
  engineId?: string;
  policyVersion?: string;
  localeSupport?: Array<'en' | 'bn'>;
  status: ToolStatus;
  publishedAt: string; // YYYY-MM-DD
  featuredPriority?: number; // Lower number = higher priority in Featured/Popular Picks
  verifiedCapabilities: string[];
  limitations: string[];
  instructions: string[];
  faqs: ToolFAQ[];
  seoMetadata: {
    title: string;
    description: string;
  };
}

export interface CategoryDefinition {
  slug: ToolCategorySlug;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  accentColor: string;
  subcategories: string[];
  faqs: ToolFAQ[];
}

export const CATEGORIES: CategoryDefinition[] = [
  {
    slug: 'pdf',
    name: 'PDF Management',
    shortName: 'PDF Management',
    description:
      'Combine, split, reorder, rotate, watermark, and convert PDF documents directly in your browser without uploading files to external servers.',
    icon: 'FileText',
    accentColor: '#075F53',
    subcategories: [
      'Organize PDF',
      'Convert PDF',
      'Edit & Annotate PDF',
      'PDF Security & Metadata',
    ],
    faqs: [
      {
        question: 'Are my PDF documents uploaded to any server?',
        answer:
          'No. All PDF operations in VibeDesk run locally inside your web browser using WebAssembly and JavaScript document processing. Your files never leave your device.',
      },
      {
        question: 'What is the maximum PDF file size supported?',
        answer:
          'Because processing happens in your device memory, files up to 100 MB (or up to 150 pages) process smoothly on most modern computers and mobile devices.',
      },
    ],
  },
  {
    slug: 'images',
    name: 'Image Tools',
    shortName: 'Image Tools',
    description:
      'Compress, resize, convert formats, crop, rotate, and inspect image metadata locally with side-by-side quality and file-size comparisons.',
    icon: 'Image',
    accentColor: '#0D9488',
    subcategories: ['Optimize', 'Convert', 'Edit', 'Utilities'],
    faqs: [
      {
        question: 'Which image formats are supported in the browser?',
        answer:
          'VibeDesk supports JPG/JPEG, PNG, and WebP for full reading, compression, resizing, and conversion using native HTML5 Canvas rendering.',
      },
      {
        question: 'Does compressing an image strip its transparency?',
        answer:
          'PNG and WebP formats preserve alpha transparency. Converting a transparent image to JPEG automatically fills transparent areas with a clean white background.',
      },
    ],
  },
  {
    slug: 'calculators',
    name: 'Calculators',
    shortName: 'Calculators',
    description:
      'Practical, high-precision calculators for everyday arithmetic, percentages, financial loans, tax rates, and calendar date durations.',
    icon: 'Calculator',
    accentColor: '#075F53',
    subcategories: ['Everyday', 'Financial', 'Date & Time', 'Government Services & Fees'],
    faqs: [
      {
        question: 'Do VibeDesk calculators store my financial inputs?',
        answer:
          'Never. Every calculation executes immediately in memory and is cleared when you leave or reset the workspace.',
      },
      {
        question: 'How is monthly loan EMI calculated?',
        answer:
          'We use the standard reducing-balance amortization formula: EMI = P × r × (1 + r)^n / ((1 + r)^n - 1), where P is principal, r is monthly interest rate, and n is total monthly installments.',
      },
    ],
  },
  {
    slug: 'converters',
    name: 'Converters',
    shortName: 'Converters',
    description:
      'Instant unit and data format converters for length, weight, temperature, area, digital storage, CSV/JSON datasets, and Base64/URL strings.',
    icon: 'ArrowLeftRight',
    accentColor: '#0D9488',
    subcategories: ['Measurement Converters', 'File & Data Converters'],
    faqs: [
      {
        question: 'What is the difference between Decimal (MB/GB) and Binary (MiB/GiB) storage units?',
        answer:
          'Decimal storage units use powers of 1,000 (1 GB = 1,000,000,000 bytes), while Binary IEC units use powers of 1,024 (1 GiB = 1,073,741,824 bytes). Our converter supports both.',
      },
    ],
  },
  {
    slug: 'text-tools',
    name: 'Text & Developer Tools',
    shortName: 'Text & Dev',
    description:
      'Clean utilities for comparing text diffs, counting words and reading time, converting text case, formatting JSON, and deduplicating lines.',
    icon: 'Code2',
    accentColor: '#075F53',
    subcategories: ['Analysis & Diff', 'Text Manipulation', 'Developer Formatting'],
    faqs: [
      {
        question: 'Can I compare code snippets with the Text Compare tool?',
        answer:
          'Yes. The line-by-line diff engine preserves indentation and monospace formatting, making it ideal for comparing configuration files, code blocks, or prose.',
      },
    ],
  },
  {
    slug: 'file-utilities',
    name: 'File Utilities',
    shortName: 'File Utilities',
    description:
      'Create ZIP archives from multiple files or verify cryptographic SHA-256 and SHA-1 file checksums locally in your browser.',
    icon: 'FolderArchive',
    accentColor: '#0D9488',
    subcategories: ['Archiving', 'Integrity & Checksums'],
    faqs: [
      {
        question: 'How are SHA-256 checksums computed without uploading the file?',
        answer:
          'VibeDesk uses the native browser Web Crypto API (crypto.subtle.digest) to compute cryptographic hashes directly from your local file buffer.',
      },
    ],
  },
];

export const TOOL_REGISTRY: ToolDefinition[] = [
  // ==========================================
  // 1. PDF MANAGEMENT
  // ==========================================
  {
    id: 'merge-pdf',
    name: 'Merge PDF',
    slug: 'merge-pdf',
    category: 'pdf',
    subcategory: 'Organize PDF',
    icon: 'Files',
    shortDescription: 'Combine multiple PDF documents into a single ordered file.',
    introduction:
      'Select two or more PDF files, arrange them in your preferred sequence, and merge them into a single clean PDF document right in your browser.',
    searchKeywords: ['combine pdf', 'join pdf', 'merge pdf files', 'binder', 'concatenate pdf'],
    supportedInputs: ['application/pdf (.pdf)'],
    supportedOutputs: ['Merged PDF Document (.pdf)'],
    workspaceType: 'file',
    processingEngine: 'pdf-lib client-side document assembly',
    status: 'published',
    publishedAt: '2026-09-10',
    featuredPriority: 1,
    verifiedCapabilities: [
      'Preserves original page dimensions and vector text quality',
      'Supports drag-and-drop or button-based file reordering',
      'Generates a built-in sample multi-file pair for instant testing',
    ],
    limitations: [
      'Password-encrypted PDFs must be unlocked before merging',
      'Recommended combined size up to 100 MB per session',
    ],
    instructions: [
      'Select two or more PDF files from your device (or load our sample PDFs).',
      'Use the Up and Down controls to arrange the exact document order.',
      'Click "Merge PDFs" and download your combined file immediately.',
    ],
    faqs: [
      {
        question: 'Does merging PDFs reduce text or image quality?',
        answer: 'No. Pages are copied directly at the byte stream level without re-compressing content.',
      },
    ],
    seoMetadata: {
      title: 'Merge PDF Files Online – Free, Private Browser Merger | VibeDesk',
      description: 'Combine multiple PDF files into one document in seconds. 100% local browser processing with zero server uploads.',
    },
  },
  {
    id: 'split-pdf',
    name: 'Split & Extract PDF',
    slug: 'split-pdf',
    category: 'pdf',
    subcategory: 'Organize PDF',
    icon: 'Scissors',
    shortDescription: 'Extract specific page ranges or split a PDF into separate pages.',
    introduction:
      'Extract selected pages into a new PDF file or split every page of a document into individual PDF files packaged in a convenient ZIP archive.',
    searchKeywords: ['split pdf', 'extract pages', 'separate pdf', 'cut pdf', 'page range'],
    supportedInputs: ['application/pdf (.pdf)'],
    supportedOutputs: ['Extracted PDF (.pdf) or ZIP of individual pages (.zip)'],
    workspaceType: 'file',
    processingEngine: 'pdf-lib + JSZip local extraction',
    status: 'published',
    publishedAt: '2026-09-12',
    featuredPriority: 3,
    verifiedCapabilities: [
      'Custom page range syntax (e.g., 1-3, 5)',
      'One-click extraction into a single PDF or individual page PDFs in a ZIP archive',
    ],
    limitations: ['Encrypted PDFs cannot be split without removing password protection first'],
    instructions: [
      'Select a PDF document from your device.',
      'Choose whether to extract a custom page range into one PDF or split all pages into separate files.',
      'Click "Process PDF" and download the resulting file.',
    ],
    faqs: [
      {
        question: 'How do I format custom page ranges?',
        answer: 'Use commas and hyphens, such as "1-3, 5, 8-10" to include pages 1, 2, 3, 5, 8, 9, and 10.',
      },
    ],
    seoMetadata: {
      title: 'Split PDF & Extract Pages Locally – Free Online Tool | VibeDesk',
      description: 'Extract specific pages from a PDF or split every page into separate files directly in your browser.',
    },
  },
  {
    id: 'organize-pdf',
    name: 'Organize & Rotate PDF',
    slug: 'organize-pdf',
    category: 'pdf',
    subcategory: 'Organize PDF',
    icon: 'LayoutGrid',
    shortDescription: 'Reorder, rotate individual pages, or remove unwanted pages from a PDF.',
    introduction:
      'Inspect every page of your PDF visually, rotate pages in 90-degree increments, reorder their sequence, or delete unnecessary pages before saving a clean document.',
    searchKeywords: ['reorder pdf', 'rotate pdf', 'delete pdf pages', 'remove pages', 'rearrange pdf'],
    supportedInputs: ['application/pdf (.pdf)'],
    supportedOutputs: ['Organized PDF (.pdf)'],
    workspaceType: 'file',
    processingEngine: 'pdf-lib + pdfjs-dist page inspector',
    status: 'published',
    publishedAt: '2026-09-18',
    featuredPriority: 6,
    verifiedCapabilities: [
      'Individual page rotation (90°, 180°, 270°)',
      'Page reordering and single-page deletion',
      'Batch rotate all pages clockwise or counter-clockwise',
    ],
    limitations: ['At least one page must remain in the document to export'],
    instructions: [
      'Load a PDF file to inspect its page list.',
      'Use the rotate, move left/right, or remove buttons on any page card.',
      'Click "Export Organized PDF" to save your updated document.',
    ],
    faqs: [
      {
        question: 'Is the rotation permanent in the downloaded file?',
        answer: 'Yes. The new page orientation metadata is written directly into the exported PDF structure.',
      },
    ],
    seoMetadata: {
      title: 'Organize, Reorder & Rotate PDF Pages Online | VibeDesk',
      description: 'Rearrange page order, rotate upside-down PDF pages, and delete unwanted pages privately in your browser.',
    },
  },
  {
    id: 'pdf-to-images',
    name: 'PDF to Images',
    slug: 'pdf-to-images',
    category: 'pdf',
    subcategory: 'Convert PDF',
    icon: 'FileImage',
    shortDescription: 'Render PDF pages into high-resolution PNG or JPG images.',
    introduction:
      'Convert every page of a PDF document into crisp PNG or JPEG images at configurable DPI scale, downloadable individually or bundled as a ZIP archive.',
    searchKeywords: ['pdf to png', 'pdf to jpg', 'rasterize pdf', 'save pdf as image', 'export pdf pages'],
    supportedInputs: ['application/pdf (.pdf)'],
    supportedOutputs: ['PNG (.png), JPEG (.jpg), or ZIP archive (.zip)'],
    workspaceType: 'file',
    processingEngine: 'Mozilla PDF.js HTML5 Canvas renderer',
    status: 'published',
    publishedAt: '2026-09-25',
    verifiedCapabilities: [
      'Selectable output format (PNG or JPEG)',
      'Adjustable render resolution (Standard 1.5x or High-Res 2.5x)',
      'Download individual page images or all pages as a single ZIP',
    ],
    limitations: ['Very large page counts (>50 pages) at High-Res scale may take several seconds to render'],
    instructions: [
      'Select your PDF file.',
      'Choose PNG or JPEG output format and resolution scale.',
      'Click "Render Pages to Images" and download individual images or the full ZIP package.',
    ],
    faqs: [
      {
        question: 'Should I choose PNG or JPEG for PDF pages?',
        answer: 'Choose PNG for sharp text documents and diagrams, or JPEG for photo-heavy brochures with smaller file sizes.',
      },
    ],
    seoMetadata: {
      title: 'Convert PDF to PNG or JPG Images Locally | VibeDesk',
      description: 'Turn PDF pages into high-resolution PNG or JPG images right in your browser without uploading files.',
    },
  },
  {
    id: 'images-to-pdf',
    name: 'Images to PDF',
    slug: 'images-to-pdf',
    category: 'pdf',
    subcategory: 'Convert PDF',
    icon: 'FilePlus2',
    shortDescription: 'Compile JPG, PNG, or WebP images into a clean multi-page PDF.',
    introduction:
      'Turn photos, scanned receipts, or screenshots into a standardized PDF document with configurable page size (A4, Letter, or Fit-to-Image) and margins.',
    searchKeywords: ['jpg to pdf', 'png to pdf', 'photos to pdf', 'combine images to pdf'],
    supportedInputs: ['image/jpeg (.jpg)', 'image/png (.png)', 'image/webp (.webp)'],
    supportedOutputs: ['PDF Document (.pdf)'],
    workspaceType: 'file',
    processingEngine: 'pdf-lib image embedding engine',
    status: 'published',
    publishedAt: '2026-09-28',
    verifiedCapabilities: [
      'Supports A4, US Letter, or automatic Fit-to-Image page geometry',
      'Configurable page margins (None, Compact, Standard)',
      'Automatic WebP/PNG/JPEG normalization',
    ],
    limitations: ['Animated WebP or GIF files only embed their first frame'],
    instructions: [
      'Add one or more JPG, PNG, or WebP images.',
      'Arrange their order and select page size (A4, Letter, or Fit to Image).',
      'Click "Generate PDF" to download your compiled document.',
    ],
    faqs: [
      {
        question: 'Will my images be stretched to fit the page?',
        answer: 'No. Images are proportionally scaled and centered within the page margins so aspect ratios are never distorted.',
      },
    ],
    seoMetadata: {
      title: 'Convert Images to PDF (JPG, PNG, WebP) Online | VibeDesk',
      description: 'Combine multiple JPG, PNG, or WebP images into a single PDF document with custom page sizes and margins.',
    },
  },
  {
    id: 'watermark-page-numbers-pdf',
    name: 'Watermark & Page Numbers',
    slug: 'watermark-pdf',
    category: 'pdf',
    subcategory: 'Edit & Annotate PDF',
    icon: 'Stamp',
    shortDescription: 'Stamp custom text watermarks and formatted page numbers onto PDF pages.',
    introduction:
      'Add diagonal or header/footer text watermarks (such as "CONFIDENTIAL" or "DRAFT") and automatic page numbering ("Page 1 of N") across your PDF.',
    searchKeywords: ['watermark pdf', 'add page numbers pdf', 'stamp pdf', 'footer pdf', 'confidential stamp'],
    supportedInputs: ['application/pdf (.pdf)'],
    supportedOutputs: ['Stamped PDF (.pdf)'],
    workspaceType: 'file',
    processingEngine: 'pdf-lib vector typography overlay',
    status: 'published',
    publishedAt: '2026-10-08',
    verifiedCapabilities: [
      'Custom watermark text with adjustable opacity and diagonal/centered placement',
      'Automatic page numbering in bottom-center or bottom-right formats',
    ],
    limitations: ['Uses standard embedded Helvetica typography for universal PDF viewer compatibility'],
    instructions: [
      'Select a PDF document.',
      'Configure optional watermark text and/or enable automatic page numbering.',
      'Click "Apply to PDF" and download the updated document.',
    ],
    faqs: [
      {
        question: 'Can I add page numbers without adding a watermark?',
        answer: 'Yes. Simply leave the watermark text blank or toggle only the Page Numbers option.',
      },
    ],
    seoMetadata: {
      title: 'Add Watermark & Page Numbers to PDF Locally | VibeDesk',
      description: 'Stamp custom text watermarks and automatic page numbers onto any PDF document in your browser.',
    },
  },
  {
    id: 'pdf-metadata-cleaner',
    name: 'PDF Metadata Editor & Cleaner',
    slug: 'pdf-metadata',
    category: 'pdf',
    subcategory: 'PDF Security & Metadata',
    icon: 'ShieldCheck',
    shortDescription: 'Inspect, edit, or strip hidden author, title, and producer metadata from a PDF.',
    introduction:
      'Before sharing a PDF publicly, inspect its embedded document properties and either strip all identifying metadata or set clean custom Title and Author fields.',
    searchKeywords: ['remove pdf metadata', 'clean pdf properties', 'edit pdf author', 'pdf privacy'],
    supportedInputs: ['application/pdf (.pdf)'],
    supportedOutputs: ['Sanitized PDF (.pdf)'],
    workspaceType: 'file',
    processingEngine: 'pdf-lib document catalog sanitizer',
    status: 'published',
    publishedAt: '2026-10-12',
    verifiedCapabilities: [
      'Reads existing Title, Author, Subject, Creator, and Producer tags',
      'One-click "Strip All Metadata" privacy mode or custom field editing',
    ],
    limitations: ['Does not alter visible text inside the document body'],
    instructions: [
      'Load a PDF file to view its current embedded metadata fields.',
      'Click "Clear All Fields" to strip identifying tags, or enter updated values.',
      'Click "Save Clean PDF" to download the sanitized file.',
    ],
    faqs: [
      {
        question: 'Why should I remove PDF metadata before publishing?',
        answer: 'Word processors and PDF printers often embed your computer username, software version, and organization name in hidden document properties.',
      },
    ],
    seoMetadata: {
      title: 'Remove or Edit PDF Metadata Online – Privacy Sanitizer | VibeDesk',
      description: 'View, edit, or completely strip hidden author, creator, and title metadata from PDF files locally.',
    },
  },
  {
    id: 'compress-pdf',
    name: 'Compress & Optimize PDF',
    slug: 'compress-pdf',
    aliases: ['reduce-pdf-size', 'shrink-pdf'],
    category: 'pdf',
    subcategory: 'Organize PDF',
    icon: 'Minimize2',
    shortDescription: 'Reduce PDF file size locally by stripping metadata bloat or re-encoding scanned pages.',
    introduction:
      'Shrink oversized PDF documents for email attachments, government e-filing portals, or job applications with honest before-and-after byte comparison.',
    searchKeywords: [
      'compress pdf',
      'reduce pdf size',
      'shrink pdf below 500kb',
      'optimize pdf online',
      'pdf size reducer',
    ],
    supportedInputs: ['application/pdf (.pdf)'],
    supportedOutputs: ['Optimized PDF Document (.pdf) with exact byte comparison'],
    workspaceType: 'file',
    processingEngine: 'pdf-lib object stream compactor & PDF.js canvas re-encoder',
    engineId: 'pdf-compressor-v1',
    status: 'published',
    publishedAt: '2026-11-10',
    featuredPriority: 4,
    verifiedCapabilities: [
      'Lossless Structure Mode: Strips redundant metadata catalogs and compacts PDF object streams while keeping selectable vector text',
      'Scanned Page Compression Mode: Re-encodes heavy scanned PDF pages at Balanced (150 DPI) or Compact (110 DPI) JPEG quality',
      'Honest byte comparison: Never replaces a file if the re-encoded size would exceed the original input size',
    ],
    limitations: [
      'Scanned Page Compression Mode rasterizes pages to compressed images (best for image-heavy scans; use Structure Mode to preserve selectable text)',
    ],
    instructions: [
      'Select your PDF document (or load the built-in sample PDF).',
      'Choose Lossless Structure Optimization (keeps selectable text) or Scanned Page Re-encoding (maximum size reduction for scanned PDFs).',
      'Click "Compress PDF" to inspect the exact before/after KB size and download the smaller file.',
    ],
    faqs: [
      {
        question: 'Why do some text-only PDFs shrink by only a few kilobytes?',
        answer:
          'Pure vector text PDFs are already tightly Flate-compressed. The largest reductions (40–80%) occur on scanned documents or PDFs containing uncompressed camera photos.',
      },
    ],
    seoMetadata: {
      title: 'Compress PDF Online – Local PDF Size Reducer | VibeDesk',
      description:
        'Reduce PDF file size locally in your browser with structure optimization and scanned-page JPEG compression. Zero server uploads.',
    },
  },

  // ==========================================
  // 2. IMAGE TOOLS
  // ==========================================
  {
    id: 'compress-image',
    name: 'Compress Image',
    slug: 'compress-image',
    category: 'images',
    subcategory: 'Optimize',
    icon: 'Minimize2',
    shortDescription: 'Reduce JPG, PNG, and WebP file size with live visual quality comparison.',
    introduction:
      'Shrink image file sizes for faster web loading or email attachments while inspecting before-and-after clarity and exact byte savings in real time.',
    searchKeywords: ['reduce image size', 'shrink photo', 'optimize image', 'compress jpg', 'compress png', 'compress webp'],
    supportedInputs: ['image/jpeg (.jpg)', 'image/png (.png)', 'image/webp (.webp)'],
    supportedOutputs: ['Compressed JPEG, WebP, or optimized PNG'],
    workspaceType: 'file',
    processingEngine: 'Browser Canvas quantization & encoder',
    status: 'published',
    publishedAt: '2026-09-14',
    featuredPriority: 2,
    verifiedCapabilities: [
      'Interactive quality slider (10% to 95%) with live byte-size recalculation',
      'Optional maximum width downscaling for large camera photos',
      'Side-by-side original vs. compressed preview and exact percentage saved',
    ],
    limitations: ['Lossless PNG files achieve highest size reduction when output as WebP or JPEG'],
    instructions: [
      'Drop an image file (or load our built-in sample photograph).',
      'Adjust the quality slider and output format to balance visual sharpness and file size.',
      'Compare the before/after preview and click "Download Compressed Image".',
    ],
    faqs: [
      {
        question: 'Why does switching to WebP reduce file size so much?',
        answer: 'WebP uses modern predictive coding that typically achieves 25–35% smaller file sizes than JPEG at equivalent visual quality.',
      },
    ],
    seoMetadata: {
      title: 'Compress Images Online – Reduce JPG, PNG & WebP Size Locally | VibeDesk',
      description: 'Reduce image file size in your browser with instant before/after preview and exact byte comparison.',
    },
  },
  {
    id: 'resize-image',
    name: 'Resize Image & Govt Job Photo / Attachment Optimizer',
    slug: 'resize-image',
    aliases: [
      'teletalk-photo-resizer',
      'bd-job-photo-resizer',
      'signature-resizer',
      'passport-photo-resizer',
      'government-file-optimizer',
      'mygov-attachment-validator',
    ],
    category: 'images',
    subcategory: 'Optimize',
    icon: 'Scaling',
    shortDescription: 'Resize images by pixels, percentage, target KB size (50KB/100KB), or Teletalk BD Job Photo & Signature presets.',
    introduction:
      'Resize images to exact pixel dimensions, compress to a strict maximum KB target (such as ≤100 KB or ≤50 KB), or apply verified Bangladesh Teletalk Government Job Photo (300×300 px) and Signature (300×80 px) presets with Fit, Center-Crop, or White-Pad modes.',
    searchKeywords: [
      'resize image',
      'teletalk photo resizer',
      '300x300 photo converter',
      '300x80 signature resizer',
      'reduce image to 100kb',
      'reduce image to 50kb',
      'bcs photo resizer',
      'passport photo size bd',
    ],
    supportedInputs: ['image/jpeg', 'image/png', 'image/webp'],
    supportedOutputs: ['Resized JPG, PNG, or WebP validated against pixel & KB limits'],
    workspaceType: 'file',
    processingEngine: 'HTML5 Canvas interpolation + Binary-Search Target-KB Encoder',
    engineId: 'image-resize-kb-v2',
    policyVersion: 'Teletalk BD Standard Circular Spec (300x300 ≤100KB Photo, 300x80 ≤60KB Signature)',
    localeSupport: ['en', 'bn'],
    status: 'published',
    publishedAt: '2026-09-19',
    featuredPriority: 5,
    verifiedCapabilities: [
      'Verified Bangladesh Job Presets: Teletalk Photo (300×300 px, JPG, ≤100 KB), Teletalk Signature (300×80 px, JPG, ≤60 KB), and Passport / BDRIS (450×570 px)',
      'Target Max File Size (KB) binary-search encoder (30 KB, 50 KB, 60 KB, 100 KB, 200 KB) reporting exact decimal KB & binary KiB',
      'Explicit Fit Mode selector: Center-Crop (no stretching), Pad with White Background, or Exact Stretch',
    ],
    limitations: ['Upscaling low-resolution images beyond original dimensions cannot invent new optical detail'],
    instructions: [
      'Select a photo or signature image from your device (or click a Teletalk / Target-KB preset).',
      'Choose your dimension mode (Teletalk Photo 300×300, Signature 300×80, Custom Pixels, or Percentage) and Fit/Crop mode.',
      'Optionally enable a strict Target Max KB limit (e.g., 100 KB or 60 KB), verify the green compliance badge, and download.',
    ],
    faqs: [
      {
        question: 'What are the official Teletalk job application photo and signature specifications in Bangladesh?',
        answer:
          'Standard Teletalk Bangladesh government job circulars require a color photo of exactly 300 × 300 pixels (JPG, maximum 100 KB) and a signature of 300 × 80 pixels (JPG, maximum 60 KB).',
      },
      {
        question: 'How does Target KB mode prevent my photo from exceeding 100 KB or 50 KB?',
        answer:
          'VibeDesk runs an in-browser binary search across JPEG/WebP quantization levels (and optional gentle downscaling if needed) until the actual encoded Blob byte size is strictly below your target KB ceiling.',
      },
    ],
    seoMetadata: {
      title: 'Resize Image to 300x300, 300x80 & Target KB (Teletalk Photo Resizer) | VibeDesk',
      description:
        'Resize images by pixels, percentage, or target KB (50KB, 100KB). Includes one-click Bangladesh Teletalk Job Photo (300x300) and Signature (300x80) presets.',
    },
  },
  {
    id: 'convert-image',
    name: 'Convert Image Format',
    slug: 'convert-image',
    category: 'images',
    subcategory: 'Convert',
    icon: 'RefreshCw',
    shortDescription: 'Convert images seamlessly between PNG, JPG, and WebP formats.',
    introduction:
      'Switch image files between modern WebP, universal JPEG, and lossless PNG formats with configurable background fill for transparent layers.',
    searchKeywords: ['webp to png', 'png to jpg', 'jpg to webp', 'image converter', 'change image format'],
    supportedInputs: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    supportedOutputs: ['PNG (.png), JPEG (.jpg), WebP (.webp)'],
    workspaceType: 'file',
    processingEngine: 'Native Canvas MIME transcoder',
    status: 'published',
    publishedAt: '2026-09-22',
    verifiedCapabilities: [
      'Instant conversion between PNG, JPEG, and WebP',
      'Automatic white or custom matte background when converting transparent PNG/WebP to JPEG',
    ],
    limitations: ['Browser security policies restrict exporting to proprietary RAW formats'],
    instructions: [
      'Load your source image.',
      'Choose your target output format (PNG, JPEG, or WebP).',
      'Download the converted image file immediately.',
    ],
    faqs: [
      {
        question: 'What happens to transparency when converting PNG to JPG?',
        answer: 'Because JPEG does not support transparent pixels, VibeDesk fills transparent areas with a clean solid background color (white by default).',
      },
    ],
    seoMetadata: {
      title: 'Image Format Converter – PNG, JPG & WebP in Browser | VibeDesk',
      description: 'Convert WebP to PNG, PNG to JPG, or JPG to WebP instantly on your device without uploading files.',
    },
  },
  {
    id: 'crop-rotate-image',
    name: 'Crop, Rotate & Flip Image',
    slug: 'crop-rotate-image',
    category: 'images',
    subcategory: 'Edit',
    icon: 'Crop',
    shortDescription: 'Rotate 90°, flip horizontally or vertically, and crop to clean aspect ratios.',
    introduction:
      'Fix sideways photos, mirror images horizontally or vertically, and crop to standard aspect ratios (1:1 Square, 16:9 Widescreen, 4:3, or Custom) in seconds.',
    searchKeywords: ['rotate photo', 'flip image', 'mirror image', 'square crop', 'aspect ratio crop'],
    supportedInputs: ['image/jpeg', 'image/png', 'image/webp'],
    supportedOutputs: ['Edited PNG, JPEG, or WebP'],
    workspaceType: 'file',
    processingEngine: '2D Canvas affine transform processor',
    status: 'published',
    publishedAt: '2026-10-02',
    verifiedCapabilities: [
      'Lossless-step 90° clockwise/counter-clockwise rotation',
      'Horizontal and vertical mirror flipping',
      'Centered aspect-ratio cropping (Original, 1:1, 16:9, 4:3, 3:2)',
    ],
    limitations: ['Crops apply symmetrically around the focal center or selected offset'],
    instructions: [
      'Select an image to open the visual transformation preview.',
      'Apply rotation, horizontal/vertical flip, or select an aspect-ratio crop preset.',
      'Click "Download Edited Image" to save.',
    ],
    faqs: [
      {
        question: 'Can I combine rotation and cropping in one step?',
        answer: 'Yes. All transforms are previewed live on the canvas and exported together in a single pass.',
      },
    ],
    seoMetadata: {
      title: 'Crop, Rotate & Flip Images Online | VibeDesk',
      description: 'Rotate photos 90 degrees, flip horizontally or vertically, and crop to clean aspect ratios in your browser.',
    },
  },
  {
    id: 'image-inspector-color-picker',
    name: 'Image Inspector & Color Picker',
    slug: 'image-inspector',
    category: 'images',
    subcategory: 'Utilities',
    icon: 'Pipette',
    shortDescription: 'Inspect exact image dimensions, aspect ratio, file details, and sample pixel HEX/RGB colors.',
    introduction:
      'Click anywhere on an image to extract exact pixel HEX, RGB, and HSL color values, while inspecting intrinsic resolution, aspect ratio, and file properties.',
    searchKeywords: ['color picker from image', 'eyeballing hex code', 'image dimensions', 'image metadata viewer', 'rgb picker'],
    supportedInputs: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'],
    supportedOutputs: ['Copied HEX / RGB / HSL color swatches & inspection summary'],
    workspaceType: 'file',
    processingEngine: 'Canvas pixel buffer sampler',
    status: 'published',
    publishedAt: '2026-10-14',
    verifiedCapabilities: [
      'Interactive pixel loupe sampler returning HEX, RGB, and HSL values',
      'Automatic dominant palette extraction from the loaded image',
      'Intrinsic dimension, megapixels, and aspect ratio calculation',
    ],
    limitations: ['Cross-origin external URLs cannot be sampled; local files work without restriction'],
    instructions: [
      'Load any image from your device (or use the sample artwork).',
      'Click anywhere on the image preview to sample the exact pixel color.',
      'Click any HEX or RGB code to copy it to your clipboard.',
    ],
    faqs: [
      {
        question: 'How accurate is the pixel color picker?',
        answer: 'It reads the exact 8-bit sRGB channel values directly from the unscaled canvas image buffer.',
      },
    ],
    seoMetadata: {
      title: 'Image Color Picker & Dimension Inspector Online | VibeDesk',
      description: 'Extract HEX, RGB, and HSL colors from any image and inspect resolution and aspect ratio in your browser.',
    },
  },

  // ==========================================
  // 3. CALCULATORS
  // ==========================================
  {
    id: 'percentage-calculator',
    name: 'শতকরা (পার্সেন্টেজ) ক্যালকুলেটর ও হাতে হিসাবের নিয়ম',
    slug: 'percentage',
    aliases: ['percentage-calculator', 'shotkora-calculator'],
    category: 'calculators',
    subcategory: 'Everyday',
    icon: 'Percent',
    shortDescription: 'যেকোনো সংখ্যার শতকরা, লাভ-ক্ষতির হার, শতকরা বৃদ্ধি/হ্রাস ও হাতে হিসাব করার ধাপ দেখুন।',
    introduction:
      'শতকরা হার নির্ণয়, কোনো সংখ্যার X% কত, X হলো Y-এর কত শতাংশ এবং শতাংশ বৃদ্ধি বা হ্রাস—প্রতিটি সূত্রের হাতে হিসাব করার ধাপসহ তাৎক্ষণিক ফলাফল পান।',
    searchKeywords: [
      'calculate percentage',
      'percent change',
      'percentage increase',
      'percentage decrease',
      'what percent of',
      'percentage calculator',
      'শতকরা ক্যালকুলেটর',
      'পার্সেন্টেজ ক্যালকুলেটর',
      'পার্সেন্ট বের করার নিয়ম',
      'শতকরা বের করার নিয়ম',
      'ক্যালকুলেটরে শতকরা বের করার নিয়ম',
      'ক্যালকুলেটরে পার্সেন্টেজ বের করার নিয়ম',
      'shotkora',
      'percentage hisab',
    ],
    supportedInputs: ['সংখ্যা ও শতকরা হার (বাংলা বা ইংরেজি অঙ্ক)'],
    supportedOutputs: ['শতকরা ফলাফল ও হাতে হিসাবের ধাপ'],
    workspaceType: 'calculator',
    processingEngine: 'Precision floating-point arithmetic engine',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-09-11',
    featuredPriority: 4,
    verifiedCapabilities: [
      'Simultaneous calculation of 4 core percentage formulas',
      'Live step-by-step manual calculation guide in Bangla and English',
      'One-click copy for any computed result',
    ],
    limitations: ['Division by zero returns a clear indicator when the base value is 0'],
    instructions: [
      'Enter your X and Y values in the input fields.',
      'Review the instant results across all four percentage scenarios and manual steps below.',
      'Click the copy button beside any result to copy it to your clipboard.',
    ],
    faqs: [
      {
        question: 'ক্যালকুলেটরে শতকরা বা পার্সেন্টেজ কীভাবে বের করতে হয়?',
        answer:
          'কোনো সংখ্যার X% বের করতে সংখ্যাটিকে X দিয়ে গুণ করে ১০০ দিয়ে ভাগ করুন। যেমন ১,৫০০ এর ১৫% = (১,৫০০ × ১৫) ÷ ১০০ = ২২৫।',
      },
    ],
    seoMetadata: {
      title: 'শতকরা (পার্সেন্টেজ) ক্যালকুলেটর ও হাতে হিসাবের নিয়ম | VibeDesk',
      description: 'সহজেই শতকরা হার, বৃদ্ধি/হ্রাস, ছাড় ও হাতে হিসাবের ধাপসহ পার্সেন্টেজ নির্ণয় করুন।',
    },
  },
  {
    id: 'basic-calculator',
    name: 'সাধারণ, সায়েন্টিফিক ও বাইনারি ক্যালকুলেটর',
    slug: 'basic-calculator',
    aliases: ['scientific-calculator', 'binary-calculator', 'online-calculator'],
    category: 'calculators',
    subcategory: 'Everyday',
    icon: 'Calculator',
    shortDescription: 'দৈনন্দিন যোগ-বিয়োগ, সায়েন্টিফিক (DEG/RAD, sin, cos, log, পাওয়ার) ও বাইনারি সংখ্যা রূপান্তর ও যোগ-বিয়োগ।',
    introduction:
      'একই জায়গায় সাধারণ হিসাব, সায়েন্টিফিক ফাংশন (sin, cos, tan, log, ln, √, পাওয়ার, ফ্যাক্টোরিয়াল) এবং বাইনারি-ডেসিমাল-অক্টাল-হেক্সাডেসিমাল রূপান্তর ও বাইনারি যোগ-বিয়োগ করুন।',
    searchKeywords: [
      'math calculator',
      'online calculator',
      'adding machine',
      'arithmetic keypad',
      'scientific calculator',
      'binary calculator',
      'ক্যালকুলেটর',
      'অনলাইন ক্যালকুলেটর',
      'সাইন্টিফিক ক্যালকুলেটর',
      'সায়েন্টিফিক ক্যালকুলেটর',
      'বাইনারি ক্যালকুলেটর',
      'বাইনারি যোগ ক্যালকুলেটর',
      'হিসাব করার ক্যালকুলেটর',
      'যোগ বিয়োগ গুণ ভাগ ক্যালকুলেটর',
      'ফ্রি ক্যালকুলেটর',
      'গুগল ক্যালকুলেটর',
      'ডিজিটাল ক্যালকুলেটর',
      'বৈজ্ঞানিক ক্যালকুলেটর',
      'ক্যালকুলেটর বড়',
      'ক্যালকুলেটর বড়',
    ],
    supportedInputs: ['Numbers, +, -, ×, ÷, (), %, sin/cos/tan/log/ln/sqrt, Binary/Octal/Hex'],
    supportedOutputs: ['Evaluated result, tape history, base conversions, and binary arithmetic'],
    workspaceType: 'calculator',
    processingEngine: 'Deterministic recursive-descent scientific & binary arithmetic engine',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-09-15',
    verifiedCapabilities: [
      'Standard arithmetic keypad with full keyboard input and clickable session tape',
      'Scientific mode with DEG/RAD switch, trig, log, ln, roots, powers, factorial, and π/e constants',
      'Binary arithmetic (+, −, ×, ÷) and Base 2 / 8 / 10 / 16 converter',
    ],
    limitations: ['Designed for general arithmetic, scientific math, and integer binary operations'],
    instructions: [
      'সাধারণ, সায়েন্টিফিক বা বাইনারি ট্যাব বেছে নিন।',
      'কিবোর্ড বা বাটন চেপে মান লিখুন এবং ফলাফল দেখুন।',
    ],
    faqs: [
      {
        question: 'সায়েন্টিফিক মোডে DEG ও RAD এর পার্থক্য কী?',
        answer:
          'DEG মোডে sin(30) ডিগ্রি হিসেবে ০.৫ দেয়, আর RAD মোডে কোণ রেডিয়ান হিসেবে হিসাব হয়।',
      },
    ],
    seoMetadata: {
      title: 'অনলাইন সাধারণ, সায়েন্টিফিক ও বাইনারি ক্যালকুলেটর | VibeDesk',
      description: 'সাধারণ যোগ-বিয়োগ, সায়েন্টিফিক (DEG/RAD, sin, cos, log) এবং বাইনারি যোগ ও সংখ্যা রূপান্তর একসাথে করুন।',
    },
  },
  {
    id: 'loan-emi-calculator',
    name: 'ব্যাংক লোন ও ইএমআই (EMI) ক্যালকুলেটর — বাংলাদেশ',
    slug: 'loan-calculator',
    aliases: ['emi-calculator', 'bank-loan-calculator-bd', 'car-loan-calculator-bd'],
    category: 'calculators',
    subcategory: 'Financial',
    icon: 'Landmark',
    shortDescription: 'মাসিক কিস্তি (EMI), মোট সুদ, রিডিউসিং বনাম ফ্ল্যাট রেট তুলনা এবং বাংলাদেশের ব্যাংক প্রিসেট (সম্পাদনাযোগ্য)।',
    introduction:
      'বাংলাদেশের বিভিন্ন ব্যাংকের প্রচলিত সুদের হারের ধারণা (সম্পাদনাযোগ্য) ধরে পার্সোনাল, হোম, গাড়ি বা কৃষি লোনের মাসিক কিস্তি (EMI), রিডিউসিং বনাম ফ্ল্যাট সুদের পার্থক্য ও ১২ মাসের কিস্তি সূচি হিসাব করুন।',
    searchKeywords: [
      'loan calculator',
      'emi calculator',
      'mortgage payment',
      'interest calculator',
      'amortization',
      'bank loan calculator bd',
      'লোন ক্যালকুলেটর',
      'ব্যাংক লোন ক্যালকুলেটর',
      'ইএমআই ক্যালকুলেটর',
      'কিস্তি ক্যালকুলেটর',
      'সুদের হিসাব ক্যালকুলেটর',
      'সোনালী ব্যাংক লোন ক্যালকুলেটর',
      'অগ্রণী ব্যাংক লোন ক্যালকুলেটর',
      'জনতা ব্যাংক লোন ক্যালকুলেটর',
      'রূপালী ব্যাংক লোন ক্যালকুলেটর',
      'ব্র্যাক ব্যাংক লোন ক্যালকুলেটর',
      'সিটি ব্যাংক লোন ক্যালকুলেটর',
      'ডাচ বাংলা ব্যাংক লোন ক্যালকুলেটর',
      'ইসলামী ব্যাংক লোন ক্যালকুলেটর',
      'কমিউনিটি ব্যাংক লোন ক্যালকুলেটর',
      'প্রাইম ব্যাংক লোন ক্যালকুলেটর',
      'পুবালী ব্যাংক লোন ক্যালকুলেটর',
      'কৃষি ব্যাংক লোন ক্যালকুলেটর',
      'হোম লোন ক্যালকুলেটর',
      'পার্সোনাল লোন ক্যালকুলেটর',
      'গাড়ির লোন ক্যালকুলেটর',
    ],
    supportedInputs: ['ঋণের পরিমাণ (টাকা), বার্ষিক সুদের হার (%), মেয়াদ (মাস বা বছর), সুদের ধরন'],
    supportedOutputs: ['মাসিক কিস্তি (EMI), মোট সুদ, মোট পরিশোধ, ফ্ল্যাট বনাম রিডিউসিং তুলনা ও অ্যামর্টাইজেশন সূচি'],
    workspaceType: 'calculator',
    processingEngine: 'Reducing-balance & flat-rate amortization comparison engine',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-09-20',
    featuredPriority: 8,
    verifiedCapabilities: [
      'Editable reference presets for major Bangladeshi banks (always customizable to your offer letter)',
      'Side-by-side Reducing Balance vs. Flat Rate interest comparison',
      'First 12-month principal vs. interest amortization schedule table',
    ],
    limitations: ['Bank interest rates change periodically; always enter the exact rate from your sanction letter'],
    instructions: [
      'ঋণের পরিমাণ, বার্ষিক সুদের হার ও মেয়াদ লিখুন বা সম্পাদনাযোগ্য ব্যাংক প্রিসেট বেছে নিন।',
      'মাসিক কিস্তি (EMI), মোট সুদ এবং রিডিউসিং বনাম ফ্ল্যাট রেটের তুলনা দেখুন।',
    ],
    faqs: [
      {
        question: 'রিডিউসিং ব্যালেন্স এবং ফ্ল্যাট রেট সুদের পার্থক্য কী?',
        answer:
          'রিডিউসিং ব্যালেন্স পদ্ধতিতে প্রতি মাসে মূল ঋণ কমার সাথে সাথে সুদও কমে। ফ্ল্যাট রেটে পুরো মেয়াদ জুড়ে মূল টাকার ওপর একই হারে সুদ ধরা হয়, ফলে মোট সুদ অনেক বেশি পড়ে।',
      },
    ],
    seoMetadata: {
      title: 'ব্যাংক লোন ও ইএমআই (EMI) ক্যালকুলেটর বাংলাদেশ — কিস্তি ও সুদের হিসাব | VibeDesk',
      description: 'সোনালী, ব্র্যাক, সিটি, ডাচ-বাংলা ও অন্যান্য ব্যাংকের লোনের মাসিক কিস্তি (EMI), মোট সুদ ও রিডিউসিং বনাম ফ্ল্যাট রেট তুলনা করুন।',
    },
  },
  {
    id: 'date-difference-calculator',
    name: 'তারিখ ও সময় ক্যালকুলেটর (কর্মদিবস ও ঘণ্টা-মিনিট)',
    slug: 'date-calculator',
    aliases: ['time-calculator', 'working-days-calculator', 'somoy-calculator'],
    category: 'calculators',
    subcategory: 'Date & Time',
    icon: 'CalendarDays',
    shortDescription: 'দুটি তারিখের ব্যবধান, বাংলাদেশ (শুক্র–শনি) কর্মদিবস, তারিখ যোগ-বিয়োগ এবং সময় (ঘণ্টা-মিনিট) হিসাব করুন।',
    introduction:
      'যেকোনো দুটি তারিখের মধ্যে বছর-মাস-দিন ও বাংলাদেশ (শুক্র–শনি) বা আন্তর্জাতিক (শনি–রবি) কর্মদিবস গণনা করুন, নির্দিষ্ট তারিখে দিন/মাস/বছর যোগ-বিয়োগ করুন এবং দুটি সময়ের মধ্যবর্তী ঘণ্টা-মিনিট (নাইট শিফটসহ) বের করুন।',
    searchKeywords: [
      'date calculator',
      'days between dates',
      'working days calculator',
      'date duration',
      'ডেট ক্যালকুলেটর',
      'বছর ক্যালকুলেটর',
      'তারিখ ক্যালকুলেটর',
      'time calculator',
      'তারিখ ক্যালকুলেটর',
      'সময় ক্যালকুলেটর',
      'সময় ক্যালকুলেটর',
      'দিন হিসাব করার ক্যালকুলেটর',
      'কর্মদিবস ক্যালকুলেটর',
      'ঘণ্টা মিনিট ক্যালকুলেটর',
      'মাসের হিসাব ক্যালকুলেটর',
      'somoy calculator',
      'tarikh calculator',
    ],
    supportedInputs: ['শুরু ও শেষ তারিখ, দিন/মাস/বছর যোগ-বিয়োগ অথবা শুরু ও শেষ সময় (HH:MM)'],
    supportedOutputs: ['বছর-মাস-দিন ব্যবধান, শুক্র–শনি কর্মদিবস, নতুন তারিখ ও মোট ঘণ্টা-মিনিট'],
    workspaceType: 'calculator',
    processingEngine: 'UTC calendar, BD Fri–Sat weekday, and 24-hour time interval engine',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-09-26',
    verifiedCapabilities: [
      'Exact Year, Month, Day calendar span accounting for leap years',
      'Bangladesh (Friday–Saturday) and International (Saturday–Sunday) weekend presets',
      'Date add/subtract and Time Interval calculator with overnight shift support',
    ],
    limitations: ['Working day counts exclude weekly holidays; gazetted public holidays are not automatically subtracted'],
    instructions: [
      'তারিখের ব্যবধান, তারিখ যোগ-বিয়োগ বা সময় হিসাব ট্যাব নির্বাচন করুন।',
      'প্রয়োজনীয় তারিখ বা সময় দিয়ে ফলাফল দেখুন।',
    ],
    faqs: [
      {
        question: 'বাংলাদেশের সাপ্তাহিক ছুটি কি কর্মদিবস থেকে বাদ যায়?',
        answer:
          'হ্যাঁ। ডিফল্টভাবে বাংলাদেশের শুক্র–শনি সাপ্তাহিক ছুটি বাদ দিয়ে কর্মদিবস হিসাব করা হয়; চাইলে আন্তর্জাতিক শনি–রবি অপশনও বেছে নেওয়া যায়।',
      },
    ],
    seoMetadata: {
      title: 'তারিখ, কর্মদিবস (শুক্র–শনি) ও সময় ক্যালকুলেটর | VibeDesk',
      description: 'দুটি তারিখের ব্যবধান, বাংলাদেশের শুক্র–শনি কর্মদিবস, তারিখ যোগ-বিয়োগ ও ঘণ্টা-মিনিট হিসাব করুন।',
    },
  },
  {
    id: 'discount-vat-calculator',
    name: 'Discount & VAT Tax Calculator',
    slug: 'discount-tax-calculator',
    category: 'calculators',
    subcategory: 'Financial',
    icon: 'Receipt',
    shortDescription: 'Calculate sale price after stacked discounts and add or extract VAT/sales tax.',
    introduction:
      'Compute retail sale prices with single or stacked promotional discounts plus optional sales tax, or switch to the VAT mode to add or reverse-extract VAT from gross prices.',
    searchKeywords: ['discount calculator', 'sale price calculator', 'vat calculator', 'sales tax calculator', 'reverse vat'],
    supportedInputs: ['Original Price, Discount %, Tax / VAT %'],
    supportedOutputs: ['Final Price, Amount Saved, Net & Gross Tax Breakdown'],
    workspaceType: 'calculator',
    processingEngine: 'Commercial pricing & tax formula engine',
    status: 'published',
    publishedAt: '2026-10-05',
    verifiedCapabilities: [
      'Supports stacked secondary discounts (e.g., 20% off + extra 10% off)',
      'Supports both Tax-Exclusive (add VAT) and Tax-Inclusive (extract VAT from gross) modes',
    ],
    limitations: ['Rounds final currency outputs to 2 decimal places'],
    instructions: [
      'Select either Discount Calculator or VAT / Tax Calculator mode.',
      'Enter the price and percentage rates.',
      'View the exact savings, tax amount, and final payable total.',
    ],
    faqs: [
      {
        question: 'How does a stacked discount work?',
        answer: 'A 20% discount followed by an extra 10% discount applies the 10% to the already reduced price (80% × 0.90 = 72%), resulting in a 28% effective discount rather than 30%.',
      },
    ],
    seoMetadata: {
      title: 'Discount, Sale Price & VAT Tax Calculator | VibeDesk',
      description: 'Calculate final sale prices, stacked discounts, and inclusive or exclusive VAT/sales tax.',
    },
  },
  {
    id: 'average-statistics-calculator',
    name: 'Average, Median & Range Calculator',
    slug: 'average-calculator',
    category: 'calculators',
    subcategory: 'Everyday',
    icon: 'BarChart3',
    shortDescription: 'Compute mean average, median, sum, minimum, maximum, and range from any list of numbers.',
    introduction:
      'Paste comma, space, or line-separated numbers to immediately calculate count, sum, arithmetic mean, median, minimum, maximum, and range.',
    searchKeywords: ['average calculator', 'mean median calculator', 'sum numbers', 'statistical summary'],
    supportedInputs: ['Comma, space, or newline-separated numbers'],
    supportedOutputs: ['Count, Sum, Mean, Median, Min, Max, Range'],
    workspaceType: 'calculator',
    processingEngine: 'Descriptive statistics evaluator',
    status: 'published',
    publishedAt: '2026-10-11',
    verifiedCapabilities: [
      'Parses numbers separated by commas, spaces, tabs, or line breaks',
      'Calculates both arithmetic mean and outlier-resistant median',
    ],
    limitations: ['Non-numeric text tokens are ignored automatically'],
    instructions: [
      'Enter or paste your list of numbers into the input box.',
      'Inspect the computed Mean, Median, Sum, Min, Max, and Range values.',
    ],
    faqs: [
      {
        question: 'When is the median more useful than the mean average?',
        answer: 'The median represents the middle value when sorted, so it is not skewed by extreme high or low outliers.',
      },
    ],
    seoMetadata: {
      title: 'Average, Mean & Median Calculator Online | VibeDesk',
      description: 'Calculate arithmetic mean, median, sum, min, max, and range from any list of numbers.',
    },
  },

  // ==========================================
  // 4. CONVERTERS
  // ==========================================
  {
    id: 'measurement-converter',
    name: 'Unit Converter',
    slug: 'unit-converter',
    category: 'converters',
    subcategory: 'Measurement Converters',
    icon: 'Ruler',
    shortDescription: 'Convert length, weight, temperature, area, speed, and digital storage units.',
    introduction:
      'A unified, high-precision unit converter covering Length, Weight & Mass, Temperature, Area, Speed, and Digital Storage (both Decimal MB/GB and Binary MiB/GiB) with instant all-unit reference tables.',
    searchKeywords: [
      'length converter',
      'weight converter',
      'temperature converter',
      'area converter',
      'km to miles',
      'kg to lbs',
      'celsius to fahrenheit',
      'gb to mb',
      'সেলসিয়াস থেকে ফারেনহাইট ক্যালকুলেটর',
      'পাউন্ড টু কেজি ক্যালকুলেটর',
      'কনভার্টার ক্যালকুলেটর',
      'একক রূপান্তর ক্যালকুলেটর',
    ],
    supportedInputs: ['Numerical value + Source Unit'],
    supportedOutputs: ['Target Unit value + full category conversion table'],
    workspaceType: 'calculator',
    processingEngine: 'NIST-aligned unit conversion factors',
    status: 'published',
    publishedAt: '2026-09-13',
    featuredPriority: 5,
    verifiedCapabilities: [
      '6 measurement domains: Length, Weight, Temperature, Area, Storage, Speed',
      'One-click unit swap button and simultaneous all-unit equivalent table',
    ],
    limitations: ['Focuses on physical and digital units; live currency exchange rates are omitted to maintain offline accuracy'],
    instructions: [
      'Choose a measurement category (Length, Weight, Temperature, Area, Storage, or Speed).',
      'Enter a value and select the From and To units (or click Swap).',
      'View the primary converted value and the complete reference table across all units.',
    ],
    faqs: [
      {
        question: 'Are imperial to metric conversion factors exact?',
        answer: 'Yes. We use international standard definitions such as 1 inch = 25.4 millimeters and 1 pound = 0.45359237 kilograms.',
      },
    ],
    seoMetadata: {
      title: 'Unit Converter – Length, Weight, Temperature, Area & Storage | VibeDesk',
      description: 'Convert meters to feet, kilograms to pounds, Celsius to Fahrenheit, and digital storage units instantly.',
    },
  },
  {
    id: 'csv-json-converter',
    name: 'CSV ⇄ JSON Data Converter',
    slug: 'csv-json-converter',
    category: 'converters',
    subcategory: 'File & Data Converters',
    icon: 'TableProperties',
    shortDescription: 'Convert CSV spreadsheets to structured JSON arrays or JSON arrays back to CSV.',
    introduction:
      'Transform comma-, tab-, or semicolon-separated CSV data into clean, typed JSON arrays, or flatten JSON object arrays into downloadable CSV files.',
    searchKeywords: ['csv to json', 'json to csv', 'spreadsheet to json', 'convert data format'],
    supportedInputs: ['CSV text / .csv file', 'JSON array / .json file'],
    supportedOutputs: ['Formatted .json or .csv download & clipboard copy'],
    workspaceType: 'text',
    processingEngine: 'RFC-4180 compliant quote-aware CSV/JSON parser',
    status: 'published',
    publishedAt: '2026-09-29',
    verifiedCapabilities: [
      'Bidirectional conversion: CSV → JSON and JSON → CSV',
      'Automatic number and boolean type inference for CSV → JSON',
      'Handles quoted fields containing commas and escaped quotes',
    ],
    limitations: ['Deeply nested JSON objects are serialized as JSON strings inside CSV cells'],
    instructions: [
      'Choose "CSV to JSON" or "JSON to CSV" direction.',
      'Paste your input data or load a local sample.',
      'Copy the converted output or download it as a .json or .csv file.',
    ],
    faqs: [
      {
        question: 'Does the CSV parser handle commas inside quoted text?',
        answer: 'Yes. Values wrapped in double quotes can safely contain commas without splitting into separate columns.',
      },
    ],
    seoMetadata: {
      title: 'CSV to JSON & JSON to CSV Converter Online | VibeDesk',
      description: 'Convert CSV data to structured JSON or JSON arrays to CSV spreadsheets locally in your browser.',
    },
  },
  {
    id: 'base64-url-converter',
    name: 'Base64 & URL Encoder / Decoder',
    slug: 'base64-url-converter',
    category: 'converters',
    subcategory: 'File & Data Converters',
    icon: 'Binary',
    shortDescription: 'Encode and decode UTF-8 Base64 strings and URL query components safely.',
    introduction:
      'Encode or decode UTF-8 text strings into Base64 or percent-encoded URL format without corrupting international characters or symbols.',
    searchKeywords: ['base64 encode', 'base64 decode', 'url encode', 'url decode', 'percent encoding'],
    supportedInputs: ['Plain UTF-8 text, Base64 string, or URL string'],
    supportedOutputs: ['Encoded or decoded string'],
    workspaceType: 'text',
    processingEngine: 'TextEncoder UTF-8 byte stream codec',
    status: 'published',
    publishedAt: '2026-10-04',
    verifiedCapabilities: [
      'Full UTF-8 multi-byte character safety (handles accents, em-dashes, and emojis)',
      'Instant mode switching between Base64 Encode/Decode and URL Encode/Decode',
    ],
    limitations: ['Designed for text and URI strings'],
    instructions: [
      'Select Base64 Encode, Base64 Decode, URL Encode, or URL Decode.',
      'Paste your string into the input box.',
      'Copy the transformed output immediately.',
    ],
    faqs: [
      {
        question: 'Why do some Base64 tools fail on non-ASCII characters?',
        answer: 'The browser atob/btoa functions only accept Latin-1 characters by default. VibeDesk first encodes strings into UTF-8 byte arrays so all Unicode characters are preserved.',
      },
    ],
    seoMetadata: {
      title: 'Base64 & URL Encoder / Decoder (UTF-8 Safe) | VibeDesk',
      description: 'Encode and decode Base64 strings and URL components locally with full UTF-8 character support.',
    },
  },

  // ==========================================
  // 5. TEXT & DEVELOPER TOOLS
  // ==========================================
  {
    id: 'text-compare',
    name: 'Text & Code Diff Compare',
    slug: 'text-compare',
    category: 'text-tools',
    subcategory: 'Analysis & Diff',
    icon: 'GitCompare',
    shortDescription: 'Compare two blocks of text or code to highlight added, removed, and unchanged lines.',
    introduction:
      'Spot exact line-by-line differences between two versions of a document, configuration file, or source code snippet with clear addition and removal indicators.',
    searchKeywords: ['text compare', 'diff checker', 'code compare', 'compare two texts', 'find differences'],
    supportedInputs: ['Original Text / Code', 'Modified Text / Code'],
    supportedOutputs: ['Unified & Split line diff with addition/deletion counts'],
    workspaceType: 'text',
    processingEngine: 'Longest Common Subsequence (LCS) line diff engine',
    status: 'published',
    publishedAt: '2026-09-16',
    featuredPriority: 6,
    verifiedCapabilities: [
      'Computes exact added, removed, and unchanged line counts',
      'Toggle to show all lines or filter strictly to changed lines',
      'Monospace line-numbered diff inspection',
    ],
    limitations: ['Optimized for files up to 2,500 lines for instant in-browser responsiveness'],
    instructions: [
      'Paste the original text on the left and the revised text on the right.',
      'Inspect the highlighted additions (+) and removals (-) below.',
      'Toggle "Only show differences" to focus on modified lines in longer documents.',
    ],
    faqs: [
      {
        question: 'Is my confidential code or contract text sent anywhere?',
        answer: 'Never. The Longest Common Subsequence diff algorithm runs entirely inside your browser tab.',
      },
    ],
    seoMetadata: {
      title: 'Text & Code Compare – Private Online Diff Checker | VibeDesk',
      description: 'Compare two text or code blocks side by side and highlight line additions and removals locally.',
    },
  },
  {
    id: 'json-formatter-validator',
    name: 'JSON Formatter & Validator',
    slug: 'json-formatter',
    category: 'text-tools',
    subcategory: 'Developer Formatting',
    icon: 'Braces',
    shortDescription: 'Prettify, validate, or minify JSON payloads with syntax error diagnostics.',
    introduction:
      'Format messy or minified JSON strings into clean, readable structures with 2-space or 4-space indentation, or compress JSON for production payloads while verifying syntax validity.',
    searchKeywords: ['json formatter', 'json validator', 'prettify json', 'minify json', 'json lint'],
    supportedInputs: ['Raw or minified JSON string'],
    supportedOutputs: ['Formatted or minified JSON + byte size & validity check'],
    workspaceType: 'text',
    processingEngine: 'Native V8 JSON parser & serializer',
    status: 'published',
    publishedAt: '2026-09-17',
    verifiedCapabilities: [
      'Configurable indentation: 2 Spaces, 4 Spaces, or Minified single-line',
      'Exact syntax error reporting when malformed JSON is entered',
      'Download formatted output as a .json file or copy to clipboard',
    ],
    limitations: ['Requires standard RFC-8259 JSON (trailing commas or single-quoted keys are flagged as syntax errors)'],
    instructions: [
      'Paste your JSON string into the input editor.',
      'Select 2 Spaces, 4 Spaces, or Minify.',
      'Verify the green Valid indicator and copy or download the result.',
    ],
    faqs: [
      {
        question: 'Why does JSON validation fail on trailing commas?',
        answer: 'Standard JSON specification (RFC 8259) forbids trailing commas after the last item in an object or array.',
      },
    ],
    seoMetadata: {
      title: 'JSON Formatter, Prettifier & Validator Online | VibeDesk',
      description: 'Format, validate, and minify JSON data locally in your browser with instant error diagnostics.',
    },
  },
  {
    id: 'word-character-counter',
    name: 'Word & Character Counter',
    slug: 'word-counter',
    category: 'text-tools',
    subcategory: 'Analysis & Diff',
    icon: 'AlignLeft',
    shortDescription: 'Count words, characters, sentences, paragraphs, and estimated reading/speaking time.',
    introduction:
      'Analyze essays, articles, social posts, or meta descriptions in real time with instant counts for words, characters (with and without spaces), sentences, paragraphs, and reading time.',
    searchKeywords: ['word counter', 'character counter', 'letter count', 'reading time calculator', 'paragraph counter'],
    supportedInputs: ['Any plain text or prose'],
    supportedOutputs: ['Live counts for Words, Characters, Sentences, Paragraphs, Reading & Speaking time'],
    workspaceType: 'text',
    processingEngine: 'Real-time lexical boundary analyzer',
    status: 'published',
    publishedAt: '2026-09-24',
    verifiedCapabilities: [
      'Zero-latency live metrics as you type or paste',
      'Includes estimated reading time (225 WPM) and speaking time (130 WPM)',
    ],
    limitations: ['Counts whitespace-delimited words and punctuation-delimited sentences'],
    instructions: [
      'Type or paste your text into the workspace.',
      'Read the live word, character, sentence, and reading-time counters above the editor.',
    ],
    faqs: [
      {
        question: 'How is reading time calculated?',
        answer: 'Reading time is based on an average adult silent reading speed of 225 words per minute, and speaking time uses 130 words per minute.',
      },
    ],
    seoMetadata: {
      title: 'Word & Character Counter with Reading Time | VibeDesk',
      description: 'Count words, characters, sentences, paragraphs, and reading time instantly in your browser.',
    },
  },
  {
    id: 'case-line-utility',
    name: 'Case Converter & Line Deduplicator',
    slug: 'case-converter',
    category: 'text-tools',
    subcategory: 'Text Manipulation',
    icon: 'CaseSensitive',
    shortDescription: 'Convert text between camelCase, snake_case, Title Case, UPPERCASE, and deduplicate or sort lines.',
    introduction:
      'Quickly convert text casing across 8 developer and editorial formats, or clean up lists by removing duplicate lines, trimming whitespace, and sorting alphabetically.',
    searchKeywords: [
      'case converter',
      'uppercase to lowercase',
      'title case',
      'camelcase',
      'snake_case',
      'remove duplicate lines',
      'sort lines',
    ],
    supportedInputs: ['Text or multi-line list'],
    supportedOutputs: ['Transformed text with line reduction stats'],
    workspaceType: 'text',
    processingEngine: 'Regex & locale-aware string transformer',
    status: 'published',
    publishedAt: '2026-10-06',
    verifiedCapabilities: [
      '8 case conversions: UPPERCASE, lowercase, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case',
      'Line list cleaner: Remove duplicates, trim whitespace, remove empty lines, sort A–Z / Z–A / by length',
    ],
    limitations: ['Processes plain text; rich HTML formatting is stripped on paste'],
    instructions: [
      'Paste your text or multi-line list into the editor.',
      'Click any Case Conversion button or toggle the Line List Cleaner options.',
      'Copy the cleaned result with one click.',
    ],
    faqs: [
      {
        question: 'Can I remove duplicate lines case-insensitively?',
        answer: 'Yes. Uncheck "Case-sensitive deduplication" to treat "Apple" and "apple" as duplicates.',
      },
    ],
    seoMetadata: {
      title: 'Case Converter, Line Sorter & Duplicate Line Remover | VibeDesk',
      description: 'Convert text between UPPERCASE, Title Case, camelCase, snake_case, and remove duplicate lines online.',
    },
  },
  {
    id: 'bijoy-unicode-converter',
    name: 'Bijoy ⇄ Unicode & Bangla Taka Words Converter',
    slug: 'bijoy-to-unicode',
    aliases: [
      'unicode-to-bijoy',
      'converters/bijoy-to-unicode',
      'converters/unicode-to-bijoy',
      'number-to-words-bangla',
    ],
    category: 'text-tools',
    subcategory: 'Text Manipulation',
    icon: 'ArrowLeftRight',
    shortDescription: 'Convert Bengali text bidirectionally between Bijoy (ANSI) and Unicode, plus convert numbers to Bangla/English Taka words.',
    introduction:
      'Convert legacy Bijoy ANSI Bengali text (SutonnyMJ) to universal Unicode for web and official forms, convert Unicode back to Bijoy for DTP printing, or spell out BDT currency amounts in Bangla (কোটি, লক্ষ, হাজার টাকা) and English words.',
    searchKeywords: [
      'bijoy to unicode',
      'unicode to bijoy',
      'sutonnymj to unicode',
      'bangla font converter',
      'number to words bangla',
      'taka in words',
      'বিজয় টু ইউনিকোড',
    ],
    supportedInputs: ['Bijoy ANSI Bengali text, Unicode Bengali text, or numeric BDT amount'],
    supportedOutputs: ['Converted Unicode / Bijoy text + Bangla & English currency words'],
    workspaceType: 'text',
    processingEngine: 'Deterministic Bengali grapheme cluster & pre-base vowel reordering engine',
    engineId: 'bangla-bijoy-unicode-v1',
    localeSupport: ['en', 'bn'],
    status: 'published',
    publishedAt: '2026-11-12',
    featuredPriority: 7,
    verifiedCapabilities: [
      'Bidirectional conversion: Unicode → Bijoy (ANSI) and Bijoy (ANSI) → Unicode',
      'Accurate pre-base vowel sign (ি, ে, ৈ), medial ো/ৌ, রেফ (র্), ফলা (্য, ্র), and যুক্তবর্ণ (conjunct) reordering',
      'Integrated Bangla & English Number-to-Words converter formatted in Bangladeshi Lakh/Crore Taka (কথায় টাকা)',
    ],
    limitations: ['Bijoy ANSI output requires a legacy ANSI font (such as SutonnyMJ) when pasted into desktop print layout apps'],
    instructions: [
      'Select Unicode → Bijoy, Bijoy → Unicode, or Number to Taka Words mode.',
      'Paste or type your Bengali text or numeric amount into the input box.',
      'Copy the converted output with one click.',
    ],
    faqs: [
      {
        question: 'Why do government portals require Unicode while printing presses ask for Bijoy?',
        answer:
          'Modern web portals (such as HSP-MIS, BDRIS, and Teletalk) store standard UTF-8 Unicode Bengali, whereas older desktop publishing templates still use ANSI-encoded SutonnyMJ (Bijoy) fonts.',
      },
    ],
    seoMetadata: {
      title: 'Bijoy to Unicode & Unicode to Bijoy Converter + Taka in Words | VibeDesk',
      description:
        'Convert Bengali text between Bijoy (SutonnyMJ ANSI) and Unicode instantly, or convert numbers into Bangla and English Taka words locally.',
    },
  },

  // ==========================================
  // 3B. BANGLADESH & EVERYDAY HIGH-DEMAND CALCULATORS
  // ==========================================
  {
    id: 'age-calculator',
    name: 'বয়স ক্যালকুলেটর — জন্মতারিখ, চাকরির কাট-অফ ও বয়সের পার্থক্য',
    slug: 'age-calculator',
    aliases: [
      'govt-job-age-calculator',
      'bcs-age-calculator',
      'job-age-calculator',
      'birth-date-calculator',
      'age-difference-calculator',
    ],
    category: 'calculators',
    subcategory: 'Date & Time',
    icon: 'CalendarDays',
    shortDescription:
      'আজকের বা নির্দিষ্ট তারিখে পূর্ণ বয়স, সরকারি চাকরির ৩২ বছর কাট-অফ যাচাই, বয়স থেকে জন্মতারিখের পরিসর ও দুজনের বয়সের পার্থক্য হিসাব করুন।',
    introduction:
      'জন্মতারিখ দিয়ে আজকের বা যেকোনো তারিখে বছর-মাস-দিনের নিখুঁত বয়স বের করুন। সরকারি চাকরির আবেদনের বয়সসীমা (৩২ বছর), পূর্ণ বয়স থেকে সম্ভাব্য জন্মতারিখের পরিসর এবং দুজনের বয়সের পার্থক্য হিসাব করুন।',
    searchKeywords: [
      'age calculator',
      'এইজ ক্যালকুলেটর',
      'বয়স ক্যালকুলেটর ২০২৫ বাংলা',
      'বয়স ক্যালকুলেটর ২০২৬',
      'boyos calculator',
      'boyosh calculator',
      'jonmo tarikh calculator',
      'govt job age calculator bd',
      'bcs age calculator',
      '32 years age limit calculator',
      'exact age in years months days',
      'বয়স ক্যালকুলেটর',
      'বয়স ক্যালকুলেটর',
      'বয়সের ক্যালকুলেটর',
      'বসয় ক্যালকুলেটর',
      'এজ ক্যালকুলেটর',
      'বয়স বের করার ক্যালকুলেটর',
      'বয়স নির্ণয় ক্যালকুলেটর',
      'বয়স হিসাব করার ক্যালকুলেটর',
      'জন্ম তারিখ দিয়ে বয়স ক্যালকুলেটর',
      'চাকরির বয়স বের করার ক্যালকুলেটর',
      'জন্ম তারিখ বের করার ক্যালকুলেটর',
      'জন্ম তারিখ ক্যালকুলেটর',
      'জন্ম ক্যালকুলেটর',
      'বয়সের পার্থক্য ক্যালকুলেটর',
      'ক্যালকুলেটর বয়স',
      'ক্যালকুলেটর বয়স হিসাব',
    ],
    supportedInputs: [
      'জন্মতারিখ, নির্দিষ্ট তারিখ বা সার্কুলার কাট-অফ, পূর্ণ বছর/মাস/দিন অথবা দুই ব্যক্তির জন্মতারিখ',
    ],
    supportedOutputs: [
      'বছর-মাস-দিনে পূর্ণ বয়স, চাকরির যোগ্যতা, সম্ভাব্য জন্মতারিখের পরিসর ও বয়সের পার্থক্য',
    ],
    workspaceType: 'calculator',
    processingEngine: 'Civil Gregorian Calendar & Leap-Year Age Engine (UTC Date-Only)',
    engineId: 'calendar-age-bd-v2',
    policyVersion: 'সরকারি চাকরিতে প্রবেশের সর্বোচ্চ বয়সসীমা অধ্যাদেশ (১৮ নভেম্বর ২০২৪ — ৩২ বছর)',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-11-14',
    featuredPriority: 2,
    verifiedCapabilities: [
      '২৮/২৯/৩০/৩১ দিনের প্রকৃত মাস ও লিপ ইয়ার অনুযায়ী বছর-মাস-দিনের নিখুঁত হিসাব',
      'সরকারি চাকরির ৩২ বছর (নভেম্বর ২০২৪ অধ্যাদেশ), ৩০ বছর, ৩৫ বছর বা কাস্টম কাট-অফ যাচাই',
      'কেবল পূর্ণ বছর দিলে সম্ভাব্য জন্মতারিখের নিখুঁত পরিসর (সর্বনিম্ন থেকে সর্বোচ্চ তারিখ)',
      'দুই ব্যক্তির বয়সের পার্থক্য বছর-মাস-দিন ও মোট দিনে নির্ণয়',
    ],
    limitations: ['চাকরির সার্কুলারে উল্লিখিত নির্দিষ্ট কাট-অফ তারিখ সর্বদা যাচাই করে নিন'],
    instructions: [
      'প্রয়োজন অনুযায়ী বয়স হিসাব, চাকরির কাট-অফ, বয়স থেকে জন্মতারিখ বা বয়সের পার্থক্য বেছে নিন।',
      'জন্মতারিখ ও প্রয়োজনীয় তারিখ বা পূর্ণ বছর লিখুন।',
      'বয়স দেখুন বাটনে ক্লিক করে সাথে সাথে ফলাফল দেখুন ও কপি করুন।',
    ],
    faqs: [
      {
        question: 'সরকারি চাকরিতে প্রবেশের সর্বোচ্চ বয়সসীমা কত?',
        answer:
          '১৮ নভেম্বর ২০২৪ তারিখের অধ্যাদেশ অনুযায়ী বিসিএসসহ সকল সরকারি, স্বায়ত্তশাসিত ও সংবিধিবদ্ধ চাকরিতে প্রবেশের সর্বোচ্চ বয়সসীমা ৩২ বছর।',
      },
      {
        question: 'শুধু পূর্ণ বছর দিলে জন্মতারিখ কেন একটি পরিসর হিসেবে দেখায়?',
        answer:
          'নির্দিষ্ট তারিখে কারও বয়স শুধু "২৫ বছর" জানা থাকলে তিনি ঐ তারিখের ২৫ বছর আগে থেকে ২৬ বছর আগের পরের দিন পর্যন্ত যেকোনো দিন জন্মগ্রহণ করতে পারেন। তাই নির্দিষ্ট তারিখ অনুমান না করে প্রকৃত সম্ভাব্য পরিসর দেখানো হয়।',
      },
    ],
    seoMetadata: {
      title: 'বয়স ক্যালকুলেটর — জন্মতারিখ, চাকরির বয়স (৩২ বছর) ও বয়সের পার্থক্য | VibeDesk',
      description:
        'জন্মতারিখ থেকে নিখুঁত বয়স হিসাব, সরকারি চাকরির ৩২ বছর কাট-অফ যাচাই, বয়স থেকে সম্ভাব্য জন্মতারিখ ও দুজনের বয়সের পার্থক্য বের করুন।',
    },
  },
  {
    id: 'gpa-cgpa-calculator',
    name: 'জিপিএ ও সিজিপিএ ক্যালকুলেটর (এসএসসি, এইচএসসি ও জাতীয় বিশ্ববিদ্যালয়)',
    slug: 'gpa-calculator',
    aliases: ['ssc-gpa-calculator', 'hsc-gpa-calculator', 'cgpa-calculator', 'nu-cgpa-calculator'],
    category: 'calculators',
    subcategory: 'Academic & Everyday',
    icon: 'Calculator',
    shortDescription: 'বাংলাদেশ শিক্ষা বোর্ডের এসএসসি/এইচএসসি/দাখিল জিপিএ (৪র্থ বিষয়সহ ৫.০০ স্কেল) এবং জাতীয় বিশ্ববিদ্যালয় (অনার্স/ডিগ্রি/মাস্টার্স) সিজিপিএ (৪.০০ স্কেল)।',
    introduction:
      'এসএসসি, এইচএসসি, দাখিল ও আলিম পরীক্ষার ৪র্থ বিষয় বোনাসসহ জিপিএ (৫.০০ স্কেল), জাতীয় বিশ্ববিদ্যালয়ের বর্ষভিত্তিক অনার্স/ডিগ্রি/মাস্টার্স সিজিপিএ এবং ক্রেডিটভিত্তিক বিশ্ববিদ্যালয় সিজিপিএ (৪.০০ স্কেল) নির্ভুলভাবে হিসাব করুন।',
    searchKeywords: [
      'ssc gpa calculator',
      'hsc gpa calculator',
      'cgpa calculator bd',
      'national university cgpa calculator',
      'nu honours cgpa calculator',
      'nu degree cgpa calculator',
      '4th subject gpa rule',
      'জিপিএ ক্যালকুলেটর',
      'সিজিপিএ ক্যালকুলেটর',
      'সিজিপিএ বের করার ক্যালকুলেটর',
      'এসএসসি জিপিএ ক্যালকুলেটর',
      'এইচএসসি জিপিএ ক্যালকুলেটর',
      'জাতীয় বিশ্ববিদ্যালয় সিজিপিএ ক্যালকুলেটর',
      'অনার্স সিজিপিএ ক্যালকুলেটর',
      'ডিগ্রি সিজিপিএ ক্যালকুলেটর',
      'মাস্টার্স সিজিপিএ ক্যালকুলেটর',
      'gpa hisab',
      'cgpa hisab',
    ],
    supportedInputs: ['বোর্ড গ্রেড (A+ থেকে F), বর্ষভিত্তিক সিজিপিএ অথবা কোর্স ক্রেডিট ও গ্রেড পয়েন্ট'],
    supportedOutputs: ['৪র্থ বিষয়সহ/ছাড়া জিপিএ, সামগ্রিক গ্রেড অথবা জাতীয় বিশ্ববিদ্যালয়/সেমিস্টার সিজিপিএ'],
    workspaceType: 'calculator',
    processingEngine: 'BD Education Board 5.00, NU Year-Wise & UGC 4.00 grading engine',
    engineId: 'bd-academic-gpa-v2',
    policyVersion: 'বাংলাদেশ শিক্ষা বোর্ড ৫.০০ গ্রেডিং নীতিমালা ও জাতীয় বিশ্ববিদ্যালয় / ইউজিসি ৪.০০ স্কেল',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-11-15',
    featuredPriority: 6,
    verifiedCapabilities: [
      'Official Bangladesh Board 5.00 scale with exact 4th-subject bonus above 2.00',
      'National University Honours (4-year), Degree (3-year), and Masters presets',
      'University 4.00 credit-weighted Semester GPA and Cumulative CGPA mode',
    ],
    limitations: ['Private universities with custom grade tables can enter exact numeric grade points per course in 4.00 mode'],
    instructions: [
      'এসএসসি/এইচএসসি, জাতীয় বিশ্ববিদ্যালয় অথবা সেমিস্টার/কোর্স সিজিপিএ ট্যাব বেছে নিন।',
      'বিষয়ের গ্রেড বা বর্ষভিত্তিক জিপিএ লিখুন এবং সাথে সাথে ফলাফল দেখুন।',
    ],
    faqs: [
      {
        question: 'এসএসসি ও এইচএসসিতে ৪র্থ (ঐচ্ছিক) বিষয়ের বোনাস কীভাবে যোগ হয়?',
        answer:
          '৪র্থ বিষয়ের গ্রেড পয়েন্ট থেকে ২.০০ বাদ দিয়ে অতিরিক্ত পয়েন্ট মূল বিষয়গুলোর মোট পয়েন্টের সাথে যোগ করে মূল বিষয়ের সংখ্যা দিয়ে ভাগ করা হয় (সর্বোচ্চ ৫.০০)।',
      },
    ],
    seoMetadata: {
      title: 'জিপিএ ও সিজিপিএ ক্যালকুলেটর — এসএসসি, এইচএসসি ও জাতীয় বিশ্ববিদ্যালয় | VibeDesk',
      description:
        '৪র্থ বিষয়ের বোনাসসহ এসএসসি-এইচএসসি জিপিএ এবং জাতীয় বিশ্ববিদ্যালয় অনার্স, ডিগ্রি ও মাস্টার্স সিজিপিএ হিসাব করুন।',
    },
  },
  {
    id: 'bd-land-calculator',
    name: 'জমি পরিমাপ ও খতিয়ান অংশ ক্যালকুলেটর (শতক, কাঠা, বিঘা, আনা–গন্ডা)',
    slug: 'land-calculator',
    aliases: [
      'land-area-calculator',
      'katha-to-decimal',
      'shotok-to-katha',
      'khatian-share-calculator',
      'ana-gonda-calculator',
    ],
    category: 'calculators',
    subcategory: 'Academic & Everyday',
    icon: 'Ruler',
    shortDescription: 'শতক, কাঠা, বিঘা, একর, কানি রূপান্তর, ৪-বাহু প্লট মাপ এবং খতিয়ানের আনা–গন্ডা–কড়া–ক্রান্তি–তিল ও অযুতাংশ হিসাব।',
    introduction:
      'বাংলাদেশের জমি পরিমাপের সকল একক (শতক/শতাংশ, কাঠা, বিঘা, একর, কানি, ছটাক, বর্গফুট), ৪-বাহু জমির ক্ষেত্রফল এবং সিএস/এসএ/আরএস খতিয়ানের আনা–গন্ডা–কড়া–ক্রান্তি–তিল ও বিএস খতিয়ানের অযুতাংশ থেকে জমির প্রকৃত অংশ বের করুন।',
    searchKeywords: [
      'land calculator bd',
      'shotok to katha',
      'decimal to katha',
      'katha to square feet',
      'bigha to decimal',
      'khatian calculator',
      'ana gonda calculator',
      'ojutangsho calculator',
      'জমি মাপার ক্যালকুলেটর',
      'জমি পরিমাপ ক্যালকুলেটর',
      'জমির হিসাব ক্যালকুলেটর',
      'জমির হিসাব ক্যালকুলেটর অনলাইন',
      'জায়গা জমির হিসাব ক্যালকুলেটর',
      'জমির ক্যালকুলেটর',
      'হিস্যা ক্যালকুলেটর',
      'জমির হিস্যা ক্যালকুলেটর',
      'ভূমি ক্যালকুলেটর',
      'ভূমি জরিপ ক্যালকুলেটর',
      'স্কয়ার ফিট ক্যালকুলেটর',
      'শতাংশ ও কাঠার হিসাব',
      'খতিয়ান হিসাব ক্যালকুলেটর',
      'খতিয়ানের অংশ বের করার নিয়ম',
      'আনা গন্ডা কড়া ক্রান্তি তিল ক্যালকুলেটর',
      'অযুতাংশ হিসাব ক্যালকুলেটর',
      'jomi mapar calculator',
      'shotok katha bigha',
    ],
    supportedInputs: ['জমির একক মান, ৪ বাহুর দৈর্ঘ্য (ফুট), অথবা খতিয়ানের আনা-গন্ডা-কড়া-ক্রান্তি-তিল / অযুতাংশ'],
    supportedOutputs: ['শতক, কাঠা, বিঘা, একর, কানি, ছটাক, বর্গফুট ও খতিয়ান অনুযায়ী প্রাপ্ত জমির অংশ'],
    workspaceType: 'calculator',
    processingEngine: 'Official BD Land Survey & Khatian Share Engine (16 Ana = 76,800 Til; 1.0000 = 10,000 Ojutangsho)',
    engineId: 'bd-land-survey-v2',
    policyVersion: 'ডিএলআরএস (DLRS) মানক একক (১ শতক = ৪৩৫.৬ বর্গফুট, সরকারি ১ কাঠা = ৭২০ বর্গফুট)',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-11-16',
    verifiedCapabilities: [
      'Instant conversion across Shotok/Decimal, Standard Katha (720 sq ft) & regional options, Bigha, Acre, Kani, Chotak, Sq Ft, and Sq Meter',
      '4-Sided Plot Area Calculator using average opposite sides',
      'CS/SA/RS Khatian Ana–Gonda–Kora–Kranti–Til and BS Khatian Ojutangsho (অযুতাংশ) land share calculator',
    ],
    limitations: ['অসমকোণী বা বহুভুজ প্লটের ক্ষেত্রে সঠিক জরিপের জন্য ত্রিভুজ ভাগ করে মাপ নেওয়া উত্তম'],
    instructions: [
      'একক রূপান্তর, ৪-বাহু প্লট মাপ অথবা খতিয়ান অংশ (আনা–গন্ডা / অযুতাংশ) ট্যাব বেছে নিন।',
      'মান বসিয়ে সাথে সাথে শতক, কাঠা, বিঘা ও বর্গফুটে ফলাফল দেখুন।',
    ],
    faqs: [
      {
        question: 'খতিয়ানে ১৬ আনা ও ১০,০০০ অযুতাংশ বলতে কী বোঝায়?',
        answer:
          'সিএস/এসএ/আরএস খতিয়ানে সম্পূর্ণ জমিকে ১৬ আনা (বা ৭৬,৮০০ তিল) এবং বিএস/বিআরএস খতিয়ানে সম্পূর্ণ জমিকে ১.০০০০ বা ১০,০০০ অযুতাংশ ধরা হয়।',
      },
    ],
    seoMetadata: {
      title: 'জমি পরিমাপ ও খতিয়ান অংশ (শতক, কাঠা, বিঘা, আনা–গন্ডা, অযুতাংশ) ক্যালকুলেটর | VibeDesk',
      description:
        'শতক, কাঠা, বিঘা, একর রূপান্তর, ৪-বাহু জমি মাপ এবং খতিয়ানের আনা–গন্ডা–কড়া–ক্রান্তি–তিল ও অযুতাংশ হিসাব করুন।',
    },
  },
  {
    id: 'bd-salary-calculator',
    name: 'জাতীয় বেতনস্কেল ২০২৬ ও সরকারি বেতন ক্যালকুলেটর (National Pay Scale 2026)',
    slug: 'salary-calculator',
    aliases: [
      'pay-scale-calculator',
      'govt-salary-calculator',
      'bd-pay-scale-2015',
      'national-pay-scale-2026',
      'national-pay-scale-2026-calculator',
      'pay-fixation-2026',
      'salary-arrears-calculator',
    ],
    category: 'calculators',
    subcategory: 'Government Services & Fees',
    icon: 'Landmark',
    shortDescription:
      'জাতীয় বেতনস্কেল ২০১৫ হতে ২০২৬ নতুন বেতন নির্ধারণ (পে-ফিক্সেশন), ৩ ধাপে কার্যকর মূল বেতন, বাড়ি ভাড়া, বকেয়া বেতন (এরিয়ার) ও অবসর পর্যন্ত ইনক্রিমেন্ট ক্যালকুলেটর।',
    introduction:
      'বাংলাদেশ গেজেট চাকরি (বেতন ও ভাতাদি) আদেশ, ২০২৬ (এস. আর. ও. নং ৩৪৭-আইন/২০২৬, কার্যকর ১ জুলাই ২০২৬) অনুযায়ী ২০১৫ স্কেলের ১ম–২০তম গ্রেডের বর্তমান ধাপ হতে নতুন বেতন স্কেল ২০২৬-এ মূল বেতন নির্ধারণ, বকেয়া বেতন (এরিয়ার), ৪০%/৫০% ও ৭০%/৭৫% ধাপভিত্তিক প্রাপ্য, নতুন বাড়ি ভাড়া, চিকিৎসা ভাতা ও অবসর পর্যন্ত বার্ষিক ইনক্রিমেন্ট টাইমলাইন হিসাব করুন।',
    searchKeywords: [
      'national pay scale 2026 calculator',
      'bd govt salary calculator 2026',
      'pay fixation 2015 to 2026 bd',
      'ibas++ pay fixation calculator 2026',
      'grade 9 salary bd 2026',
      'house rent allowance calculator bd 2026',
      'salary arrears calculator bd',
      'বকেয়া বেতন ক্যালকুলেটর',
      'বকেয়া বেতন হিসাব',
      'এরিয়ার বিল ক্যালকুলেটর',
      'জাতীয় বেতন স্কেল ২০২৬ ক্যালকুলেটর',
      'সরকারি বেতন ক্যালকুলেটর ২০২৬',
      'পে ফিক্সেশন ২০২৬',
      'নতুন পে স্কেল ২০২৬ বেতন নির্ধারণ',
      'চাকরি বেতন ও ভাতাদি আদেশ ২০২৬ গেজেট',
      'beton calculator',
      'bokeya beton',
    ],
    supportedInputs: [
      '২০১৫ বেতন স্কেলের গ্রেড (১ম–২০তম ও বিশেষ ধাপ), বর্তমান ধাপ, কর্মস্থলের এলাকা, বর্তমান ও অবসর বয়স, সন্তান সংখ্যা এবং ঐচ্ছিক নাম/পদবি/কর্মস্থল',
    ],
    supportedOutputs: [
      '২০২৬ স্কেলে নির্ধারিত মূল বেতন (অনুচ্ছেদ ৫ ও ৯), ৩ পর্যায়ের মূল বেতন, নতুন ভাতাদি, স্যালারি কার্ড পপআপ, পিডিএফ বিবরণী এবং অবসর পর্যন্ত ইনক্রিমেন্ট টাইমলাইন',
    ],
    workspaceType: 'calculator',
    processingEngine:
      'Finance Division National Pay Scale 2026 Gazette Engine (S.R.O. No. 347-Law/2026)',
    engineId: 'bd-payscale-2026-v1',
    policyVersion:
      'চাকরি (বেতন ও ভাতাদি) আদেশ, ২০২৬ — এস. আর. ও. নং ৩৪৭-আইন/২০২৬ (১৭ সেপ্টেম্বর ২০২৬ গেজেট)',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-11-18',
    featuredPriority: 1,
    verifiedCapabilities: [
      'বাংলাদেশ গেজেট (১৭ সেপ্টেম্বর ২০২৬) এর অনুচ্ছেদ ৩ অনুযায়ী ১ম–২০তম গ্রেড ও বিশেষ ধাপের (৳১৭২,০০০ ও ৳১৬৪,০০০) শতভাগ নির্ভুল ধাপ সারণি',
      'অনুচ্ছেদ ৫(ক)-(খ) ও অনুচ্ছেদ ৯(২) অনুযায়ী ২০১৫ স্কেলের ধাপ হতে ২০২৬ স্কেলে স্বয়ংক্রিয় পয়েন্ট-টু-পয়েন্ট বেতন নির্ধারণ (উদাহরণ ১ ও ২ যাচাইকৃত)',
      'অনুচ্ছেদ ১(৩) অনুযায়ী ৩ পর্যায়ে মূল বেতন কার্যকর হিসাব: জুলাই–ডিসে ২০২৬ (৪০%/৫০%), জানু–জুন ২০২৭ (৭০%/৭৫%) এবং ১ জুলাই ২০২৭ হতে ১০০% মূল বেতন',
      'আলাদা বাংলা ও ইংরেজি সংস্করণ, ইন্টারেক্টিভ স্যালারি কার্ড পপআপ, এ৪ পিডিএফ ও পিএনজি কার্ড ডাউনলোড এবং অবসর (PRL) পর্যন্ত অর্থবছর ভিত্তিক ইনক্রিমেন্ট টাইমলাইন',
    ],
    limitations: [
      'আয়কর আইন ২০২৩ অনুযায়ী প্রদেয় ব্যক্তিগত আয়কর কর্মচারীর মোট করযোগ্য আয় ও বিনিয়োগ রেয়াতের ওপর নির্ভরশীল বিধায় পৃথকভাবে প্রদেয়',
    ],
    instructions: [
      'ভাষা সুইচার থেকে "বাংলা সংস্করণ" বা "English Version" নির্বাচন করুন।',
      'জাতীয় বেতনস্কেল ২০১৫-তে আপনার বর্তমান গ্রেড, ধাপ, কর্মস্থলের অঞ্চল এবং বয়স নির্বাচন করুন।',
      '"ক্যালকুলেট করুন ও স্যালারি কার্ড দেখুন" বাটনে ক্লিক করে আপনার স্যালারি কার্ড পপআপ, অবসর পর্যন্ত ইনক্রিমেন্ট টাইমলাইন এবং পিডিএফ ডাউনলোড করুন।',
    ],
    faqs: [
      {
        question:
          'জাতীয় বেতনস্কেল ২০১৫ থেকে জাতীয় বেতনস্কেল ২০২৬-এ মূল বেতন কীভাবে নির্ধারণ (Pay Fixation) করা হয়?',
        answer:
          'চাকরি (বেতন ও ভাতাদি) আদেশ, ২০২৬ এর অনুচ্ছেদ ৫ অনুযায়ী: (ক) কর্মচারী ২০১৫ স্কেলের প্রারম্ভিক ধাপে থাকলে ২০২৬ স্কেলের অনুরূপ গ্রেডের প্রারম্ভিক ধাপে বেতন নির্ধারিত হবে; (খ) প্রারম্ভিক ধাপের ওপরে থাকলে ৩০ জুন ২০২৬ তারিখের মূল বেতন হতে ২০১৫ স্কেলের প্রারম্ভিক ধাপ বিয়োগ করে প্রাপ্ত পার্থক্য ২০২৬ স্কেলের প্রারম্ভিক ধাপের সাথে যোগ করা হবে এবং যোগফল কোনো ধাপের সমান না হলে পরবর্তী উচ্চতর ধাপে বেতন নির্ধারিত হবে। এরপর অনুচ্ছেদ ৯(২) অনুযায়ী ১ জুলাই ২০২৬ তারিখে ১টি বার্ষিক ইনক্রিমেন্ট যোগ হবে।',
      },
      {
        question: 'জাতীয় বেতনস্কেল ২০২৬ কবে থেকে এবং কয়টি ধাপে কার্যকর হবে?',
        answer:
          'অনুচ্ছেদ ১(৩) অনুযায়ী ১ জুলাই ২০২৬ হতে ৩টি পর্যায়ে কার্যকর হবে: ১ম পর্যায়ে (১ জুলাই ২০২৬ – ৩১ ডিসেম্বর ২০২৬) বর্ধিত মূল বেতনের ৪০% (১ম–৯ম গ্রেড) ও ৫০% (১০ম–২০তম গ্রেড); ২য় পর্যায়ে (১ জানুয়ারি ২০২৭ – ৩০ জুন ২০২৭) বর্ধিত মূল বেতনের ৭০% (১ম–৯ম গ্রেড) ও ৭৫% (১০ম–২০তম গ্রেড); এবং ৩য় পর্যায়ে ১ জুলাই ২০২৭ হতে বার্ষিক ইনক্রিমেন্টসহ ১০০% মূল বেতন এবং ১ জানুয়ারি ২০২৮ হতে নতুন হারের সকল ভাতা প্রদেয় হবে।',
      },
    ],
    seoMetadata: {
      title:
        'জাতীয় বেতনস্কেল ২০২৬ ও সরকারি বেতন ক্যালকুলেটর (National Pay Scale 2026 Pay Fixation) | VibeDesk',
      description:
        'জাতীয় বেতনস্কেল ২০১৫ হতে ২০২৬ নতুন বেতন নির্ধারণ (পে-ফিক্সেশন), ৪০%/৫০% ও ৭০%/৭৫% ধাপভিত্তিক বেতন, বাড়ি ভাড়া, স্যালারি কার্ড পিডিএফ ও অবসর পর্যন্ত ইনক্রিমেন্ট টাইমলাইন।',
    },
  },
  {
    id: 'mpo-salary-calculator',
    name: 'এমপিও শিক্ষক-কর্মচারী বেতন ক্যালকুলেটর ২০২৬ (MPO Salary Calculator)',
    slug: 'mpo-salary-calculator',
    aliases: [
      'mpo-teacher-salary-calculator',
      'mpo-teacher-salary-calculator-bd',
      'mpo-pay-scale-2026',
      'mpo-beton-calculator',
    ],
    category: 'calculators',
    subcategory: 'Government Services & Fees',
    icon: 'GraduationCap',
    shortDescription:
      'এমপিওভুক্ত স্কুল, কলেজ, মাদ্রাসা ও কারিগরি শিক্ষক-কর্মচারীদের জাতীয় বেতনস্কেল ২০২৬ অনুযায়ী মূল বেতন, ভাতা, ১০% অবসর-কল্যাণ কর্তন ও নিট বেতন ক্যালকুলেটর।',
    introduction:
      'বেসরকারি শিক্ষা প্রতিষ্ঠানের (স্কুল, কলেজ, মাদ্রাসা ও কারিগরি) এমপিওভুক্ত শিক্ষক ও কর্মচারীদের ২০১৫ স্কেলের বর্তমান ধাপ হতে জাতীয় বেতনস্কেল ২০২৬ অনুযায়ী নতুন মূল বেতন নির্ধারণ, প্রচলিত এমপিও ভাতা বনাম ২০২৬ গেজেট ভাতা তুলনা, অবসর সুবিধা বোর্ড (৬%) ও কল্যাণ ট্রাস্ট (৪%) মোট ১০% কর্তন বাদে ব্যাংকে প্রাপ্য নিট বেতন এবং ৬০ বছর বয়স পর্যন্ত ইনক্রিমেন্ট টাইমলাইন হিসাব করুন।',
    searchKeywords: [
      'mpo salary calculator 2026',
      'mpo teacher salary calculator bd',
      'mpo pay scale 2026 bangladesh',
      'college lecturer mpo salary bd',
      'high school assistant teacher mpo salary',
      'এমপিও বেতন ক্যালকুলেটর ২০২৬',
      'এমপিও শিক্ষক বেতন স্কেল ২০২৬',
      'বেসরকারি শিক্ষক বেতন ক্যালকুলেটর',
      'অবসর ও কল্যাণ ট্রাস্ট ১০% কর্তন হিসাব',
      'মাদ্রাসা ও কারিগরি শিক্ষক এমপিও বেতন',
    ],
    supportedInputs: [
      'এমপিও পদবি প্রিসেট (অধ্যক্ষ গ্রেড-৪ হতে অফিস সহায়ক গ্রেড-২০), ২০১৫ স্কেলের বর্তমান ধাপ, ভাতা পদ্ধতি, বয়স এবং ঐচ্ছিক নাম/পদবি/প্রতিষ্ঠানের নাম',
    ],
    supportedOutputs: [
      '২০২৬ স্কেলে নির্ধারিত মূল বেতন, ৬% অবসর বোর্ড ও ৪% কল্যাণ ট্রাস্ট কর্তন, ব্যাংকে প্রাপ্য নিট মাসিক বেতন, উৎসব ও বৈশাখী ভাতা, স্যালারি কার্ড পিডিএফ ও অবসর টাইমলাইন',
    ],
    workspaceType: 'calculator',
    processingEngine:
      'MPO Teacher-Employee Pay Scale 2026 & TERBB/Welfare 10% Deduction Engine',
    engineId: 'bd-mpo-salary-2026-v1',
    policyVersion:
      'জাতীয় বেতনস্কেল ২০২৬ গেজেট + এমপিও নীতিমালা ও অবসর/কল্যাণ ট্রাস্ট ১০% কর্তন বিধি',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-11-30',
    featuredPriority: 2,
    verifiedCapabilities: [
      'স্কুল, কলেজ, মাদ্রাসা ও কারিগরি শিক্ষা প্রতিষ্ঠানের ১২টি এমপিও পদবি প্রিসেট (অধ্যক্ষ গ্রেড-৪, উপাধ্যক্ষ গ্রেড-৫, সহকারী অধ্যাপক গ্রেড-৬, প্রধান শিক্ষক গ্রেড-৭, প্রভাষক গ্রেড-৯, সহকারী শিক্ষক গ্রেড-১০/১১, অফিস সহকারী গ্রেড-১৬, সহায়ক কর্মচারী গ্রেড-২০)',
      'অবসর সুবিধা বোর্ড (TERBB ৬%) ও কল্যাণ ট্রাস্ট (৪%) বাবদ মোট ১০% বাধ্যতামূলক কর্তন বাদে ব্যাংকে প্রাপ্য নিট বেতনের নিখুঁত হিসাব',
      'প্রচলিত এমপিও নির্ধারিত ভাতা (৳১,০০০ বাড়ি ভাড়া ও ৳৫০০ চিকিৎসা) এবং জাতীয় বেতনস্কেল ২০২৬ গেজেটের পূর্ণাঙ্গ শতকরা ভাতার তুলনামূলক হিসাব',
      '৬০ বছর অবসর বয়স পর্যন্ত প্রতি অর্থবছরের ইনক্রিমেন্ট টাইমলাইন এবং শেয়ারেবল এমপিও স্যালারি কার্ড পপআপ ও পিডিএফ ডাউনলোড',
    ],
    limitations: [
      'প্রতিষ্ঠান প্রদত্ত অভ্যন্তরীণ তহবিলের ভাতা শিক্ষা প্রতিষ্ঠানভেদে ভিন্ন হতে পারে; এর জন্য ঐচ্ছিক ইনপুট ঘর রাখা হয়েছে',
    ],
    instructions: [
      'এমপিও পদবি তালিকা থেকে আপনার পদবি (যেমন: প্রভাষক — গ্রেড ৯ বা সহকারী শিক্ষক — গ্রেড ১০/১১) এবং ২০১৫ স্কেলের বর্তমান ধাপ নির্বাচন করুন।',
      'ভাতা কাঠামো (২০২৬ গেজেটের পূর্ণাঙ্গ হার অথবা প্রচলিত এমপিও ফিক্সড হার) নির্বাচন করুন।',
      '"ক্যালকুলেট করুন ও স্যালারি কার্ড দেখুন" বাটনে প্রেস করে ১০% কর্তন বাদে ব্যাংকে প্রাপ্য নিট বেতন, স্যালারি কার্ড পপআপ এবং অবসর টাইমলাইন পিডিএফ ডাউনলোড করুন।',
    ],
    faqs: [
      {
        question:
          'এমপিওভুক্ত শিক্ষক ও কর্মচারীদের মূল বেতন থেকে প্রতি মাসে কত শতাংশ কর্তন করা হয়?',
        answer:
          'বেসরকারি শিক্ষা প্রতিষ্ঠান শিক্ষক ও কর্মচারী অবসর সুবিধা বোর্ড (TERBB) খাতে মূল বেতনের ৬% এবং বেসরকারি শিক্ষক-কর্মচারী কল্যাণ ট্রাস্ট খাতে মূল বেতনের ৪%—সর্বমোট ১০% অর্থ প্রতি মাসের মূল বেতন হতে স্বয়ংক্রিয়ভাবে কর্তন করে অবশিষ্ট নিট বেতন ও ভাতা ব্যাংক হিসাবে জমা হয়।',
      },
      {
        question:
          'জাতীয় বেতনস্কেল ২০২৬-এ একজন এমপিওভুক্ত প্রভাষক (গ্রেড-৯) ও সহকারী শিক্ষকের (গ্রেড-১০/১১) প্রারম্ভিক মূল বেতন কত?',
        answer:
          'জাতীয় বেতনস্কেল ২০২৬ গেজেট অনুযায়ী গ্রেড-৯ (প্রভাষক) এর প্রারম্ভিক মূল বেতন ৳৪৪,০০০ (২০১৫ স্কেলে ছিল ৳২২,০০০), গ্রেড-১০ (বিএড প্রাপ্ত সহকারী শিক্ষক) এর প্রারম্ভিক মূল বেতন ৳৩২,০০০ (২০১৫ স্কেলে ছিল ৳১৬,০০০) এবং গ্রেড-১১ (প্রারম্ভিক সহকারী শিক্ষক) এর মূল বেতন ৳২৫,০০০ (২০১৫ স্কেলে ছিল ৳১২,৫০০)।',
      },
    ],
    seoMetadata: {
      title:
        'এমপিও শিক্ষক-কর্মচারী বেতন ক্যালকুলেটর ২০২৬ (MPO Teacher Salary Calculator BD) | VibeDesk',
      description:
        'এমপিওভুক্ত স্কুল, কলেজ ও মাদ্রাসা শিক্ষক-কর্মচারীদের জাতীয় বেতনস্কেল ২০২৬ অনুযায়ী মূল বেতন, ১০% অবসর ও কল্যাণ কর্তন বাদে নিট ব্যাংক বেতন ও ইনক্রিমেন্ট টাইমলাইন।',
    },
  },
  {
    id: 'epassport-fee-calculator',
    name: 'Bangladesh e-Passport Fee & Document Planner',
    slug: 'epassport-fee-calculator',
    aliases: ['passport-fee-calculator-bd', 'passport-document-planner', 'epassport-fee-bd'],
    category: 'calculators',
    subcategory: 'Government Services & Fees',
    icon: 'FileText',
    shortDescription: 'Calculate official DIP Bangladesh e-Passport fees (48/64 pages, 5/10 years, Regular/Express/Super Express with 15% VAT) and required documents.',
    introduction:
      'Compute the exact Department of Immigration & Passports (DIP) domestic e-Passport fee including 15% VAT, verify age-based validity rules (under-18 and 65+ guardrails), and generate an official document checklist without entering any NID or passport numbers.',
    searchKeywords: [
      'epassport fee calculator bd',
      'bangladesh passport fee 2026',
      '48 pages 10 years passport fee bd',
      '64 pages passport fee bangladesh',
      'passport required documents bd',
      'ই-পাসপোর্ট ফি ক্যালকুলেটর',
      'পাসপোর্ট করতে কি কি লাগে',
    ],
    supportedInputs: ['Applicant Age Band, Page Count (48 or 64), Validity (5 or 10 Years), Delivery Speed, Application Type, Profession Category'],
    supportedOutputs: ['Base Fee (BDT), 15% VAT Breakdown, Total Payable BDT, Delivery Working Days, and Tailored Document Checklist'],
    workspaceType: 'calculator',
    processingEngine: 'Versioned DIP Schedule I Engine (SRC-DIP-EPASSPORT-2023)',
    engineId: 'bd-gov-epassport-v1',
    policyVersion: 'DIP Domestic e-Passport Schedule (Inclusive of 15% VAT) — Verified Nov 2026',
    localeSupport: ['en', 'bn'],
    status: 'published',
    publishedAt: '2026-11-28',
    featuredPriority: 2,
    verifiedCapabilities: [
      'Complete 48-page and 64-page domestic schedule across 5-year and 10-year validity (Regular 15-day, Express 7-day, Super Express 2-day)',
      'Automatic age-rule enforcement: flags invalid 10-year or 64-page selections for applicants under 18 or aged 65+ and displays the permitted 48-page 5-year schedule',
      'Transparent Base Fee + 15% VAT itemization and zero-PII tailored document checklist (under-6 3R photo, under-18 BRC + Parents NID, GO/NOC for government staff)',
    ],
    limitations: [
      'Applies to applications submitted inside Bangladesh in BDT; Bangladesh foreign missions abroad charge USD-denominated embassy schedules',
    ],
    instructions: [
      'Select the applicant age group (<6, 6–17, 18–64, or 65+), page count (48 or 64), validity (5 or 10 years), and delivery tier.',
      'Choose New Issue, Reissue/Renewal, or Lost Passport and select profession category to generate your tailored document checklist.',
      'Review the Base Fee + 15% VAT breakdown and official epassport.gov.bd source citation.',
    ],
    faqs: [
      {
        question: 'Can a 12-year-old child apply for a 10-year validity or 64-page e-Passport in Bangladesh?',
        answer:
          'No. Under official Department of Immigration & Passports (DIP) domestic rules, applicants under 18 years of age (and citizens aged 65 or older) are eligible only for a 48-page e-Passport with 5-year validity.',
      },
      {
        question: 'Does the published e-Passport fee include 15% VAT?',
        answer:
          'Yes. The official DIP domestic fee schedule (e.g., BDT 4,025 for 48-page 5-year Regular, or BDT 5,750 for 48-page 10-year Regular) is inclusive of 15% Value Added Tax (VAT). Our calculator shows both the net base fee and the 15% VAT component.',
      },
    ],
    seoMetadata: {
      title: 'Bangladesh e-Passport Fee Calculator & Document Checklist (48/64 Pages, 5/10 Years) | VibeDesk',
      description:
        'Calculate official Bangladesh e-Passport fees with 15% VAT breakdown for Regular, Express & Super Express delivery, plus required documents by age.',
    },
  },
  {
    id: 'mutation-khatian-fee-calculator',
    name: 'Land Mutation (Namjari), Khatian & Mouza Map Cost Planner',
    slug: 'mutation-fee-calculator',
    aliases: ['namjari-fee-calculator', 'khatian-fee-calculator', 'mouza-map-fee-calculator', 'emutation-fee-bd'],
    category: 'calculators',
    subcategory: 'Government Services & Fees',
    icon: 'Landmark',
    shortDescription: 'Calculate official Ministry of Land e-Mutation (৳1,170), e-Porcha Khatian (৳100), and Mouza Map (৳520) statutory fees and 28-day timeline.',
    introduction:
      'Plan the exact statutory government cost for online Land Mutation (ই-নামজারি = BDT 1,170 across two payment stages), certified/online Khatian (Porcha) copies, and Mouza Map sheets under the Ministry of Land Citizen Charter.',
    searchKeywords: [
      'mutation fee calculator bd',
      'namjari khoroch koto',
      'e-mutation fee 1170',
      'khatian fee bangladesh',
      'mouza map fee bd',
      'ই-নামজারি ফি কত',
      'খতিয়ান ও মৌজা ম্যাপ ফি',
    ],
    supportedInputs: ['Mutation Case Count, Acquisition Basis (Purchase Deed, Warish Inheritance, Heba Gift, Court Decree), Extra Khatian Copies, Mouza Map Sheets'],
    supportedOutputs: ['Stage 1 Filing Fee (৳70), Stage 2 Post-Order DCR Fee (৳1,100), Khatian & Mouza Map Subtotal, 28-Working-Day Timeline, and Deed/Warish Document Checklist'],
    workspaceType: 'calculator',
    processingEngine: 'Ministry of Land Citizen Charter Engine (SRC-MOL-EMUTATION-2022)',
    engineId: 'bd-gov-mutation-v1',
    policyVersion: 'Ministry of Land e-Mutation & e-Porcha Consolidated Fee Circular (BDT 1,170)',
    localeSupport: ['en', 'bn'],
    status: 'published',
    publishedAt: '2026-11-28',
    featuredPriority: 3,
    verifiedCapabilities: [
      'Exact two-stage e-Mutation breakdown: Stage 1 Application (৳20 Court Fee + ৳50 Notice Fee = ৳70) and Stage 2 Post-Approval DCR (৳1,000 Record Correction + ৳100 Mutation Khatian = ৳1,100)',
      'Combined e-Porcha Certified Khatian (৳100/copy) and Mouza Map sheet (৳520/sheet) cost calculator with optional postal delivery itemization',
      'Acquisition-specific document checklist for Saf Kabala Purchase Deed, Warish Inheritance Certificate, Heba Gift Deed, or Court Decree',
    ],
    limitations: [
      'Covers AC (Land) mutation and e-Porcha record fees; Sub-Registry deed registration stamp duty and local transfer taxes are separate',
    ],
    instructions: [
      'Toggle e-Mutation Application and select how the land was acquired (Sale Deed, Inheritance/Warish, Heba Gift, or Court Decree).',
      'Optionally add extra certified Khatian (Porcha) copies or Mouza Map sheets.',
      'Inspect the Stage 1 (৳70) and Stage 2 DCR (৳1,100) payment schedule and required attachments.',
    ],
    faqs: [
      {
        question: 'What is the official government fee for online Land Mutation (e-Mutation) in Bangladesh?',
        answer:
          'Under the Ministry of Land Citizen Charter (mutation.land.gov.bd), the total statutory fee for one e-Mutation case is exactly BDT 1,170: BDT 70 payable online when submitting the application (BDT 20 Court Fee + BDT 50 Notice Fee) and BDT 1,100 payable online as DCR fee after the AC (Land) approves the mutation order (BDT 1,000 Record Correction Fee + BDT 100 Khatian Copy Fee).',
      },
    ],
    seoMetadata: {
      title: 'Bangladesh Land Mutation (ই-নামজারি ৳1,170), Khatian & Mouza Map Fee Calculator | VibeDesk',
      description:
        'Calculate official Ministry of Land e-Mutation fees (BDT 1,170), e-Porcha Khatian copy fees (BDT 100), Mouza Map fees (BDT 520), and required documents.',
    },
  },
  {
    id: 'electricity-bill-calculator',
    name: 'Bangladesh Electricity Bill & Connection Cost Calculator',
    slug: 'electricity-bill-calculator',
    aliases: [
      'bidyut-bill-calculator',
      'desco-dpdc-bill-calculator',
      'palli-bidyut-bill-calculator',
      'electricity-connection-cost-bd',
    ],
    category: 'calculators',
    subcategory: 'Government Services & Fees',
    icon: 'Zap',
    shortDescription: 'Calculate BERC residential electricity bills (Lifeline & 6 telescopic kWh slabs, Demand Charge, 5% VAT) and official new connection security deposits.',
    introduction:
      'Estimate monthly residential (LT-A) electricity bills for DESCO, DPDC, BPDB, NESCO, WZPDCL, and BREB (Palli Bidyut) using the official BERC slab tariff schedule, Demand Charge (BDT 42/kW), and 5% VAT, or check official single-phase and three-phase connection security deposits.',
    searchKeywords: [
      'electricity bill calculator bangladesh',
      'bidyut bill calculator bd',
      'desco bill calculator',
      'dpdc bill calculator',
      'palli bidyut bill calculator',
      'berc tariff slab 2026',
      'বিদ্যুৎ বিল ক্যালকুলেটর',
    ],
    supportedInputs: ['Distribution Utility, Monthly Consumption (kWh Units), Sanctioned Load (kW), Phase Type (Single/Three Phase), Optional Meter Rent'],
    supportedOutputs: ['Slab-by-Slab Energy Charge Table, Demand Charge (৳42/kW), 5% VAT, Total Payable Monthly Bill, and Official New Connection Security Deposit'],
    workspaceType: 'calculator',
    processingEngine: 'BERC LT-A Residential Telescopic Tariff Engine (SRC-BERC-ELECTRICITY-2024)',
    engineId: 'bd-gov-electricity-v1',
    policyVersion: 'BERC / Power Division Retail Electricity Tariff Schedule (Effective March 2024)',
    localeSupport: ['en', 'bn'],
    status: 'published',
    publishedAt: '2026-11-28',
    featuredPriority: 5,
    verifiedCapabilities: [
      'Applies the official BERC Lifeline slab (0–50 kWh @ ৳4.63/unit) when total monthly usage is ≤50 kWh, and switches automatically to the 6 telescopic LT-A slabs (৳5.26 to ৳14.61/unit) above 50 kWh',
      'Separates pure kWh Energy Charge from monthly Demand Charge (৳42/kW), Meter Rent, and 5% statutory VAT',
      'Includes Single-Phase and Three-Phase residential connection security deposit per kW and application fee estimator with clear wiring exclusions',
    ],
    limitations: [
      'Designed for LT-A Residential tariffs; commercial (LT-E) and industrial (MT/HT) peak/off-peak time-of-use meters follow separate schedules',
    ],
    instructions: [
      'Select your distribution utility (DESCO, DPDC, BPDB, NESCO, WZPDCL, or Palli Bidyut) and enter monthly consumed units (kWh).',
      'Set your sanctioned load in kW (typically 2 kW for standard single-phase apartments) to calculate the exact Demand Charge.',
      'Review the slab-by-slab breakdown, 5% VAT, total payable bill, and optional new connection deposit estimate.',
    ],
    faqs: [
      {
        question: 'How are residential electricity slabs calculated in Bangladesh?',
        answer:
          'If your total monthly consumption is 50 kWh or less, the Lifeline rate (BDT 4.63/kWh) applies. Once total consumption exceeds 50 kWh, billing is telescopic across 6 slabs: 0–75 kWh @ BDT 5.26, 76–200 kWh @ BDT 7.20, 201–300 kWh @ BDT 7.59, 301–400 kWh @ BDT 8.02, 401–600 kWh @ BDT 12.67, and >600 kWh @ BDT 14.61, plus BDT 42/kW Demand Charge and 5% VAT.',
      },
    ],
    seoMetadata: {
      title: 'Bangladesh Electricity Bill Calculator (DESCO, DPDC, BPDB, Palli Bidyut BERC Slabs) | VibeDesk',
      description:
        'Calculate monthly residential electricity bills in Bangladesh with official BERC kWh slab rates, BDT 42/kW demand charge, 5% VAT, and connection costs.',
    },
  },
  {
    id: 'brta-rjsc-fee-calculator',
    name: 'BRTA Driving Licence & RJSC Registration Fee Calculator',
    slug: 'brta-driving-licence-fee',
    aliases: [
      'driving-licence-fee-bd',
      'brta-fee-calculator',
      'rjsc-registration-fee-calculator',
      'company-registration-cost-bd',
    ],
    category: 'calculators',
    subcategory: 'Government Services & Fees',
    icon: 'Receipt',
    shortDescription: 'Calculate official BRTA Smart Card Driving Licence fees (Learner, 10-Yr Non-Professional, 5-Yr Professional + 15% VAT) and RJSC company registration fees.',
    introduction:
      'Compute exact BRTA Service Portal (bsp.brta.gov.bd) Learner and Smart Card Driving Licence fees with 15% VAT and Dope Test prerequisites, or switch to the RJSC (roc.gov.bd) tab to calculate Name Clearance, Stamp Duty, and Private Limited Company incorporation fees.',
    searchKeywords: [
      'brta driving licence fee calculator',
      'smart card driving licence fee bd',
      'learner licence fee bangladesh',
      'non professional driving licence fee 4542',
      'rjsc company registration fee calculator',
      'বিআরটিএ ড্রাইভিং লাইসেন্স ফি',
    ],
    supportedInputs: ['BRTA Licence Category (Learner 1/2-Cat, Non-Prof 10-Yr, Prof 5-Yr, Renewal) OR RJSC Authorized Capital Tier & Proposed Names'],
    supportedOutputs: ['Base Fee, 15% VAT, Postal Card Delivery Fee, Separate Dope Test Hospital Fee, Required Documents, and RJSC Stamp Duty Breakdown'],
    workspaceType: 'calculator',
    processingEngine: 'BRTA BSP & RJSC Statutory Fee Engine (SRC-BRTA-DL-2023 & SRC-RJSC-COMPANY-2023)',
    engineId: 'bd-gov-brta-rjsc-v1',
    policyVersion: 'BRTA Service Portal (BSP) & RJSC Companies Act Fee Schedule (15% VAT)',
    localeSupport: ['en', 'bn'],
    status: 'published',
    publishedAt: '2026-11-28',
    verifiedCapabilities: [
      'Verified BRTA Smart Card Driving Licence fees: Learner 1-Cat (৳518), Learner 2-Cat (৳748), Non-Professional 10-Yr Smart Card (৳4,542), Professional 5-Yr Smart Card (৳2,817), and Renewals',
      'Clearly separates statutory BRTA portal payment (Base + 15% VAT) from the hospital Dope Test fee (৳900 paid at designated hospital)',
      'RJSC Private Limited Company estimator: Name Clearance (৳600 + 15% VAT per name), statutory filing fees, and VAT-exempt Govt Stamp Duty by Authorized Capital tier',
    ],
    limitations: [
      'On-time driving licence renewal schedule excludes late fine per expired year; RJSC calculator covers statutory government fees excluding private legal drafting retainers',
    ],
    instructions: [
      'Choose "BRTA Driving Licence Fees" or "RJSC Company Registration Fees".',
      'Select your Driving Licence category (or Authorized Share Capital slab) and optional add-ons.',
      'Inspect the Base Fee, 15% VAT, separate prerequisites, and official portal handoff links.',
    ],
    faqs: [
      {
        question: 'How much does a 10-year Non-Professional Smart Card Driving Licence cost at BRTA?',
        answer:
          'The official BRTA smart card fee for a 10-year Non-Professional Driving Licence is BDT 4,542 (Base Fee BDT 3,950 + 15% VAT BDT 592), plus BDT 748 if applying for a 2-category Learner Licence first and BDT 60 for optional postal home delivery.',
      },
    ],
    seoMetadata: {
      title: 'BRTA Driving Licence Fee & RJSC Company Registration Calculator Bangladesh | VibeDesk',
      description:
        'Calculate official BRTA Learner and Smart Card Driving Licence fees (with 15% VAT) and RJSC Name Clearance & company registration costs.',
    },
  },
  {
    id: 'govt-service-readiness-checker',
    name: 'BD Citizen Service Readiness, Eligibility & Working-Day Deadline Checker',
    slug: 'government-service-readiness',
    aliases: [
      'police-clearance-checklist-bd',
      'birth-certificate-correction-guide',
      'old-age-allowance-eligibility',
      'document-attestation-guide-bd',
      'fire-licence-checklist-bd',
      'govt-service-deadline-calculator',
    ],
    category: 'calculators',
    subcategory: 'Government Services & Fees',
    icon: 'ShieldCheck',
    shortDescription: 'Check readiness & statutory fees for Police Clearance (৳500), BDRIS Birth Correction, Old Age Allowance, MOFA/BMET Attestation, and Sunday–Thursday Working-Day Deadlines.',
    introduction:
      'Verify official prerequisites, Treasury Challan codes, statutory correction fees, and preliminary eligibility for key Bangladesh citizen services—or calculate exact service delivery dates using the Bangladesh Sunday–Thursday government working-day calendar.',
    searchKeywords: [
      'police clearance fee bd 500 challan code',
      'bdris birth certificate correction fee',
      'old age allowance eligibility bangladesh',
      'mofa document attestation bd',
      'bangladesh working days calculator',
      'পুলিশ ক্লিয়ারেন্স করার নিয়ম ও চালান কোড',
      'জন্ম নিবন্ধন সংশোধন ফি',
      'বয়স্ক ভাতার যোগ্যতা',
    ],
    supportedInputs: ['Service Module Selection, Non-PII Readiness Conditions (Passport Validity Months, Correction Type, Age/Gender/Income Band, or Submission Date + Working Days)'],
    supportedOutputs: ['Governed 4-State Readiness Outcome, Statutory Fee & Challan Code, Checked Conditions, Required Documents, and Expected Completion Date (Asia/Dhaka)'],
    workspaceType: 'calculator',
    processingEngine: 'Versioned Citizen Readiness & Asia/Dhaka Working-Day Engine (SRC-POLICE-PCC-2024 / SRC-BDRIS-BIRTH-2024 / SRC-DSS-OAA-2024)',
    engineId: 'bd-gov-readiness-v1',
    policyVersion: 'Bangladesh Police PCC, BDRIS, DSS Old Age Allowance & Sunday–Thursday Official Calendar',
    localeSupport: ['en', 'bn'],
    status: 'published',
    publishedAt: '2026-11-28',
    featuredPriority: 7,
    verifiedCapabilities: [
      'Police Clearance Readiness Checker: verifies ≥3-month passport validity, Thana jurisdiction, abroad embassy attestation, and displays Treasury Challan Code 1-2201-0001-2681 (BDT 500)',
      'BDRIS Birth Registration Correction Guide: calculates official correction fees (BDT 100 DOB, BDT 50 Name/Address, BDT 100 Bilingual Copy) and 17-digit online prerequisite',
      'Old Age Allowance (বয়স্ক ভাতা) Preliminary Self-Check: checks statutory age (Male ≥65, Female ≥62), income threshold (≤BDT 10,000/yr), and pension exclusions using 4 strict governance outcome states',
      'Bangladesh Working-Day Deadline Calculator: computes exact delivery dates across Sunday–Thursday working weeks while skipping Friday–Saturday weekends and gazetted national holidays',
    ],
    limitations: [
      'Preliminary readiness and eligibility checks are informational planning aids and never constitute an official government approval or administrative decision',
    ],
    instructions: [
      'Select your service tab: Police Clearance, BDRIS Birth Correction, Old Age Allowance, MOFA/BMET & Fire/DoE Checklist, or Working-Day Deadline.',
      'Toggle your non-PII readiness conditions (never enter your actual NID or passport number).',
      'Review the governed readiness outcome, statutory fee, Challan code, and official portal handoff.',
    ],
    faqs: [
      {
        question: 'What is the official Treasury Challan code and fee for Police Clearance in Bangladesh?',
        answer:
          'The statutory fee for an Online Police Clearance Certificate (pcc.police.gov.bd) is BDT 500, deposited via Treasury Challan (Sonali Bank / online e-Challan) under Economic Code 1-2201-0001-2681.',
      },
      {
        question: 'How does the Bangladesh Working-Day Deadline Calculator count service days?',
        answer:
          'Bangladesh government offices operate Sunday through Thursday. Our deadline engine counts forward from your submission date while automatically skipping Fridays, Saturdays, and gazetted Bangladesh public holidays.',
      },
    ],
    seoMetadata: {
      title: 'Bangladesh Police Clearance, BDRIS Correction, Allowance & Working-Day Readiness Checker | VibeDesk',
      description:
        'Check official prerequisites and fees for Bangladesh Police Clearance (BDT 500), BDRIS Birth Correction, Old Age Allowance, and Sunday-Thursday working-day deadlines.',
    },
  },

  // ==========================================
  // 3C. BATCH 2 — EVERYDAY BANGLADESH CALCULATORS (TIMBER, GOLD, CONSTRUCTION, EVERYDAY FINANCE)
  // ==========================================
  {
    id: 'timber-calculator',
    name: 'কাঠ পরিমাপ (CFT) ক্যালকুলেটর — গোল কাঠ ও চিরাই কাঠ',
    slug: 'timber-calculator',
    aliases: ['wood-cft-calculator', 'kath-maper-calculator', 'cft-calculator'],
    category: 'calculators',
    subcategory: 'Everyday',
    icon: 'Ruler',
    shortDescription: 'গোল কাঠের হপাস (বেড়) সূত্র এবং চিরাই তক্তা কাঠের ঘনফুট (CFT), ঘনমিটার ও আনুমানিক মূল্য হিসাব করুন।',
    introduction:
      'গোল কাঠের (গাছের গুঁড়ি) বেড় ও দৈর্ঘ্য থেকে হপাস সূত্রে এবং চিরাই/তক্তা কাঠের পুরুত্ব, প্রস্থ ও দৈর্ঘ্য থেকে সিএফটি (CFT) ও দাম হিসাব করুন।',
    searchKeywords: [
      'timber calculator',
      'wood cft calculator',
      'cft calculator bd',
      'hoppus calculator',
      'কাঠ মাপার ক্যালকুলেটর',
      'কাঠের হিসাব ক্যালকুলেটর',
      'গোল কাঠ মাপার নিয়ম',
      'চিরাই কাঠের হিসাব',
      'সিএফটি ক্যালকুলেটর',
      'kath maper hisab',
    ],
    supportedInputs: ['গোল বেড় (ইঞ্চি), দৈর্ঘ্য (ফুট) অথবা পুরুত্ব, প্রস্থ ও দৈর্ঘ্য'],
    supportedOutputs: ['মোট সিএফটি (CFT), ঘনমিটার ও আনুমানিক দাম'],
    workspaceType: 'calculator',
    processingEngine: 'Hoppus Quarter-Girth & Sawn Timber CFT Engine',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-12-03',
    verifiedCapabilities: [
      'Round log Hoppus formula: (Girth_in ÷ 4)² × Length_ft ÷ 144',
      'Sawn timber CFT formula: (Thickness_in × Width_in × Length_ft) ÷ 144',
      'Multi-piece running list with cubic meters and optional price per CFT',
    ],
    limitations: ['গোল কাঠের ক্ষেত্রে মাঝামাঝি অংশের ছাল বাদে বেড় মাপা প্রয়োজন'],
    instructions: [
      'গোল কাঠ বা চিরাই কাঠ ট্যাব নির্বাচন করুন।',
      'বেড়/পুরুত্ব, দৈর্ঘ্য ও সংখ্যা লিখে সিএফটি ও দাম দেখুন।',
    ],
    faqs: [
      {
        question: 'গোল কাঠের সিএফটি (CFT) বের করার সূত্র কী?',
        answer: '(গোল বেড় ইঞ্চি ÷ ৪)² × দৈর্ঘ্য ফুট ÷ ১৪৪ = ঘনফুট (CFT)।',
      },
    ],
    seoMetadata: {
      title: 'কাঠ মাপার (CFT) ক্যালকুলেটর — গোল কাঠ (বেড়) ও চিরাই কাঠের হিসাব | VibeDesk',
      description: 'গোল কাঠের হপাস সূত্র ও চিরাই কাঠের সিএফটি (ঘনফুট) এবং মূল্য হিসাব করুন সহজে।',
    },
  },
  {
    id: 'gold-calculator',
    name: 'স্বর্ণ ও রুপার ওজন (ভরি–আনা–রতি–গ্রাম) এবং গহনার দাম ক্যালকুলেটর',
    slug: 'gold-calculator',
    aliases: ['gold-price-calculator-bd', 'vori-to-gram', 'shorna-calculator'],
    category: 'calculators',
    subcategory: 'Everyday',
    icon: 'Calculator',
    shortDescription: 'ভরি–আনা–রতি–পয়েন্ট ⇄ গ্রাম রূপান্তর এবং সম্পাদনাযোগ্য বাজারদর, মজুরি ও ৫% ভ্যাটসহ গহনার বিল হিসাব।',
    introduction:
      'বাংলাদেশের মানক অনুযায়ী (১ ভরি = ১১.৬৬৪ গ্রাম = ১৬ আনা = ৯৬ রতি = ৯৬০ পয়েন্ট) স্বর্ণ ও রুপার ওজন রূপান্তর এবং বাজুসের আজকের দর বসিয়ে মজুরি ও ৫% ভ্যাটসহ গহনার মোট দাম বের করুন।',
    searchKeywords: [
      'gold calculator bd',
      'vori to gram calculator',
      'gold price calculator bangladesh',
      'bajus gold calculator',
      'গোল্ড ক্যালকুলেটর বাংলা',
      'গোল্ড ক্যালকুলেটর',
      'স্বর্ণের হিসাব ক্যালকুলেটর',
      'সোনার হিসাব ক্যালকুলেটর',
      'ভরি আনা রতি হিসাব',
      'ভরি থেকে গ্রাম',
      'স্বর্ণের দাম হিসাব',
      'রুপার দাম হিসাব',
      'sonar hisab',
    ],
    supportedInputs: ['ভরি–আনা–রতি–পয়েন্ট অথবা গ্রাম, বাজারদর, মজুরি ও ভ্যাট %'],
    supportedOutputs: ['গ্রাম/ভরি রূপান্তর এবং ধাতুর দাম, মজুরি, ভ্যাট ও সর্বমোট বিল'],
    workspaceType: 'calculator',
    processingEngine: 'BAJUS Weight Equivalence & Jewellery Billing Engine',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-12-03',
    verifiedCapabilities: [
      'Exact Bangladesh standard: 1 Vori = 11.664 g = 16 Ana = 96 Roti = 960 Point',
      'Editable per-Vori or per-Gram market rate with making charge and 5% VAT',
      'Never double-applies purity factor when a karat-specific BAJUS rate is entered',
    ],
    limitations: ['বাজারদর প্রতিদিন পরিবর্তন হয় বিধায় আজকের বাজুস রেট বসিয়ে নিন'],
    instructions: [
      'গহনার ওজন ভরি–আনা–রতি বা গ্রামে লিখুন।',
      'আজকের ক্যারেটভিত্তিক দর, মজুরি ও ভ্যাট দিয়ে সর্বমোট বিল দেখুন।',
    ],
    faqs: [
      {
        question: 'বাংলাদেশে ১ ভরি সমান কত গ্রাম এবং কত আনা?',
        answer: '১ ভরি = ১১.৬৬৪ গ্রাম = ১৬ আনা = ৯৬ রতি = ৯৬০ পয়েন্ট।',
      },
    ],
    seoMetadata: {
      title: 'স্বর্ণ ও রুপার হিসাব (ভরি–আনা–রতি–গ্রাম) ও গহনার দাম ক্যালকুলেটর | VibeDesk',
      description: 'ভরি–আনা–রতি থেকে গ্রাম রূপান্তর এবং বাজারদর, মজুরি ও ৫% ভ্যাটসহ গহনার মোট দাম হিসাব করুন।',
    },
  },
  {
    id: 'brick-calculator',
    name: 'ইটের হিসাব ক্যালকুলেটর — দেয়ালের ইট, সিমেন্ট ও বালু',
    slug: 'brick-calculator',
    aliases: ['iter-hisab-calculator', 'wall-brick-calculator'],
    category: 'calculators',
    subcategory: 'Everyday',
    icon: 'Calculator',
    shortDescription: '৫ ও ১০ ইঞ্চি দেয়ালের দৈর্ঘ্য-উচ্চতা ও দরজা-জানালা বাদ দিয়ে প্রয়োজনীয় ইট, সিমেন্ট ও বালুর পরিমাণ।',
    introduction:
      'বাড়ির ৫ ইঞ্চি বা ১০ ইঞ্চি ইটের দেয়ালে দরজা-জানালা বাদ দিয়ে ভাঙা অপচয়সহ কতটি ইট, কত ব্যাগ সিমেন্ট এবং কত সিএফটি বালু লাগবে তা হিসাব করুন।',
    searchKeywords: [
      'brick calculator bd',
      'wall brick calculator',
      'ইটের হিসাব ক্যালকুলেটর',
      'দেয়ালের ইট হিসাব',
      'ইট বালু সিমেন্ট হিসাব',
      'iter hisab',
    ],
    supportedInputs: ['দেয়ালের দৈর্ঘ্য, উচ্চতা, পুরুত্ব (৫″/১০″), দরজা-জানালা বাদ, অপচয় %'],
    supportedOutputs: ['মোট ইট সংখ্যা, আনুমানিক সিমেন্ট ব্যাগ, বালু সিএফটি ও খরচ'],
    workspaceType: 'calculator',
    processingEngine: 'Bangladesh Masonry Brick & Mortar Estimator',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-12-03',
    verifiedCapabilities: [
      'Deducts door & window openings before computing wall CFT',
      'Applies breakage/cutting waste before rounding up whole bricks',
      'Estimates 1:5 cement bags and sand CFT',
    ],
    limitations: ['স্থানীয় ইটের সাইজ ও মসলার পুরুত্বভেদে সামান্য পার্থক্য হতে পারে'],
    instructions: ['দেয়ালের মাপ ও পুরুত্ব দিন এবং প্রয়োজনীয় ইট ও মসলার হিসাব দেখুন।'],
    faqs: [
      {
        question: 'প্রতি বর্গফুট ৫ ইঞ্চি দেয়ালে সাধারণত কয়টি ইট লাগে?',
        answer: 'মর্টারসহ প্রতি বর্গফুট ৫ ইঞ্চি দেয়ালে প্রায় ৫টি এবং ১০ ইঞ্চি দেয়ালে প্রায় ১০টি ইট লাগে।',
      },
    ],
    seoMetadata: {
      title: 'ইটের হিসাব ক্যালকুলেটর — ৫ ও ১০ ইঞ্চি দেয়ালের ইট, সিমেন্ট ও বালু | VibeDesk',
      description: 'দেয়ালের দৈর্ঘ্য-উচ্চতা ও দরজা-জানালা বাদ দিয়ে মোট ইট, সিমেন্ট ও বালুর পরিমাণ বের করুন।',
    },
  },
  {
    id: 'tiles-calculator',
    name: 'টাইলস ক্যালকুলেটর — ফ্লোর ও দেয়ালের টাইলস এবং বক্স হিসাব',
    slug: 'tiles-calculator',
    aliases: ['floor-tiles-calculator', 'tiles-box-calculator'],
    category: 'calculators',
    subcategory: 'Everyday',
    icon: 'LayoutGrid',
    shortDescription: 'ঘরের মাপ ও টাইলসের সাইজ (২৪×২৪, ১৬×১৬, ১২×২৪) দিয়ে কাটিং অপচয়সহ পিস ও বক্স সংখ্যা হিসাব।',
    introduction:
      'ফ্লোর বা বাথরুম দেয়ালের দৈর্ঘ্য-প্রস্থ ও টাইলসের সাইজ দিয়ে কাটিং অপচয় আগে যোগ করে মোট কয় পিস ও কয় বক্স টাইলস কিনতে হবে তা নির্ণয় করুন।',
    searchKeywords: [
      'tiles calculator bd',
      'floor tiles calculator',
      'টাইলস ক্যালকুলেটর',
      'টাইলসের হিসাব',
      'ঘরে কত বক্স টাইলস লাগবে',
      'tiles hisab',
    ],
    supportedInputs: ['ঘরের দৈর্ঘ্য ও প্রস্থ (ফুট), টাইলস সাইজ (ইঞ্চি), অপচয় %, প্রতি বক্সে পিস'],
    supportedOutputs: ['মোট পিস, প্রয়োজনীয় বক্স সংখ্যা ও আনুমানিক দাম'],
    workspaceType: 'calculator',
    processingEngine: 'Tile Area & Waste-Before-Ceiling Box Estimator',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-12-03',
    verifiedCapabilities: [
      'Common Bangladesh floor & wall tile presets (24×24, 16×16, 12×24, 12×18, 32×32)',
      'Applies cutting waste percentage before rounding up purchasable pieces and boxes',
    ],
    limitations: ['ডিজাইন ম্যাচিং বা ডায়াগোনাল প্যাটার্নে সাধারণত ১০%–১৫% অপচয় ধরা নিরাপদ'],
    instructions: ['টাইলসের সাইজ ও ঘরের মাপ বসিয়ে প্রয়োজনীয় বক্স সংখ্যা দেখুন।'],
    faqs: [
      {
        question: 'টাইলস কেনার সময় কত শতাংশ অতিরিক্ত ধরা উচিত?',
        answer: 'সোজা বসালে ৫%–১০% এবং কোণাকুনি বা কাটিং বেশি হলে ১০%–১৫% অতিরিক্ত ধরা নিরাপদ।',
      },
    ],
    seoMetadata: {
      title: 'টাইলস ক্যালকুলেটর — ফ্লোর ও দেয়ালের টাইলস পিস ও বক্স হিসাব | VibeDesk',
      description: 'ঘরের মাপ ও টাইলস সাইজ দিয়ে কাটিং অপচয়সহ কত পিস ও কত বক্স টাইলস লাগবে হিসাব করুন।',
    },
  },
  {
    id: 'soil-sand-calculator',
    name: 'মাটি ও বালু পরিমাপ (CFT) ক্যালকুলেটর',
    slug: 'soil-sand-calculator',
    aliases: ['sand-cft-calculator', 'mati-bhorat-calculator', 'earthwork-calculator'],
    category: 'calculators',
    subcategory: 'Everyday',
    icon: 'Ruler',
    shortDescription: 'জমি ভরাট, পুকুর খনন বা বালুর স্তূপের সিএফটি (CFT), ঘনমিটার, ট্রাক সংখ্যা ও খরচ হিসাব।',
    introduction:
      'দৈর্ঘ্য, প্রস্থ ও গভীরতা/উচ্চতা দিয়ে জমি ভরাটের মাটি বা নির্মাণ কাজের বালুর মোট সিএফটি (CFT), কত গাড়ি লাগবে এবং আনুমানিক খরচ হিসাব করুন।',
    searchKeywords: [
      'soil volume calculator',
      'sand cft calculator',
      'earth filling calculator bd',
      'মাটি পরিমাপ ক্যালকুলেটর',
      'মাটির হিসাব ক্যালকুলেটর',
      'মাটির হিসাব',
      'মাটি ভরাটের হিসাব',
      'বালু মাপার ক্যালকুলেটর',
      'বালুর সিএফটি হিসাব',
      'mati balu hisab',
    ],
    supportedInputs: ['দৈর্ঘ্য, প্রস্থ, উচ্চতা/গভীরতা (ফুট), ভরাট অতিরিক্ত %, প্রতি গাড়ির সিএফটি'],
    supportedOutputs: ['মোট সিএফটি, ঘনমিটার, ট্রাক সংখ্যা ও আনুমানিক খরচ'],
    workspaceType: 'calculator',
    processingEngine: 'Earthwork & Aggregate CFT Volume Engine',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-12-03',
    verifiedCapabilities: [
      'Calculates exact and compaction-adjusted CFT & cubic meters',
      'Converts total CFT into editable truck/trolley loads',
    ],
    limitations: ['মাটি বসে যাওয়ার (compaction) হার মাটির ধরন অনুযায়ী ১০%–২০% হতে পারে'],
    instructions: ['দৈর্ঘ্য, প্রস্থ ও উচ্চতা বসিয়ে সিএফটি ও ট্রাকের সংখ্যা দেখুন।'],
    faqs: [
      {
        question: '১ ট্রাক বালু বা মাটি সাধারণত কত সিএফটি হয়?',
        answer: 'মিনি ট্রাকে সাধারণত ২০০–২৫০ সিএফটি এবং ৬ চাকার বড় ট্রাকে ৪৫০–৫৫০ সিএফটি ধরে।',
      },
    ],
    seoMetadata: {
      title: 'মাটি ও বালু পরিমাপ (CFT) ও ট্রাক হিসাব ক্যালকুলেটর | VibeDesk',
      description: 'মাটি ভরাট, খনন ও বালুর সিএফটি (CFT), গাড়ির সংখ্যা এবং আনুমানিক খরচ হিসাব করুন।',
    },
  },
  {
    id: 'rod-weight-calculator',
    name: 'এমএস রডের ওজন ক্যালকুলেটর (কেজি ও টন)',
    slug: 'rod-weight-calculator',
    aliases: ['steel-weight-calculator', 'ms-rod-calculator', 'rod-ojon-calculator'],
    category: 'calculators',
    subcategory: 'Everyday',
    icon: 'Calculator',
    shortDescription: '৮, ১০, ১২, ১৬, ২০, ২২ ও ২৫ মিমি এমএস রডের ওজন (D²/১৬২.২ ও D²/৫৩৩ সূত্র) কেজি ও টনে হিসাব।',
    introduction:
      'সিভিল ইঞ্জিনিয়ারিংয়ের মানক সূত্র (D² ÷ ১৬২.২ কেজি/মিটার বা D² ÷ ৫৩৩ কেজি/ফুট) ব্যবহার করে বিভিন্ন ব্যাসের এমএস রডের মোট ওজন কেজি, মেট্রিক টন ও দাম হিসাব করুন।',
    searchKeywords: [
      'rod weight calculator',
      'ms rod weight calculator bd',
      'steel bar weight formula',
      'রডের ওজন ক্যালকুলেটর',
      'রডের হিসাব',
      '১৬ মিমি রডের ওজন',
      '১০ মিমি রডের ওজন',
      'rod ojon',
    ],
    supportedInputs: ['রডের ব্যাস (মিমি), প্রতিটি রডের দৈর্ঘ্য (ফুট/মিটার), সংখ্যা, কেজিপ্রতি দর'],
    supportedOutputs: ['প্রতি রডের ওজন, মোট কেজি, মেট্রিক টন ও আনুমানিক দাম'],
    workspaceType: 'calculator',
    processingEngine: 'Steel Bar Unit-Weight Engine (D²/162.2 kg/m, D²/533 kg/ft)',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-12-03',
    verifiedCapabilities: [
      'Supports 8mm to 32mm standard diameters in feet or meters',
      'Multi-size bill of quantities with total kg, metric tons, and cost',
    ],
    limitations: ['কারখানাভেদে রডের রোলিং টলারেন্সের কারণে ওজনে ±২% সামান্য তারতম্য হতে পারে'],
    instructions: ['রডের ব্যাস, দৈর্ঘ্য ও পিস সংখ্যা বসিয়ে মোট কেজি ও টন দেখুন।'],
    faqs: [
      {
        question: 'রডের ওজন বের করার সহজ সূত্র কী?',
        answer: 'প্রতি মিটারে (D² ÷ ১৬২.২) কেজি এবং প্রতি ফুটে (D² ÷ ৫৩৩) কেজি, যেখানে D হলো মিলিমিটারে রডের ব্যাস।',
      },
    ],
    seoMetadata: {
      title: 'এমএস রডের ওজন ক্যালকুলেটর (৮–৩২ মিমি, কেজি ও টন) | VibeDesk',
      description: 'D²/১৬২.২ ও D²/৫৩৩ সূত্রে ৮, ১০, ১২, ১৬, ২০ ও ২৫ মিমি এমএস রডের ওজন কেজি ও টনে হিসাব করুন।',
    },
  },
  {
    id: 'house-cost-calculator',
    name: 'বাড়ি তৈরির আনুমানিক খরচ ক্যালকুলেটর (বাংলাদেশ)',
    slug: 'house-cost-calculator',
    aliases: ['bari-toirir-khoroch', 'construction-cost-calculator-bd'],
    category: 'calculators',
    subcategory: 'Financial',
    icon: 'Landmark',
    shortDescription: 'প্রতি তলার বর্গফুট, তলা সংখ্যা ও সম্পাদনাযোগ্য বর্গফুট হার অনুযায়ী বাড়ি তৈরির বাজেট ও খাতভিত্তিক বিভাজন।',
    introduction:
      'বাংলাদেশে একতলা বা বহুতল বাড়ি তৈরির জন্য প্রতি বর্গফুটের সম্পাদনাযোগ্য হার বসিয়ে মোট আনুমানিক খরচ এবং রড, সিমেন্ট, ইট, বালু, রাজমিস্ত্রি ও ফিনিশিংয়ের খাতভিত্তিক বাজেট দেখুন।',
    searchKeywords: [
      'house construction cost calculator bd',
      'bari toirir khoroch calculator',
      'বাড়ি তৈরির খরচ ক্যালকুলেটর',
      'বাড়ি করার খরচ হিসাব',
      'বিল্ডিং তৈরির খরচ',
      '১ তলা বাড়ি তৈরির খরচ',
    ],
    supportedInputs: ['প্রতি তলার ক্ষেত্রফল (বর্গফুট), তলা সংখ্যা, বর্গফুটপ্রতি দর, পাইলিং/অতিরিক্ত খরচ'],
    supportedOutputs: ['মোট বর্গফুট, আনুমানিক বাজেট ও ৬ খাতে বিভাজন'],
    workspaceType: 'calculator',
    processingEngine: 'Editable Built-Up Area Construction Cost Estimator',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-12-03',
    verifiedCapabilities: [
      'Editable structure, standard finish, and premium finish per-sq-ft presets',
      'Category breakdown across steel, cement, bricks, sand, labour, and finishing',
    ],
    limitations: ['এটি প্রাথমিক ধারণার জন্য; প্রকৃত দরপত্র প্রকৌশলী ও বাজারদরের ওপর নির্ভরশীল'],
    instructions: ['ফ্লোর এরিয়া, তলা সংখ্যা ও এলাকার প্রতি বর্গফুট হার বসিয়ে বাজেট দেখুন।'],
    faqs: [
      {
        question: 'বাড়ি তৈরির খরচে কি পাইলিং আলাদা ধরতে হয়?',
        answer: 'হ্যাঁ, মাটির সয়েল টেস্ট অনুযায়ী পাইলিং লাগলে তা সাধারণ সুপারস্ট্রাকচার খরচের বাইরে আলাদা বাজেট হিসেবে যোগ করতে হয়।',
      },
    ],
    seoMetadata: {
      title: 'বাড়ি তৈরির আনুমানিক খরচ ক্যালকুলেটর বাংলাদেশ (বর্গফুট ও খাতভিত্তিক) | VibeDesk',
      description: 'বর্গফুট ও তলা সংখ্যা দিয়ে বাড়ি তৈরির মোট বাজেট ও রড-সিমেন্ট-ইট-শ্রমের খাতভিত্তিক হিসাব দেখুন।',
    },
  },
  {
    id: 'cash-out-charge-calculator',
    name: 'বিকাশ, নগদ ও রকেট ক্যাশ আউট চার্জ ক্যালকুলেটর',
    slug: 'cash-out-charge-calculator',
    aliases: ['bkash-cash-out-charge', 'nagad-cash-out-charge', 'mfs-charge-calculator'],
    category: 'calculators',
    subcategory: 'Financial',
    icon: 'Receipt',
    shortDescription: 'বিকাশ (১.৮৫% / প্রিয় এজেন্ট ১.৪৯%), নগদ (১.২৫% / ১.৫০%) ও রকেট ক্যাশ আউট চার্জ এবং ব্যালেন্স থেকে সর্বোচ্চ উত্তোলনযোগ্য টাকা।',
    introduction:
      'নির্দিষ্ট পরিমাণ টাকা হাতে পেতে কত চার্জ কাটবে অথবা অ্যাকাউন্টের মোট ব্যালেন্স থেকে চার্জ বাদে সর্বোচ্চ কত টাকা ক্যাশ আউট করা যাবে—দুইভাবেই তাৎক্ষণিক হিসাব করুন।',
    searchKeywords: [
      'bkash cash out charge calculator',
      'nagad cash out charge calculator',
      'rocket cash out charge',
      'বিকাশ ক্যাশ আউট চার্জ',
      'নগদ ক্যাশ আউট চার্জ',
      'ক্যাশ আউট চার্জ ক্যালকুলেটর',
      'বিকাশ হাজারে কত টাকা কাটে',
      'bkash charge',
      'nagad charge',
    ],
    supportedInputs: ['টাকার পরিমাণ, চার্জের শতকরা হার (সম্পাদনাযোগ্য), হিসাবের দিক'],
    supportedOutputs: ['হাতে প্রাপ্য নগদ, মোট চার্জ, অ্যাকাউন্ট থেকে কর্তন ও হাজারপ্রতি চার্জ'],
    workspaceType: 'calculator',
    processingEngine: 'Bidirectional MFS Cash-Out Charge Engine',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-12-03',
    verifiedCapabilities: [
      'Editable presets for bKash Regular (1.85%), bKash Priyo (1.49%), Nagad App (1.25%), Nagad USSD (1.50%), Rocket (1.67%)',
      'Supports both "Cash I want to receive" and "Max withdrawable from total balance"',
    ],
    limitations: ['অপারেটরভেদে চার্জ ও প্রিয় এজেন্ট লিমিট পরিবর্তন হতে পারে; সর্বশেষ হার সম্পাদনা করা যাবে'],
    instructions: ['অপারেটর প্রিসেট বা নিজের হার নির্বাচন করে টাকার পরিমাণ লিখুন।'],
    faqs: [
      {
        question: 'অ্যাকাউন্টে ১০,০০০ টাকা থাকলে চার্জ বাদে কত টাকা ক্যাশ আউট করা যাবে?',
        answer: '১.৮৫% হারে ১০,০০০ ÷ ১.০১৮৫ ≈ ৯,৮১৮.৩৬ টাকা হাতে পাবেন এবং বাকি ১৮১.৬৪ টাকা চার্জ হিসেবে কাটবে।',
      },
    ],
    seoMetadata: {
      title: 'বিকাশ, নগদ ও রকেট ক্যাশ আউট চার্জ ক্যালকুলেটর | VibeDesk',
      description: 'বিকাশ, নগদ ও রকেট ক্যাশ আউট চার্জ এবং অ্যাকাউন্টের মোট ব্যালেন্স থেকে সর্বোচ্চ উত্তোলনযোগ্য টাকা হিসাব করুন।',
    },
  },
  {
    id: 'compound-interest-calculator',
    name: 'চক্রবৃদ্ধি মুনাফা (Compound Interest) ক্যালকুলেটর',
    slug: 'compound-interest-calculator',
    aliases: ['chokrobriddhi-munafa-calculator', 'compounding-calculator'],
    category: 'calculators',
    subcategory: 'Financial',
    icon: 'BarChart3',
    shortDescription: 'বার্ষিক, ষান্মাসিক, ত্রৈমাসিক বা মাসিক চক্রবৃদ্ধি মুনাফা, সরল মুনাফার সাথে তুলনা ও বছরভিত্তিক সূচি।',
    introduction:
      'এককালীন মূলধন বা মাসিক নিয়মিত সঞ্চয়ের ওপর চক্রবৃদ্ধি হারে মেয়াদ শেষে মোট মুনাফা ও স্থিতি কত হবে তা বছরভিত্তিক তালিকাসহ দেখুন।',
    searchKeywords: [
      'compound interest calculator',
      'চক্রবৃদ্ধি মুনাফা ক্যালকুলেটর',
      'চক্রবৃদ্ধি সুদ হিসাব',
      'সঞ্চয়ের মুনাফা ক্যালকুলেটর',
      'কম্পাউন্ডিং ক্যালকুলেটর',
      'chokrobriddhi munafa',
    ],
    supportedInputs: ['মূলধন, বার্ষিক মুনাফার হার %, সময় (বছর), চক্রবৃদ্ধির ধাপ, ঐচ্ছিক মাসিক জমা'],
    supportedOutputs: ['মেয়াদান্তে মোট পরিমাণ, চক্রবৃদ্ধি মুনাফা, সরলের চেয়ে অতিরিক্ত আয় ও বছরভিত্তিক তালিকা'],
    workspaceType: 'calculator',
    processingEngine: 'Periodic Compound Interest & Simple Comparison Engine',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-12-03',
    verifiedCapabilities: [
      'Yearly, half-yearly, quarterly, and monthly compounding frequencies',
      'Direct comparison against simple interest plus year-by-year growth schedule',
    ],
    limitations: ['ব্যাংক আমানতের ক্ষেত্রে উৎসে কর (TDS) ও আবগারি শুল্ক আলাদাভাবে প্রযোজ্য হতে পারে'],
    instructions: ['মূলধন, হার ও সময় বসিয়ে চক্রবৃদ্ধি বৃদ্ধির তালিকা দেখুন।'],
    faqs: [
      {
        question: 'সরল মুনাফা ও চক্রবৃদ্ধি মুনাফার পার্থক্য কী?',
        answer: 'সরল মুনাফায় কেবল আসল টাকার ওপর মুনাফা হয়, আর চক্রবৃদ্ধিতে প্রতি ধাপের অর্জিত মুনাফা আসলের সাথে যোগ হয়ে পরের ধাপে তার ওপরেও মুনাফা হয়।',
      },
    ],
    seoMetadata: {
      title: 'চক্রবৃদ্ধি মুনাফা (Compound Interest) ক্যালকুলেটর ও বছরভিত্তিক সূচি | VibeDesk',
      description: 'বার্ষিক, ষান্মাসিক, ত্রৈমাসিক বা মাসিক চক্রবৃদ্ধি মুনাফা ও সরল মুনাফার পার্থক্য হিসাব করুন।',
    },
  },
  {
    id: 'budget-calculator',
    name: 'ব্যক্তিগত ও পারিবারিক মাসিক বাজেট ক্যালকুলেটর',
    slug: 'budget-calculator',
    aliases: ['monthly-budget-calculator', 'ay-bay-calculator'],
    category: 'calculators',
    subcategory: 'Financial',
    icon: 'Calculator',
    shortDescription: 'মাসিক আয়, সংসারের জরুরি খরচ, ব্যক্তিগত ব্যয় ও সঞ্চয়ের হার (৫০/৩০/২০) হিসাব করুন।',
    introduction:
      'মাসিক বেতন বা আয়ের বিপরীতে বাড়ি ভাড়া, বাজার, বিল, শিক্ষা ও সঞ্চয়ের খাত সাজিয়ে মাস শেষে কত টাকা উদ্বৃত্ত বা ঘাটতি থাকছে তা সম্পূর্ণ ব্যক্তিগতভাবে ব্রাউজারেই হিসাব করুন।',
    searchKeywords: [
      'monthly budget calculator',
      'family budget calculator bd',
      'বাজেট ক্যালকুলেটর',
      'আয় ব্যয় হিসাব ক্যালকুলেটর',
      'সংসারের খরচ হিসাব',
      'মানি ম্যানেজমেন্ট ক্যালকুলেটর',
    ],
    supportedInputs: ['মাসিক আয় এবং খাতভিত্তিক ব্যয় ও সঞ্চয়'],
    supportedOutputs: ['উদ্বৃত্ত/ঘাটতি, কার্যকর সঞ্চয়ের হার % এবং জরুরি/অতিরিক্ত/সঞ্চয় বিভাজন'],
    workspaceType: 'calculator',
    processingEngine: 'Local Privacy-First Household Budget Allocator',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-12-03',
    verifiedCapabilities: [
      'Editable Bangla household categories (rent, groceries, utilities, education, savings)',
      'Tracks effective savings rate % and surplus/deficit locally in browser',
    ],
    limitations: ['হিসাব কেবল ব্রাউজারে থাকে এবং কোনো সার্ভারে পাঠানো হয় না'],
    instructions: ['মাসিক আয় ও খরচের খাতগুলো সম্পাদনা করে সঞ্চয় ও উদ্বৃত্ত দেখুন।'],
    faqs: [
      {
        question: 'বাজেটের ৫০/৩০/২০ নিয়ম কী?',
        answer: 'আয়ের প্রায় ৫০% জরুরি খরচে, ৩০% ব্যক্তিগত বা জীবনযাত্রার খরচে এবং অন্তত ২০% সঞ্চয় বা বিনিয়োগে রাখার একটি সহজ নির্দেশিকা।',
      },
    ],
    seoMetadata: {
      title: 'মাসিক বাজেট ও আয়-ব্যয় হিসাব ক্যালকুলেটর | VibeDesk',
      description: 'পরিবারের মাসিক আয়, জরুরি খরচ, সঞ্চয়ের হার ও উদ্বৃত্ত হিসাব করুন ব্রাউজারেই।',
    },
  },
  {
    id: 'daily-profit-calculator',
    name: 'দৈনিক ও মাসিক ব্যবসার লাভ–ক্ষতি ক্যালকুলেটর',
    slug: 'daily-profit-calculator',
    aliases: ['business-profit-calculator', 'lav-khoti-calculator'],
    category: 'calculators',
    subcategory: 'Financial',
    icon: 'Receipt',
    shortDescription: 'কেনা দাম, বিক্রয়মূল্য, দৈনিক বিক্রি ও পরিচালনা খরচ বাদ দিয়ে দৈনিক/মাসিক নিট লাভ, মার্জিন ও ব্রেক-ইভেন হিসাব।',
    introduction:
      'দোকান, খুচরা ব্যবসা বা অনলাইন শপের প্রতি পিস লাভ, গ্রস মার্জিন (%), দৈনিক ভাড়া/ডেলিভারি খরচ বাদে নিট লাভ এবং ব্রেক-ইভেন বিক্রয় সংখ্যা নির্ণয় করুন।',
    searchKeywords: [
      'daily profit calculator',
      'business profit margin calculator',
      'লাভ ক্ষতি ক্যালকুলেটর',
      'ব্যবসার লাভ হিসাব',
      'ডেইলি প্রফিট ক্যালকুলেটর',
      'দৈনিক লাভ ক্যালকুলেটর',
      'lav khoti hisab',
    ],
    supportedInputs: ['প্রতি পিস কেনা দাম, বিক্রয় মূল্য, দৈনিক বিক্রয় সংখ্যা, দৈনিক খরচ, মাসে খোলা দিন'],
    supportedOutputs: ['প্রতি পিস লাভ, মার্জিন %, মার্কআপ %, দৈনিক ও মাসিক নিট লাভ, ব্রেক-ইভেন ইউনিট'],
    workspaceType: 'calculator',
    processingEngine: 'Unit Economics & Operating Break-Even Engine',
    localeSupport: ['bn', 'en'],
    status: 'published',
    publishedAt: '2026-12-03',
    verifiedCapabilities: [
      'Distinguishes profit margin (%) from markup (%)',
      'Computes daily & monthly net profit after shop overhead and daily break-even units',
    ],
    limitations: ['বহু-পণ্য ব্যবসার ক্ষেত্রে গড় কেনা ও বিক্রয়মূল্য ব্যবহার করুন'],
    instructions: ['কেনা দাম, বিক্রয় মূল্য, দৈনিক বিক্রি ও খরচ বসিয়ে নিট লাভ দেখুন।'],
    faqs: [
      {
        question: 'ব্রেক-ইভেন (Break-even) বিক্রয় সংখ্যা কী?',
        answer: 'প্রতিদিন অন্তত কত পিস পণ্য বিক্রি করলে দোকান ভাড়া ও অন্যান্য দৈনিক খরচ উঠে আসে (লাভ বা লোকসান শূন্য হয়) তাকে ব্রেক-ইভেন বলে।',
      },
    ],
    seoMetadata: {
      title: 'দৈনিক ও মাসিক ব্যবসার লাভ–ক্ষতি ও মার্জিন ক্যালকুলেটর | VibeDesk',
      description: 'কেনা দাম, বিক্রয়মূল্য ও দোকান খরচ বাদ দিয়ে দৈনিক/মাসিক নিট লাভ, মার্জিন ও ব্রেক-ইভেন হিসাব করুন।',
    },
  },

  // ==========================================
  // 6. FILE UTILITIES
  // ==========================================
  {
    id: 'zip-archive-creator',
    name: 'ZIP Archive Creator',
    slug: 'zip-creator',
    category: 'file-utilities',
    subcategory: 'Archiving',
    icon: 'FolderArchive',
    shortDescription: 'Package multiple local files into a compressed .zip archive directly in your browser.',
    introduction:
      'Select files from your device, inspect their individual sizes, choose your compression level, and bundle them into a standard .zip archive without uploading anything.',
    searchKeywords: ['create zip', 'compress files to zip', 'bundle files', 'make zip online'],
    supportedInputs: ['Any local files'],
    supportedOutputs: ['Standard .zip archive'],
    workspaceType: 'file',
    processingEngine: 'JSZip DEFLATE compression engine',
    status: 'published',
    publishedAt: '2026-10-15',
    verifiedCapabilities: [
      'Supports bundling multiple files of any format',
      'Configurable DEFLATE compression level (Store, Fast, Maximum)',
      'Displays uncompressed vs. compressed archive byte size',
    ],
    limitations: ['Total combined file size should stay under 150 MB to fit comfortably in browser RAM'],
    instructions: [
      'Add one or more files to the archive queue.',
      'Enter a custom filename for your ZIP archive and select compression level.',
      'Click "Build ZIP Archive" and download the resulting .zip file.',
    ],
    faqs: [
      {
        question: 'Are the files inside my ZIP uploaded to any server?',
        answer: 'No. The ZIP file is assembled directly inside your browser memory using JSZip.',
      },
    ],
    seoMetadata: {
      title: 'Create ZIP Archives Online – Private Browser File Bundler | VibeDesk',
      description: 'Combine and compress multiple files into a standard .zip archive locally in your browser.',
    },
  },
  {
    id: 'file-hash-checksum',
    name: 'File Hash & Checksum Verifier',
    slug: 'file-checksum',
    category: 'file-utilities',
    subcategory: 'Integrity & Checksums',
    icon: 'Fingerprint',
    shortDescription: 'Compute and verify SHA-256, SHA-384, SHA-512, and SHA-1 cryptographic file hashes locally.',
    introduction:
      'Verify downloaded installers, documents, or backups by computing cryptographic SHA-256, SHA-512, and SHA-1 digests locally via the Web Crypto API and comparing against an expected checksum.',
    searchKeywords: ['sha256 checksum', 'verify file hash', 'sha512', 'sha1 hash', 'file integrity'],
    supportedInputs: ['Any local file or text string'],
    supportedOutputs: ['Hexadecimal SHA-256, SHA-384, SHA-512, and SHA-1 digests + Match verification'],
    workspaceType: 'file',
    processingEngine: 'Hardware-accelerated Web Crypto API (crypto.subtle)',
    status: 'published',
    publishedAt: '2026-10-16',
    verifiedCapabilities: [
      'Simultaneous computation of SHA-256, SHA-384, SHA-512, and SHA-1 hashes',
      'Instant comparison box to verify whether a file matches an expected published hash',
    ],
    limitations: ['MD5 is intentionally omitted in favor of collision-resistant Web Crypto SHA standards'],
    instructions: [
      'Select any file from your device.',
      'View the computed SHA-256, SHA-384, SHA-512, and SHA-1 hexadecimal digests.',
      'Optionally paste an expected checksum to verify an exact match.',
    ],
    faqs: [
      {
        question: 'Why is Web Crypto hashing so fast?',
        answer: 'Modern browsers execute crypto.subtle.digest in native C++/Rust threads with CPU SHA extensions.',
      },
    ],
    seoMetadata: {
      title: 'SHA-256 & SHA-512 File Checksum Calculator Online | VibeDesk',
      description: 'Calculate and verify SHA-256, SHA-512, and SHA-1 file hashes locally in your browser using Web Crypto.',
    },
  },

  // ==========================================
  // PLANNED BACKLOG (NOT EXPOSED AS PUBLIC FUNCTIONAL TOOLS)
  // Per Section 7 & 15: Advanced Office/OCR/Media conversions remain planned
  // until full client-side fidelity is verified.
  // ==========================================
  {
    id: 'word-to-pdf-planned',
    name: 'Word to PDF',
    slug: 'word-to-pdf',
    category: 'pdf',
    subcategory: 'Convert PDF',
    icon: 'FileType',
    shortDescription: 'Convert DOCX files to PDF with full pagination fidelity.',
    introduction: 'Planned local DOCX layout renderer.',
    searchKeywords: ['docx to pdf'],
    supportedInputs: ['.docx'],
    supportedOutputs: ['.pdf'],
    workspaceType: 'file',
    processingEngine: 'Planned WASM layout engine',
    status: 'planned',
    publishedAt: '2026-12-01',
    verifiedCapabilities: [],
    limitations: ['Requires full OpenXML font & pagination fidelity before public release'],
    instructions: [],
    faqs: [],
    seoMetadata: { title: 'Word to PDF', description: 'Planned' },
  },
  {
    id: 'ocr-pdf-planned',
    name: 'OCR PDF',
    slug: 'ocr-pdf',
    category: 'pdf',
    subcategory: 'Optimize PDF',
    icon: 'ScanText',
    shortDescription: 'Recognize text in scanned PDFs.',
    introduction: 'Planned local optical character recognition.',
    searchKeywords: ['ocr pdf'],
    supportedInputs: ['.pdf'],
    supportedOutputs: ['.pdf'],
    workspaceType: 'file',
    processingEngine: 'Planned WebAssembly OCR worker',
    status: 'planned',
    publishedAt: '2026-12-01',
    verifiedCapabilities: [],
    limitations: ['Under evaluation for language training data bundle size'],
    instructions: [],
    faqs: [],
    seoMetadata: { title: 'OCR PDF', description: 'Planned' },
  },
  ...BATCH_3_4_5_CALCULATOR_TOOLS,
];

// ==========================================
// REGISTRY QUERY HELPERS (STRICTLY PUBLISHED ONLY)
// ==========================================

export function getPublishedTools(): ToolDefinition[] {
  return TOOL_REGISTRY.filter((tool) => tool.status === 'published');
}

export function getToolBySlug(categorySlug: string, toolSlug: string): ToolDefinition | undefined {
  return getPublishedTools().find(
    (t) => t.category === categorySlug && t.slug === toolSlug
  );
}

export interface ResolvedToolRoute {
  tool: ToolDefinition;
  isAlias: boolean;
  matchedAlias?: string;
  canonicalPath: string;
}

/**
 * Resolves either a canonical `/:category/:slug/` route or a registered alias
 * (such as `/images/teletalk-photo-resizer/` or `/converters/bijoy-to-unicode/`).
 */
export function resolveToolRouteOrAlias(
  categorySlug: string,
  toolSlug: string
): ResolvedToolRoute | undefined {
  const exact = getToolBySlug(categorySlug, toolSlug);
  if (exact) {
    return {
      tool: exact,
      isAlias: false,
      canonicalPath: `/${exact.category}/${exact.slug}/`,
    };
  }

  const combinedPath = `${categorySlug}/${toolSlug}`;
  for (const tool of getPublishedTools()) {
    const aliases = tool.aliases ?? [];
    if (
      (tool.category === categorySlug && aliases.includes(toolSlug)) ||
      aliases.includes(combinedPath) ||
      aliases.includes(toolSlug)
    ) {
      return {
        tool,
        isAlias: true,
        matchedAlias: toolSlug,
        canonicalPath: `/${tool.category}/${tool.slug}/`,
      };
    }
  }

  return undefined;
}

/**
 * Validates that every published tool has a unique ID, unique canonical path,
 * and zero colliding aliases.
 */
export function validateToolRegistryIntegrity(): {
  valid: boolean;
  publishedCount: number;
  errors: string[];
} {
  const errors: string[] = [];
  const seenIds = new Set<string>();
  const seenPaths = new Set<string>();
  const published = getPublishedTools();

  for (const tool of published) {
    if (seenIds.has(tool.id)) {
      errors.push(`Duplicate tool id: ${tool.id}`);
    }
    seenIds.add(tool.id);

    const canonical = `/${tool.category}/${tool.slug}/`;
    if (seenPaths.has(canonical)) {
      errors.push(`Duplicate canonical path: ${canonical}`);
    }
    seenPaths.add(canonical);
  }

  for (const tool of published) {
    for (const alias of tool.aliases ?? []) {
      const aliasPath = alias.includes('/') ? `/${alias}/` : `/${tool.category}/${alias}/`;
      if (seenPaths.has(aliasPath)) {
        errors.push(`Alias ${aliasPath} on ${tool.id} collides with an existing route.`);
      }
      seenPaths.add(aliasPath);
    }
  }

  return {
    valid: errors.length === 0,
    publishedCount: published.length,
    errors,
  };
}

export function getToolById(id: string): ToolDefinition | undefined {
  return getPublishedTools().find((t) => t.id === id);
}

export function getToolsByCategory(categorySlug: ToolCategorySlug): ToolDefinition[] {
  return getPublishedTools().filter((t) => t.category === categorySlug);
}

export function getCategoryBySlug(slug: string): CategoryDefinition | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getFeaturedTools(limit = 8): ToolDefinition[] {
  return getPublishedTools()
    .filter((t) => typeof t.featuredPriority === 'number')
    .sort((a, b) => (a.featuredPriority ?? 99) - (b.featuredPriority ?? 99))
    .slice(0, limit);
}

export function getRecentlyAddedTools(limit = 4): ToolDefinition[] {
  return [...getPublishedTools()]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, limit);
}

export function getRelatedTools(tool: ToolDefinition, limit = 4): ToolDefinition[] {
  const sameCategory = getPublishedTools().filter(
    (t) => t.category === tool.category && t.id !== tool.id
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const others = getFeaturedTools(8).filter(
    (t) => t.id !== tool.id && !sameCategory.some((sc) => sc.id === t.id)
  );
  return [...sameCategory, ...others].slice(0, limit);
}

const BANGLA_DIGIT_MAP: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

/**
 * Normalizes Bangla Unicode variants (nukta forms, Bangla digits, common misspellings)
 * and Latin case so Bangla, Banglish, and typo queries match reliably.
 */
export function normalizeBanglaSearchText(raw: string): string {
  return raw
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/[০-৯]/g, (ch) => BANGLA_DIGIT_MAP[ch] ?? ch)
    .replace(/য়/g, 'য়')
    .replace(/ড়/g, 'ড়')
    .replace(/ঢ়/g, 'ঢ়')
    .replace(/বসয়/g, 'বয়স')
    .replace(/জাকাত/g, 'যাকাত')
    .replace(/সাইন্টিফিক/g, 'সায়েন্টিফিক')
    .replace(/এরিয়ার/g, 'এরিয়ার')
    .replace(/বকেয়া/g, 'বকেয়া')
    .replace(/খতিয়ান/g, 'খতিয়ান')
    .replace(/প্রেগনেন্সি/g, 'প্রেগন্যান্সি')
    .replace(/সঞ্চয়পত্র/g, 'সঞ্চয়পত্র')
    .replace(/আয়কর/g, 'আয়কর')
    .replace(/ওয়ারিশ/g, 'ওয়ারিশ')
    .replace(/বিয়ারিং/g, 'বিয়ারিং')
    .replace(/ডিগ্রী/g, 'ডিগ্রি')
    .replace(/\s+/g, ' ');
}

const GENERIC_SEARCH_TOKENS = new Set([
  'ক্যালকুলেটর',
  'calculator',
  'হিসাব',
  'বাংলা',
  'bangla',
  'অনলাইন',
  'online',
  'bd',
  'বাংলাদেশ',
  'bangladesh',
  '2023',
  '2024',
  '2025',
  '2026',
  'এপ',
  'অ্যাপ',
  'app',
  'apps',
]);

export function searchPublishedTools(query: string): ToolDefinition[] {
  const q = normalizeBanglaSearchText(query);
  if (!q) return [];

  const tokens = q.split(/\s+/).filter(Boolean);
  const hasSpecificTokens = tokens.some((t) => !GENERIC_SEARCH_TOKENS.has(t));

  const scored = getPublishedTools()
    .map((tool) => {
      let score = 0;
      const nameLower = normalizeBanglaSearchText(tool.name);
      const descLower = normalizeBanglaSearchText(tool.shortDescription);
      const catName = normalizeBanglaSearchText(getCategoryBySlug(tool.category)?.name ?? '');
      const normalizedKeywords = [
        ...tool.searchKeywords,
        tool.slug,
        ...(tool.aliases ?? []),
      ].map((k) => normalizeBanglaSearchText(k));
      const keywordsJoined = normalizedKeywords.join(' ');

      if (nameLower === q) score += 140;
      else if (normalizedKeywords.includes(q)) score += 120;
      else if (nameLower.startsWith(q)) score += 65;
      else if (nameLower.includes(q)) score += 45;

      if (keywordsJoined.includes(q)) score += 55;
      if (descLower.includes(q)) score += 20;
      if (catName.includes(q)) score += 12;

      for (const token of tokens) {
        const isGeneric = hasSpecificTokens && GENERIC_SEARCH_TOKENS.has(token);
        const wName = isGeneric ? 2 : 18;
        const wKey = isGeneric ? 2 : 15;
        const wDesc = isGeneric ? 1 : 6;
        const wCat = isGeneric ? 1 : 5;

        if (nameLower.includes(token)) score += wName;
        if (keywordsJoined.includes(token)) score += wKey;
        if (descLower.includes(token)) score += wDesc;
        if (catName.includes(token)) score += wCat;
      }

      return { tool, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.map((item) => item.tool);
}
