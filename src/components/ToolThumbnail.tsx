import React from 'react';

interface ToolThumbnailProps {
  toolId: string;
  className?: string;
}

const INK = '#182B29';
const MUTED = '#435652';
const LINE = '#C7D3D0';
const SOFT = '#E3EAE8';
const SURFACE = '#F5F7F6';
const PAPER = '#FFFFFF';
const TEAL = '#075F53';
const TEAL_SOFT = '#EDF5F3';
const TERRA = '#B85D3B';
const TERRA_SOFT = '#F8ECE7';
const MAIZE = '#C9922E';
const MAIZE_SOFT = '#FAF3E3';
const BLUE = '#2E6F95';
const BLUE_SOFT = '#EAF2F6';

function renderIllustration(toolId: string): React.ReactNode {
  switch (toolId) {
    /* ============================
       PDF TOOLS (8)
       ============================ */
    case 'merge-pdf':
      // Two stacks aligning at one teal bound spine
      return (
        <g>
          {/* Left stack */}
          <rect x="46" y="42" width="70" height="92" rx="5" fill={PAPER} stroke={LINE} strokeWidth="2" />
          <rect x="54" y="36" width="70" height="92" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="68" y1="58" x2="110" y2="58" stroke={MUTED} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="68" y1="72" x2="104" y2="72" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="68" y1="86" x2="110" y2="86" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="68" y="99" width="26" height="14" rx="2.5" fill={TERRA_SOFT} stroke={TERRA} strokeWidth="1.5" />
          {/* Right stack */}
          <rect x="204" y="42" width="70" height="92" rx="5" fill={PAPER} stroke={LINE} strokeWidth="2" />
          <rect x="196" y="36" width="70" height="92" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="210" y1="58" x2="252" y2="58" stroke={MUTED} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="210" y1="72" x2="246" y2="72" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="210" y1="86" x2="252" y2="86" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="210" y="99" width="26" height="14" rx="2.5" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.5" />
          {/* Central aligned bound spine */}
          <rect x="150" y="28" width="20" height="124" rx="5" fill={TEAL} />
          <circle cx="160" cy="54" r="3" fill={PAPER} />
          <circle cx="160" cy="90" r="3" fill={PAPER} />
          <circle cx="160" cy="126" r="3" fill={PAPER} />
          {/* Converging alignment arrows */}
          <path d="M128 84 L145 84 M140 79 L145 84 L140 89" stroke={TEAL} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M192 84 L175 84 M180 79 L175 84 L180 89" stroke={TEAL} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'split-pdf':
      // Numbered strip separating at a cut
      return (
        <g>
          {/* Left strip of pages */}
          <rect x="38" y="48" width="52" height="84" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <circle cx="52" cy="64" r="7" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.5" />
          <line x1="48" y1="82" x2="78" y2="82" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="48" y1="94" x2="74" y2="94" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />

          <rect x="96" y="48" width="52" height="84" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <circle cx="110" cy="64" r="7" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.5" />
          <line x1="106" y1="82" x2="136" y2="82" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="106" y1="94" x2="132" y2="94" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />

          {/* Dashed cut line */}
          <line x1="168" y1="24" x2="168" y2="156" stroke={TERRA} strokeWidth="2.2" strokeDasharray="6 5" strokeLinecap="round" />
          <circle cx="168" cy="34" r="5" fill={PAPER} stroke={TERRA} strokeWidth="2" />
          <path d="M160 144 L168 152 L176 144" stroke={TERRA} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />

          {/* Separated right strip */}
          <rect x="188" y="48" width="52" height="84" rx="5" fill={PAPER} stroke={TEAL} strokeWidth="2" />
          <circle cx="202" cy="64" r="7" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.5" />
          <line x1="198" y1="82" x2="228" y2="82" stroke={MUTED} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="198" y1="94" x2="222" y2="94" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />

          <rect x="246" y="48" width="44" height="84" rx="5" fill={PAPER} stroke={LINE} strokeWidth="2" />
          <circle cx="260" cy="64" r="7" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.5" />
          <line x1="256" y1="82" x2="278" y2="82" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    case 'organize-pdf':
      return (
        <g>
          <rect x="44" y="44" width="60" height="86" rx="5" fill={PAPER} stroke={LINE} strokeWidth="2" />
          <line x1="56" y1="64" x2="92" y2="64" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="56" y1="78" x2="86" y2="78" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          {/* Lifted rotated page */}
          <g transform="translate(160 90) rotate(-8)">
            <rect x="-34" y="-46" width="68" height="92" rx="5" fill={PAPER} stroke={TEAL} strokeWidth="2.2" />
            <rect x="-22" y="-32" width="44" height="22" rx="3" fill={TEAL_SOFT} />
            <line x1="-22" y1="4" x2="22" y2="4" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="-22" y1="18" x2="12" y2="18" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          </g>
          {/* Rotation arc */}
          <path d="M188 38 A26 26 0 0 1 206 58" stroke={TERRA} strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M201 55 L206 59 L209 53" stroke={TERRA} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {/* Third page */}
          <rect x="216" y="44" width="60" height="86" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="228" y1="64" x2="264" y2="64" stroke={MUTED} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="228" y1="78" x2="258" y2="78" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="228" y1="92" x2="264" y2="92" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    case 'pdf-to-images':
      return (
        <g>
          <rect x="44" y="38" width="76" height="104" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="58" y1="58" x2="106" y2="58" stroke={MUTED} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="58" y="70" width="48" height="34" rx="3" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.5" />
          <line x1="58" y1="118" x2="96" y2="118" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          {/* Arrow */}
          <path d="M132 90 L166 90 M159 83 L166 90 L159 97" stroke={TEAL} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {/* Fanned image frames */}
          <rect x="190" y="34" width="84" height="54" rx="5" fill={PAPER} stroke={BLUE} strokeWidth="2" />
          <circle cx="212" cy="52" r="6" fill={MAIZE} />
          <path d="M196 80 L216 62 L232 74 L248 56 L268 80 Z" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.5" strokeLinejoin="round" />

          <rect x="180" y="96" width="84" height="54" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <circle cx="202" cy="114" r="6" fill={TERRA} />
          <path d="M186 142 L206 124 L224 136 L240 118 L258 142 Z" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      );

    case 'images-to-pdf':
      return (
        <g>
          {/* Left image tiles */}
          <rect x="42" y="34" width="78" height="50" rx="5" fill={PAPER} stroke={BLUE} strokeWidth="2" />
          <circle cx="62" cy="50" r="5.5" fill={MAIZE} />
          <path d="M48 78 L66 60 L82 72 L96 56 L114 78 Z" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.5" strokeLinejoin="round" />

          <rect x="42" y="96" width="78" height="50" rx="5" fill={PAPER} stroke={TERRA} strokeWidth="2" />
          <circle cx="62" cy="112" r="5.5" fill={TERRA} />
          <path d="M48 140 L68 122 L84 134 L98 120 L114 140 Z" fill={TERRA_SOFT} stroke={TERRA} strokeWidth="1.5" strokeLinejoin="round" />

          {/* Arrow */}
          <path d="M134 90 L168 90 M161 83 L168 90 L161 97" stroke={TEAL} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />

          {/* Right bound PDF */}
          <rect x="186" y="32" width="88" height="116" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <rect x="186" y="32" width="12" height="116" rx="3" fill={TEAL} />
          <rect x="208" y="46" width="54" height="36" rx="3" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.4" />
          <rect x="208" y="92" width="54" height="36" rx="3" fill={TERRA_SOFT} stroke={TERRA} strokeWidth="1.4" />
        </g>
      );

    case 'watermark-page-numbers-pdf':
      return (
        <g>
          <rect x="96" y="24" width="128" height="132" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="114" y1="48" x2="196" y2="48" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="114" y1="64" x2="206" y2="64" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="114" y1="80" x2="188" y2="80" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="114" y1="116" x2="198" y2="116" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          {/* Diagonal watermark ribbon */}
          <g transform="translate(160 88) rotate(-26)">
            <rect x="-52" y="-12" width="104" height="24" rx="4" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.8" strokeDasharray="4 3" />
            <line x1="-34" y1="0" x2="34" y2="0" stroke={TEAL} strokeWidth="2.5" strokeLinecap="round" />
          </g>
          {/* Corner folio page-number marker */}
          <rect x="190" y="132" width="22" height="14" rx="3" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.6" />
          <circle cx="201" cy="139" r="2.5" fill={MAIZE} />
        </g>
      );

    case 'pdf-metadata-cleaner':
      return (
        <g>
          <rect x="66" y="28" width="116" height="124" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          {/* Metadata tag rows */}
          <rect x="82" y="48" width="32" height="10" rx="2" fill={TERRA_SOFT} stroke={TERRA} strokeWidth="1.4" />
          <line x1="122" y1="53" x2="164" y2="53" stroke={TERRA} strokeWidth="2" strokeDasharray="3 3" />
          <rect x="82" y="70" width="32" height="10" rx="2" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.4" />
          <line x1="122" y1="75" x2="158" y2="75" stroke={MAIZE} strokeWidth="2" strokeDasharray="3 3" />
          <line x1="82" y1="100" x2="166" y2="100" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="82" y1="116" x2="150" y2="116" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          {/* Clean shield check on right */}
          <path d="M224 46 L256 58 V92 C256 114 240 128 224 136 C208 128 192 114 192 92 V58 Z" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M212 90 L221 99 L238 80" stroke={TEAL} strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'compress-pdf':
      return (
        <g>
          {/* Heavy left stack */}
          <rect x="44" y="34" width="66" height="112" rx="5" fill={PAPER} stroke={LINE} strokeWidth="2" />
          <rect x="52" y="40" width="66" height="100" rx="5" fill={PAPER} stroke={LINE} strokeWidth="2" />
          <rect x="60" y="46" width="66" height="88" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="74" y1="68" x2="112" y2="68" stroke={MUTED} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="74" y1="84" x2="108" y2="84" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="74" y1="100" x2="112" y2="100" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          {/* Opposing compression arrows */}
          <path d="M142 90 L166 90 M159 83 L166 90 L159 97" stroke={TEAL} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M282 90 L258 90 M265 83 L258 90 L265 97" stroke={TERRA} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {/* Slim compact PDF */}
          <rect x="182" y="48" width="60" height="84" rx="5" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2.2" />
          <line x1="196" y1="74" x2="228" y2="74" stroke={TEAL} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="196" y1="88" x2="224" y2="88" stroke={TEAL} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="196" y1="102" x2="218" y2="102" stroke={TEAL} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    /* ============================
       IMAGE TOOLS (5)
       ============================ */
    case 'resize-image':
      // Crop/resize frame with prominent corner handles
      return (
        <g>
          {/* Outer original boundary */}
          <rect x="52" y="28" width="216" height="124" rx="4" fill={PAPER} stroke={LINE} strokeWidth="1.8" strokeDasharray="5 4" />
          {/* Active resized crop frame */}
          <rect x="76" y="44" width="144" height="92" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2.2" />
          {/* Landscape geometry inside */}
          <circle cx="106" cy="68" r="9" fill={MAIZE} />
          <path d="M84 128 L118 92 L144 112 L172 82 L212 128 Z" fill={PAPER} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          {/* Proportion diagonal guide */}
          <line x1="220" y1="136" x2="262" y2="148" stroke={TERRA} strokeWidth="2" strokeLinecap="round" />
          {/* Corner handles */}
          <rect x="70" y="38" width="12" height="12" rx="2" fill={PAPER} stroke={TEAL} strokeWidth="2.2" />
          <rect x="214" y="38" width="12" height="12" rx="2" fill={PAPER} stroke={TEAL} strokeWidth="2.2" />
          <rect x="70" y="130" width="12" height="12" rx="2" fill={PAPER} stroke={TEAL} strokeWidth="2.2" />
          <rect x="214" y="130" width="12" height="12" rx="2" fill={TEAL} stroke={TEAL} strokeWidth="2.2" />
        </g>
      );

    case 'compress-image':
      return (
        <g>
          <rect x="38" y="36" width="106" height="108" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <circle cx="66" cy="64" r="10" fill={MAIZE} />
          <path d="M46 134 L76 94 L100 114 L118 92 L136 134 Z" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.6" strokeLinejoin="round" />
          {/* Compress arrows */}
          <path d="M154 90 L182 90 M175 83 L182 90 L175 97" stroke={TEAL} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {/* Lighter output card */}
          <rect x="196" y="54" width="84" height="72" rx="6" fill={PAPER} stroke={TEAL} strokeWidth="2.2" />
          <circle cx="218" cy="74" r="7" fill={MAIZE} />
          <path d="M204 118 L224 94 L242 108 L256 92 L272 118 Z" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.6" strokeLinejoin="round" />
          {/* Weight reduction bar */}
          <rect x="196" y="136" width="84" height="8" rx="4" fill={SOFT} />
          <rect x="196" y="136" width="38" height="8" rx="4" fill={TEAL} />
        </g>
      );

    case 'convert-image':
      return (
        <g>
          <rect x="44" y="38" width="96" height="96" rx="6" fill={PAPER} stroke={BLUE} strokeWidth="2" />
          <circle cx="72" cy="64" r="9" fill={BLUE} />
          <path d="M52 124 L80 90 L102 108 L116 92 L132 124 Z" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.5" strokeLinejoin="round" />
          {/* Bidirectional swap arcs */}
          <path d="M148 70 Q162 56 176 70" stroke={TEAL} strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M171 65 L176 70 L170 74" stroke={TEAL} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M176 112 Q162 126 148 112" stroke={TERRA} strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M153 117 L148 112 L154 108" stroke={TERRA} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="182" y="46" width="96" height="96" rx="6" fill={PAPER} stroke={TEAL} strokeWidth="2.2" />
          <rect x="196" y="60" width="68" height="44" rx="4" fill={TEAL_SOFT} />
          <circle cx="218" cy="78" r="8" fill={MAIZE} />
          <line x1="196" y1="118" x2="244" y2="118" stroke={TEAL} strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'crop-rotate-image':
      return (
        <g>
          {/* Tilted photo frame */}
          <g transform="translate(154 94) rotate(-10)">
            <rect x="-56" y="-42" width="112" height="84" rx="4" fill={PAPER} stroke={LINE} strokeWidth="1.8" />
            <circle cx="-26" cy="-16" r="8" fill={MAIZE} />
            <path d="M-48 34 L-16 2 L10 20 L30 -4 L48 34 Z" fill={TERRA_SOFT} stroke={TERRA} strokeWidth="1.5" strokeLinejoin="round" />
          </g>
          {/* Crisp orthogonal L crop brackets */}
          <path d="M98 62 V46 H114 M210 46 H226 V62 M98 118 V134 H114 M210 134 H226 V118" stroke={TEAL} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {/* 90 deg rotation arc */}
          <path d="M236 52 A32 32 0 0 1 258 84" stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M252 80 L258 86 L262 78" stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'image-inspector-color-picker':
      return (
        <g>
          <rect x="46" y="34" width="144" height="112" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <rect x="56" y="44" width="60" height="44" rx="3" fill={TEAL_SOFT} />
          <rect x="120" y="44" width="60" height="44" rx="3" fill={MAIZE_SOFT} />
          <rect x="56" y="92" width="124" height="44" rx="3" fill={BLUE_SOFT} />
          {/* Reticle loupe */}
          <circle cx="122" cy="88" r="22" fill={PAPER} fillOpacity="0.88" stroke={TEAL} strokeWidth="2.4" />
          <line x1="122" y1="74" x2="122" y2="102" stroke={TEAL} strokeWidth="1.5" />
          <line x1="108" y1="88" x2="136" y2="88" stroke={TEAL} strokeWidth="1.5" />
          <circle cx="122" cy="88" r="4" fill={TERRA} />
          {/* Color swatches panel */}
          <rect x="210" y="38" width="64" height="28" rx="4" fill={TEAL} />
          <rect x="210" y="76" width="64" height="28" rx="4" fill={TERRA} />
          <rect x="210" y="114" width="64" height="28" rx="4" fill={MAIZE} />
        </g>
      );

    /* ============================
       CORE CALCULATORS
       ============================ */
    case 'age-calculator':
      // Two calendar dates connected with a measured span
      return (
        <g>
          {/* Left calendar leaf */}
          <rect x="40" y="44" width="76" height="88" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <rect x="40" y="44" width="76" height="22" rx="5" fill={TEAL} />
          <circle cx="58" cy="40" r="3" fill={INK} />
          <circle cx="98" cy="40" r="3" fill={INK} />
          <rect x="52" y="78" width="14" height="12" rx="2" fill={SOFT} />
          <rect x="71" y="78" width="14" height="12" rx="2" fill={TERRA} />
          <rect x="90" y="78" width="14" height="12" rx="2" fill={SOFT} />
          <rect x="52" y="98" width="14" height="12" rx="2" fill={SOFT} />
          <rect x="71" y="98" width="14" height="12" rx="2" fill={SOFT} />
          <rect x="90" y="98" width="14" height="12" rx="2" fill={SOFT} />

          {/* Measured span connecting both dates */}
          <line x1="124" y1="90" x2="196" y2="90" stroke={TEAL} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="124" y1="81" x2="124" y2="99" stroke={TEAL} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="148" y1="84" x2="148" y2="96" stroke={MUTED} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="172" y1="84" x2="172" y2="96" stroke={MUTED} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="196" y1="81" x2="196" y2="99" stroke={TEAL} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="160" cy="68" r="10" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="2" />
          <path d="M160 63 V68 L164 71" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round" />

          {/* Right calendar leaf */}
          <rect x="204" y="44" width="76" height="88" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <rect x="204" y="44" width="76" height="22" rx="5" fill={BLUE} />
          <circle cx="222" cy="40" r="3" fill={INK} />
          <circle cx="262" cy="40" r="3" fill={INK} />
          <rect x="216" y="78" width="14" height="12" rx="2" fill={SOFT} />
          <rect x="235" y="78" width="14" height="12" rx="2" fill={SOFT} />
          <rect x="254" y="78" width="14" height="12" rx="2" fill={SOFT} />
          <rect x="216" y="98" width="14" height="12" rx="2" fill={SOFT} />
          <rect x="235" y="98" width="14" height="12" rx="2" fill={TEAL} />
          <rect x="254" y="98" width="14" height="12" rx="2" fill={SOFT} />
        </g>
      );

    case 'date-difference-calculator':
      return (
        <g>
          <rect x="42" y="38" width="146" height="104" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <rect x="42" y="38" width="146" height="22" rx="5" fill={SURFACE} stroke={INK} strokeWidth="2" />
          {/* Highlighted span bar across calendar days */}
          <rect x="56" y="74" width="118" height="16" rx="4" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.6" />
          <circle cx="64" cy="82" r="4" fill={TEAL} />
          <circle cx="166" cy="82" r="4" fill={TERRA} />
          <rect x="56" y="102" width="22" height="16" rx="3" fill={SOFT} />
          <rect x="86" y="102" width="22" height="16" rx="3" fill={SOFT} />
          <rect x="116" y="102" width="22" height="16" rx="3" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.4" />
          <rect x="146" y="102" width="22" height="16" rx="3" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.4" />
          {/* Clock dial */}
          <circle cx="240" cy="92" r="38" fill={PAPER} stroke={TEAL} strokeWidth="2.2" />
          <circle cx="240" cy="92" r="3" fill={INK} />
          <line x1="240" y1="92" x2="240" y2="68" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="240" y1="92" x2="258" y2="100" stroke={TERRA} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    case 'basic-calculator':
      return (
        <g>
          <rect x="78" y="22" width="164" height="136" rx="8" fill={PAPER} stroke={INK} strokeWidth="2" />
          {/* Display screen with sine curve */}
          <rect x="92" y="34" width="136" height="34" rx="4" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.5" />
          <path d="M104 54 Q118 38 132 52 T160 50" stroke={TEAL} strokeWidth="2" fill="none" strokeLinecap="round" />
          <line x1="176" y1="52" x2="216" y2="52" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          {/* Keypad */}
          {[0, 1, 2, 3].map((col) =>
            [0, 1, 2].map((row) => (
              <rect
                key={`${col}-${row}`}
                x={92 + col * 35}
                y={78 + row * 24}
                width="28"
                height="18"
                rx="3"
                fill={col === 3 && row === 2 ? TEAL : col === 3 ? MAIZE_SOFT : SURFACE}
                stroke={col === 3 && row === 2 ? TEAL : LINE}
                strokeWidth="1.4"
              />
            ))
          )}
        </g>
      );

    case 'percentage-calculator':
      return (
        <g>
          {/* Ring chart */}
          <circle cx="110" cy="90" r="46" fill={PAPER} stroke={SOFT} strokeWidth="14" />
          <circle
            cx="110"
            cy="90"
            r="46"
            fill="none"
            stroke={TEAL}
            strokeWidth="14"
            strokeDasharray="190 100"
            strokeLinecap="round"
            transform="rotate(-90 110 90)"
          />
          <circle cx="110" cy="90" r="18" fill={PAPER} stroke={LINE} strokeWidth="1.5" />
          {/* Ratio bars on right */}
          <rect x="184" y="54" width="96" height="16" rx="4" fill={SOFT} />
          <rect x="184" y="54" width="66" height="16" rx="4" fill={TEAL} />
          <rect x="184" y="82" width="96" height="16" rx="4" fill={SOFT} />
          <rect x="184" y="82" width="42" height="16" rx="4" fill={TERRA} />
          <rect x="184" y="110" width="96" height="16" rx="4" fill={SOFT} />
          <rect x="184" y="110" width="80" height="16" rx="4" fill={MAIZE} />
        </g>
      );

    case 'discount-vat-calculator':
      return (
        <g>
          {/* Price tag */}
          <path d="M52 54 H134 L168 90 L134 126 H52 Z" fill={PAPER} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="72" cy="90" r="7" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2" />
          <line x1="92" y1="80" x2="132" y2="80" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
          <line x1="90" y1="85" x2="134" y2="75" stroke={TERRA} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="92" y1="102" x2="140" y2="102" stroke={TEAL} strokeWidth="3.5" strokeLinecap="round" />
          {/* Receipt card */}
          <rect x="192" y="40" width="84" height="100" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="206" y1="62" x2="262" y2="62" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="206" y1="78" x2="252" y2="78" stroke={MAIZE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="206" y1="98" x2="262" y2="98" stroke={INK} strokeWidth="1.5" />
          <line x1="206" y1="116" x2="262" y2="116" stroke={TEAL} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );

    case 'average-statistics-calculator':
      return (
        <g>
          <rect x="48" y="30" width="224" height="120" rx="6" fill={PAPER} stroke={LINE} strokeWidth="1.8" />
          <rect x="74" y="102" width="24" height="32" rx="3" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.5" />
          <rect x="110" y="76" width="24" height="58" rx="3" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.5" />
          <rect x="146" y="54" width="24" height="80" rx="3" fill={TEAL} />
          <rect x="182" y="68" width="24" height="66" rx="3" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.5" />
          <rect x="218" y="92" width="24" height="42" rx="3" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.5" />
          {/* Mean reference line */}
          <line x1="60" y1="78" x2="260" y2="78" stroke={TERRA} strokeWidth="2.2" strokeDasharray="6 4" strokeLinecap="round" />
          <circle cx="256" cy="78" r="4" fill={TERRA} />
        </g>
      );

    case 'bd-land-calculator':
      // Measured land parcel with survey ticks & subdivided plots
      return (
        <g>
          {/* Outer measurement guides */}
          <line x1="64" y1="30" x2="242" y2="30" stroke={MUTED} strokeWidth="1.6" />
          <line x1="64" y1="25" x2="64" y2="35" stroke={MUTED} strokeWidth="1.6" />
          <line x1="242" y1="25" x2="242" y2="35" stroke={MUTED} strokeWidth="1.6" />
          <line x1="44" y1="46" x2="44" y2="144" stroke={MUTED} strokeWidth="1.6" />
          <line x1="39" y1="46" x2="49" y2="46" stroke={MUTED} strokeWidth="1.6" />
          <line x1="39" y1="144" x2="49" y2="144" stroke={MUTED} strokeWidth="1.6" />

          {/* Irregular measured parcel */}
          <polygon
            points="66,46 242,42 268,136 62,144"
            fill={TEAL_SOFT}
            stroke={TEAL}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Internal khatian subdivisions */}
          <line x1="158" y1="44" x2="152" y2="141" stroke={TEAL} strokeWidth="1.6" strokeDasharray="5 4" />
          <line x1="64" y1="96" x2="256" y2="92" stroke={TERRA} strokeWidth="1.6" strokeDasharray="5 4" />
          {/* Highlighted sub-plot */}
          <polygon points="158,44 242,42 256,92 155,94" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.6" />
          {/* Corner survey stakes */}
          <circle cx="66" cy="46" r="4.5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <circle cx="242" cy="42" r="4.5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <circle cx="268" cy="136" r="4.5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <circle cx="62" cy="144" r="4.5" fill={PAPER} stroke={INK} strokeWidth="2" />
        </g>
      );

    case 'bd-salary-calculator':
    case 'mpo-salary-calculator':
      // Aligned amounts on a payslip with underlined total
      return (
        <g>
          <rect x="64" y="22" width="192" height="136" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          {/* Top header bar */}
          <rect x="64" y="22" width="192" height="24" rx="5" fill={toolId === 'mpo-salary-calculator' ? BLUE : TEAL} />
          <circle cx="82" cy="34" r="4" fill={PAPER} />
          <line x1="94" y1="34" x2="162" y2="34" stroke={PAPER} strokeWidth="2.5" strokeLinecap="round" />
          {toolId === 'mpo-salary-calculator' && (
            <rect x="218" y="29" width="26" height="10" rx="2" fill={MAIZE} />
          )}
          {/* Aligned payslip rows */}
          <line x1="80" y1="64" x2="156" y2="64" stroke={MUTED} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="196" y1="64" x2="238" y2="64" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />

          <line x1="80" y1="82" x2="146" y2="82" stroke={LINE} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="204" y1="82" x2="238" y2="82" stroke={MUTED} strokeWidth="2.8" strokeLinecap="round" />

          <line x1="80" y1="100" x2="150" y2="100" stroke={LINE} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="208" y1="100" x2="238" y2="100" stroke={TERRA} strokeWidth="2.8" strokeLinecap="round" />

          {/* Underlined net total */}
          <line x1="78" y1="116" x2="242" y2="116" stroke={LINE} strokeWidth="1.5" />
          <rect x="78" y="123" width="66" height="12" rx="3" fill={TEAL_SOFT} />
          <line x1="186" y1="129" x2="240" y2="129" stroke={TEAL} strokeWidth="3.8" strokeLinecap="round" />
          <line x1="186" y1="138" x2="240" y2="138" stroke={TEAL} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="186" y1="142" x2="240" y2="142" stroke={TEAL} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );

    case 'deed-registration-fee-calculator':
      return (
        <g>
          <rect x="52" y="24" width="136" height="132" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          {/* Stamp header band */}
          <rect x="64" y="34" width="112" height="22" rx="3" fill={TERRA_SOFT} stroke={TERRA} strokeWidth="1.5" />
          <line x1="76" y1="45" x2="144" y2="45" stroke={TERRA} strokeWidth="2.5" strokeLinecap="round" />
          {/* Fee ledger rows */}
          <line x1="66" y1="74" x2="124" y2="74" stroke={MUTED} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="146" y1="74" x2="174" y2="74" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="66" y1="92" x2="118" y2="92" stroke={LINE} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="150" y1="92" x2="174" y2="92" stroke={MUTED} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="66" y1="110" x2="122" y2="110" stroke={LINE} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="148" y1="110" x2="174" y2="110" stroke={MUTED} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="66" y1="126" x2="174" y2="126" stroke={LINE} strokeWidth="1.4" />
          <line x1="138" y1="138" x2="174" y2="138" stroke={TEAL} strokeWidth="3.5" strokeLinecap="round" />
          {/* Registry stamp medallion */}
          <circle cx="236" cy="94" r="32" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2.2" />
          <circle cx="236" cy="94" r="22" fill="none" stroke={TEAL} strokeWidth="1.5" strokeDasharray="4 3" />
          <path d="M225 94 L233 102 L248 86" stroke={TEAL} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'land-tax-calculator':
    case 'mutation-khatian-fee-calculator':
      return (
        <g>
          {/* Plot grid */}
          <rect x="44" y="42" width="106" height="96" rx="5" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2" />
          <line x1="97" y1="42" x2="97" y2="138" stroke={TEAL} strokeWidth="1.5" />
          <line x1="44" y1="90" x2="150" y2="90" stroke={TEAL} strokeWidth="1.5" />
          <rect x="97" y="42" width="53" height="48" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.5" />
          {/* Transfer arrow */}
          <path d="M162 90 L188 90 M182 84 L188 90 L182 96" stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {/* Official receipt */}
          <rect x="198" y="34" width="78" height="112" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <rect x="210" y="48" width="54" height="14" rx="2.5" fill={toolId === 'land-tax-calculator' ? TEAL_SOFT : BLUE_SOFT} />
          <line x1="210" y1="78" x2="262" y2="78" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="210" y1="94" x2="254" y2="94" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="210" y1="116" x2="262" y2="116" stroke={TEAL} strokeWidth="3.2" strokeLinecap="round" />
        </g>
      );

    case 'inheritance-calculator':
      // Family rule tree branching into proportional shares
      return (
        <g>
          {/* Root estate node */}
          <rect x="116" y="24" width="88" height="28" rx="5" fill={TEAL} />
          <line x1="134" y1="38" x2="186" y2="38" stroke={PAPER} strokeWidth="2.8" strokeLinecap="round" />
          {/* Tree branches */}
          <path d="M160 52 V74 M78 74 H242 M78 74 V92 M160 74 V92 M242 74 V92" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* Heir share cards with proportional fill */}
          <rect x="44" y="92" width="68" height="58" rx="5" fill={PAPER} stroke={INK} strokeWidth="1.8" />
          <rect x="52" y="128" width="52" height="10" rx="2" fill={SOFT} />
          <rect x="52" y="128" width="38" height="10" rx="2" fill={TEAL} />
          <circle cx="78" cy="110" r="7" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.6" />

          <rect x="126" y="92" width="68" height="58" rx="5" fill={PAPER} stroke={INK} strokeWidth="1.8" />
          <rect x="134" y="128" width="52" height="10" rx="2" fill={SOFT} />
          <rect x="134" y="128" width="24" height="10" rx="2" fill={MAIZE} />
          <circle cx="160" cy="110" r="7" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.6" />

          <rect x="208" y="92" width="68" height="58" rx="5" fill={PAPER} stroke={INK} strokeWidth="1.8" />
          <rect x="216" y="128" width="52" height="10" rx="2" fill={SOFT} />
          <rect x="216" y="128" width="16" height="10" rx="2" fill={TERRA} />
          <circle cx="242" cy="110" r="7" fill={TERRA_SOFT} stroke={TERRA} strokeWidth="1.6" />
        </g>
      );

    case 'zakat-calculator':
      return (
        <g>
          {/* Balanced nisab scale */}
          <line x1="160" y1="36" x2="160" y2="140" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="126" y1="140" x2="194" y2="140" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <line x1="88" y1="62" x2="232" y2="62" stroke={TEAL} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="160" cy="62" r="5" fill={TEAL} />
          {/* Left pan */}
          <path d="M88 62 L72 100 H104 Z" fill="none" stroke={MUTED} strokeWidth="1.6" />
          <path d="M68 100 Q88 118 108 100 Z" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="2" />
          {/* Right pan */}
          <path d="M232 62 L216 100 H248 Z" fill="none" stroke={MUTED} strokeWidth="1.6" />
          <path d="M212 100 Q232 118 252 100 Z" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2" />
          {/* 2.5% bar indicator */}
          <rect x="208" y="34" width="54" height="14" rx="3" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.5" />
          <rect x="212" y="38" width="14" height="6" rx="1.5" fill={TEAL} />
        </g>
      );

    case 'pension-gratuity-calculator':
    case 'prl-retirement-calculator':
      return (
        <g>
          {/* Service timeline */}
          <line x1="42" y1="64" x2="278" y2="64" stroke={LINE} strokeWidth="6" strokeLinecap="round" />
          <line x1="42" y1="64" x2="188" y2="64" stroke={TEAL} strokeWidth="6" strokeLinecap="round" />
          <line x1="188" y1="64" x2="246" y2="64" stroke={MAIZE} strokeWidth="6" strokeLinecap="round" />
          <circle cx="188" cy="64" r="7" fill={PAPER} stroke={TEAL} strokeWidth="2.4" />
          <circle cx="246" cy="64" r="7" fill={PAPER} stroke={TERRA} strokeWidth="2.4" />
          {/* Lump sum + monthly annuity bars below */}
          <rect x="52" y="96" width="84" height="44" rx="5" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2" />
          <line x1="66" y1="112" x2="122" y2="112" stroke={TEAL} strokeWidth="3" strokeLinecap="round" />
          <line x1="66" y1="126" x2="108" y2="126" stroke={MUTED} strokeWidth="2.2" strokeLinecap="round" />

          <rect x="158" y="106" width="22" height="34" rx="3" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.6" />
          <rect x="188" y="106" width="22" height="34" rx="3" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.6" />
          <rect x="218" y="106" width="22" height="34" rx="3" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.6" />
          <rect x="248" y="106" width="22" height="34" rx="3" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.6" />
        </g>
      );

    case 'gpf-calculator':
    case 'dps-calculator':
    case 'compound-interest-calculator':
      return (
        <g>
          <rect x="44" y="28" width="232" height="124" rx="6" fill={PAPER} stroke={LINE} strokeWidth="1.8" />
          {/* Rising deposit bars */}
          <rect x="68" y="114" width="24" height="24" rx="2.5" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.4" />
          <rect x="104" y="102" width="24" height="36" rx="2.5" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.4" />
          <rect x="140" y="88" width="24" height="50" rx="2.5" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.4" />
          <rect x="176" y="72" width="24" height="66" rx="2.5" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.5" />
          <rect x="212" y="50" width="24" height="88" rx="2.5" fill={TEAL} />
          {/* Compounding curve */}
          <path d="M68 110 Q148 92 224 44" stroke={TERRA} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <circle cx="224" cy="44" r="4.5" fill={TERRA} />
        </g>
      );

    case 'sanchaypatra-calculator':
      return (
        <g>
          {/* Bond certificate with tear-off profit coupons */}
          <rect x="48" y="34" width="164" height="112" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <rect x="62" y="48" width="136" height="16" rx="3" fill={TEAL_SOFT} />
          <line x1="62" y1="80" x2="178" y2="80" stroke={MUTED} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="62" y1="96" x2="156" y2="96" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="62" y1="120" x2="140" y2="120" stroke={TEAL} strokeWidth="3.2" strokeLinecap="round" />
          {/* Perforated coupons */}
          <line x1="212" y1="38" x2="212" y2="142" stroke={LINE} strokeWidth="1.8" strokeDasharray="4 4" />
          <rect x="220" y="38" width="52" height="22" rx="4" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.6" />
          <rect x="220" y="68" width="52" height="22" rx="4" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.6" />
          <rect x="220" y="98" width="52" height="22" rx="4" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.6" />
          <rect x="220" y="126" width="52" height="18" rx="4" fill={TERRA_SOFT} stroke={TERRA} strokeWidth="1.6" />
        </g>
      );

    case 'income-tax-calculator':
      return (
        <g>
          {/* Progressive stepped tax slab bars */}
          <rect x="48" y="30" width="224" height="120" rx="6" fill={PAPER} stroke={LINE} strokeWidth="1.8" />
          <rect x="68" y="116" width="32" height="20" rx="3" fill={SOFT} stroke={LINE} strokeWidth="1.4" />
          <rect x="110" y="98" width="32" height="38" rx="3" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.6" />
          <rect x="152" y="78" width="32" height="58" rx="3" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.6" />
          <rect x="194" y="54" width="32" height="82" rx="3" fill={TERRA_SOFT} stroke={TERRA} strokeWidth="1.8" />
          {/* Threshold dashed line */}
          <line x1="60" y1="116" x2="254" y2="116" stroke={TEAL} strokeWidth="1.8" strokeDasharray="5 4" />
        </g>
      );

    case 'loan-emi-calculator':
      return (
        <g>
          <rect x="44" y="28" width="232" height="124" rx="6" fill={PAPER} stroke={LINE} strokeWidth="1.8" />
          {/* Stacked amortization bars (principal teal + interest terracotta) */}
          {[
            { x: 68, p: 24, i: 56 },
            { x: 108, p: 36, i: 44 },
            { x: 148, p: 48, i: 32 },
            { x: 188, p: 60, i: 20 },
            { x: 228, p: 72, i: 8 },
          ].map((b) => (
            <g key={b.x}>
              <rect x={b.x} y={136 - b.p} width="26" height={b.p} rx="2" fill={TEAL} />
              <rect x={b.x} y={136 - b.p - b.i - 2} width="26" height={b.i} rx="2" fill={TERRA_SOFT} stroke={TERRA} strokeWidth="1.4" />
            </g>
          ))}
        </g>
      );

    case 'gold-calculator':
      return (
        <g>
          {/* Gold bullion trapezoid */}
          <polygon points="58,128 84,84 164,84 186,128" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="84,84 100,66 148,66 164,84" fill={MAIZE} stroke={MAIZE} strokeWidth="1.8" strokeLinejoin="round" />
          {/* Faceted ring & weight scale */}
          <circle cx="232" cy="100" r="26" fill="none" stroke={MAIZE} strokeWidth="5" />
          <polygon points="232,58 244,70 232,78 220,70" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2" strokeLinejoin="round" />
        </g>
      );

    case 'cash-out-charge-calculator':
      return (
        <g>
          {/* Phone wallet */}
          <rect x="50" y="30" width="76" height="120" rx="10" fill={PAPER} stroke={INK} strokeWidth="2" />
          <rect x="60" y="46" width="56" height="72" rx="4" fill={TEAL_SOFT} />
          <line x1="72" y1="74" x2="104" y2="74" stroke={TEAL} strokeWidth="3.2" strokeLinecap="round" />
          <line x1="72" y1="88" x2="96" y2="88" stroke={MUTED} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="88" cy="134" r="4" fill={LINE} />
          {/* Transfer arrow */}
          <path d="M138 90 L176 90 M169 83 L176 90 L169 97" stroke={TERRA} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {/* Banknotes + fee wedge */}
          <rect x="190" y="54" width="84" height="48" rx="5" fill={PAPER} stroke={TEAL} strokeWidth="2" />
          <circle cx="232" cy="78" r="11" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.8" />
          <rect x="190" y="112" width="54" height="20" rx="4" fill={TERRA_SOFT} stroke={TERRA} strokeWidth="1.6" />
        </g>
      );

    case 'budget-calculator':
    case 'daily-profit-calculator':
    case 'insurance-premium-calculator':
      return (
        <g>
          <rect x="46" y="34" width="228" height="112" rx="6" fill={PAPER} stroke={INK} strokeWidth="1.8" />
          {/* Segmented horizontal allocation bar */}
          <rect x="64" y="54" width="110" height="22" rx="3" fill={TEAL} />
          <rect x="178" y="54" width="46" height="22" rx="3" fill={MAIZE} />
          <rect x="228" y="54" width="28" height="22" rx="3" fill={TERRA} />
          {/* Ledger summary rows */}
          <line x1="64" y1="98" x2="160" y2="98" stroke={MUTED} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="208" y1="98" x2="254" y2="98" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="64" y1="120" x2="148" y2="120" stroke={LINE} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="214" y1="120" x2="254" y2="120" stroke={TEAL} strokeWidth="3.2" strokeLinecap="round" />
        </g>
      );

    case 'ibas-tada-calculator':
      return (
        <g>
          {/* Route polyline between two station pins */}
          <path d="M64 118 Q128 42 192 94 T260 60" stroke={BLUE} strokeWidth="2.5" strokeDasharray="6 4" fill="none" strokeLinecap="round" />
          <circle cx="64" cy="118" r="10" fill={TEAL} />
          <circle cx="64" cy="118" r="4" fill={PAPER} />
          <circle cx="260" cy="60" r="10" fill={TERRA} />
          <circle cx="260" cy="60" r="4" fill={PAPER} />
          {/* Distance voucher card */}
          <rect x="116" y="108" width="106" height="44" rx="5" fill={PAPER} stroke={INK} strokeWidth="1.8" />
          <line x1="130" y1="124" x2="176" y2="124" stroke={MUTED} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="130" y1="138" x2="206" y2="138" stroke={TEAL} strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    /* ============================
       CONSTRUCTION & TIMBER
       ============================ */
    case 'timber-calculator':
      return (
        <g>
          {/* Round log with Hoppus girth tape */}
          <ellipse cx="78" cy="92" rx="18" ry="34" fill={MAIZE_SOFT} stroke={INK} strokeWidth="2" />
          <ellipse cx="78" cy="92" rx="9" ry="18" fill="none" stroke={MAIZE} strokeWidth="1.5" />
          <path d="M78 58 H172 A18 34 0 0 1 172 126 H78" fill={PAPER} stroke={INK} strokeWidth="2" />
          {/* Girth measuring band */}
          <path d="M126 58 A16 34 0 0 1 126 126" fill="none" stroke={TEAL} strokeWidth="3.5" />
          {/* Sawn timber stack on right */}
          <rect x="204" y="64" width="74" height="24" rx="3" fill={TERRA_SOFT} stroke={TERRA} strokeWidth="2" />
          <rect x="204" y="96" width="74" height="24" rx="3" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2" />
        </g>
      );

    case 'brick-calculator':
      return (
        <g>
          {/* Running-bond brick wall */}
          {[0, 1, 2].map((col) => (
            <rect key={`r1-${col}`} x={54 + col * 72} y="42" width="64" height="28" rx="3" fill={TERRA_SOFT} stroke={TERRA} strokeWidth="2" />
          ))}
          <rect x="54" y="76" width="30" height="28" rx="3" fill={PAPER} stroke={INK} strokeWidth="1.8" />
          <rect x="90" y="76" width="64" height="28" rx="3" fill={TERRA_SOFT} stroke={TERRA} strokeWidth="2" />
          <rect x="160" y="76" width="64" height="28" rx="3" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2" />
          <rect x="230" y="76" width="32" height="28" rx="3" fill={PAPER} stroke={INK} strokeWidth="1.8" />
          {[0, 1, 2].map((col) => (
            <rect key={`r3-${col}`} x={54 + col * 72} y="110" width="64" height="28" rx="3" fill={PAPER} stroke={INK} strokeWidth="1.8" />
          ))}
        </g>
      );

    case 'tiles-calculator':
      return (
        <g>
          {/* Floor tile grid with highlighted tile */}
          {[0, 1, 2, 3].map((c) =>
            [0, 1, 2].map((r) => (
              <rect
                key={`${c}-${r}`}
                x={62 + c * 50}
                y={30 + r * 42}
                width="44"
                height="36"
                rx="3"
                fill={c === 2 && r === 1 ? TEAL_SOFT : c === 1 && r === 0 ? MAIZE_SOFT : PAPER}
                stroke={c === 2 && r === 1 ? TEAL : INK}
                strokeWidth={c === 2 && r === 1 ? '2.2' : '1.6'}
              />
            ))
          )}
        </g>
      );

    case 'rod-weight-calculator':
      return (
        <g>
          {/* Ribbed rebar cylinders */}
          <rect x="46" y="50" width="150" height="18" rx="9" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="2" />
          <rect x="46" y="82" width="150" height="18" rx="9" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2" />
          <rect x="46" y="114" width="150" height="18" rx="9" fill={SURFACE} stroke={INK} strokeWidth="2" />
          {/* Cross section bundle */}
          <circle cx="244" cy="74" r="14" fill={PAPER} stroke={TEAL} strokeWidth="2.2" />
          <circle cx="230" cy="104" r="14" fill={PAPER} stroke={BLUE} strokeWidth="2.2" />
          <circle cx="258" cy="104" r="14" fill={PAPER} stroke={INK} strokeWidth="2.2" />
        </g>
      );

    case 'soil-sand-calculator':
      return (
        <g>
          {/* Trapezoid earthfill mound + dimension ticks */}
          <polygon points="54,132 106,56 214,56 266,132" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="2.4" strokeLinejoin="round" />
          <line x1="106" y1="42" x2="214" y2="42" stroke={INK} strokeWidth="1.8" />
          <line x1="54" y1="146" x2="266" y2="146" stroke={TEAL} strokeWidth="2" />
          <line x1="54" y1="140" x2="54" y2="152" stroke={TEAL} strokeWidth="2" />
          <line x1="266" y1="140" x2="266" y2="152" stroke={TEAL} strokeWidth="2" />
          <line x1="160" y1="56" x2="160" y2="132" stroke={TERRA} strokeWidth="1.8" strokeDasharray="4 4" />
        </g>
      );

    case 'house-cost-calculator':
      return (
        <g>
          {/* Architectural elevation blueprint */}
          <polygon points="56,78 134,34 212,78" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="72" y="78" width="124" height="68" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="72" y1="112" x2="196" y2="112" stroke={LINE} strokeWidth="1.6" />
          <rect x="92" y="88" width="22" height="16" rx="2" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.4" />
          <rect x="154" y="88" width="22" height="16" rx="2" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.4" />
          <rect x="122" y="118" width="24" height="28" rx="2" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.6" />
          {/* Budget bar */}
          <rect x="228" y="48" width="34" height="98" rx="4" fill={SOFT} />
          <rect x="228" y="78" width="34" height="68" rx="4" fill={TEAL} />
        </g>
      );

    /* ============================
       HEALTH & MEDICAL
       ============================ */
    case 'pregnancy-calculator':
    case 'period-ovulation-calculator':
      return (
        <g>
          {/* 3-trimester / 28-day gestational cycle ring */}
          <circle cx="124" cy="90" r="50" fill={PAPER} stroke={SOFT} strokeWidth="12" />
          <circle
            cx="124"
            cy="90"
            r="50"
            fill="none"
            stroke={toolId === 'pregnancy-calculator' ? TEAL : TERRA}
            strokeWidth="12"
            strokeDasharray="110 220"
            strokeLinecap="round"
            transform="rotate(-90 124 90)"
          />
          <circle
            cx="124"
            cy="90"
            r="50"
            fill="none"
            stroke={toolId === 'pregnancy-calculator' ? MAIZE : TEAL}
            strokeWidth="12"
            strokeDasharray="65 260"
            strokeLinecap="round"
            transform="rotate(42 124 90)"
          />
          <circle cx="124" cy="90" r="8" fill={TEAL} />
          {/* Milestone calendar cards */}
          <rect x="200" y="44" width="76" height="38" rx="5" fill={PAPER} stroke={INK} strokeWidth="1.8" />
          <line x1="214" y1="60" x2="262" y2="60" stroke={TEAL} strokeWidth="3" strokeLinecap="round" />
          <line x1="214" y1="72" x2="248" y2="72" stroke={LINE} strokeWidth="2.2" strokeLinecap="round" />
          <rect x="200" y="96" width="76" height="38" rx="5" fill={PAPER} stroke={INK} strokeWidth="1.8" />
          <line x1="214" y1="112" x2="262" y2="112" stroke={TERRA} strokeWidth="3" strokeLinecap="round" />
          <line x1="214" y1="124" x2="244" y2="124" stroke={LINE} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    case 'bmi-calculator':
    case 'calorie-calculator':
    case 'egfr-calculator':
      return (
        <g>
          {/* Clinical gauge arc */}
          <path d="M74 122 A86 86 0 0 1 246 122" fill="none" stroke={SOFT} strokeWidth="16" strokeLinecap="round" />
          <path d="M74 122 A86 86 0 0 1 134 40" fill="none" stroke={BLUE} strokeWidth="16" strokeLinecap="round" />
          <path d="M138 39 A86 86 0 0 1 198 44" fill="none" stroke={TEAL} strokeWidth="16" strokeLinecap="round" />
          <path d="M204 48 A86 86 0 0 1 246 122" fill="none" stroke={TERRA} strokeWidth="16" strokeLinecap="round" />
          {/* Precision needle */}
          <line x1="160" y1="126" x2="174" y2="60" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <circle cx="160" cy="126" r="8" fill={INK} />
          <circle cx="160" cy="126" r="3" fill={PAPER} />
        </g>
      );

    /* ============================
       PUBLIC SERVICES & EDUCATION
       ============================ */
    case 'epassport-fee-calculator':
      return (
        <g>
          <rect x="64" y="28" width="90" height="124" rx="6" fill={TEAL} stroke={INK} strokeWidth="2" />
          <circle cx="109" cy="84" r="22" fill="none" stroke={MAIZE} strokeWidth="1.8" />
          <ellipse cx="109" cy="84" rx="10" ry="22" fill="none" stroke={MAIZE} strokeWidth="1.5" />
          <line x1="87" y1="84" x2="131" y2="84" stroke={MAIZE} strokeWidth="1.5" />
          <line x1="88" y1="124" x2="130" y2="124" stroke={PAPER} strokeWidth="2.4" strokeLinecap="round" />
          {/* Fee checklist */}
          <rect x="176" y="42" width="84" height="96" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="190" y1="64" x2="246" y2="64" stroke={MUTED} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="190" y1="84" x2="238" y2="84" stroke={LINE} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="190" y1="112" x2="246" y2="112" stroke={TEAL} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );

    case 'electricity-bill-calculator':
      return (
        <g>
          <rect x="52" y="34" width="112" height="112" rx="8" fill={PAPER} stroke={INK} strokeWidth="2" />
          <rect x="68" y="50" width="80" height="28" rx="4" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.5" />
          <path d="M108 94 L98 112 H110 L104 130 L122 108 H108 Z" fill={MAIZE} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
          {/* Tariff slab bars */}
          <rect x="188" y="106" width="22" height="36" rx="3" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.5" />
          <rect x="218" y="82" width="22" height="60" rx="3" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.5" />
          <rect x="248" y="54" width="22" height="88" rx="3" fill={TERRA_SOFT} stroke={TERRA} strokeWidth="1.6" />
        </g>
      );

    case 'brta-vehicle-fee-calculator':
    case 'brta-rjsc-fee-calculator':
      return (
        <g>
          {/* Minimal vehicle profile */}
          <path d="M52 114 H174 V92 L152 68 H90 L68 92 H52 Z" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="84" cy="118" r="14" fill={PAPER} stroke={INK} strokeWidth="2.5" />
          <circle cx="148" cy="118" r="14" fill={PAPER} stroke={INK} strokeWidth="2.5" />
          {/* Token / Licence card */}
          <rect x="196" y="46" width="78" height="88" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <rect x="210" y="60" width="50" height="14" rx="2.5" fill={TEAL} />
          <line x1="210" y1="90" x2="260" y2="90" stroke={MUTED} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="210" y1="106" x2="246" y2="106" stroke={LINE} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    case 'postal-rate-calculator':
      return (
        <g>
          {/* Envelope & parcel box */}
          <rect x="48" y="54" width="122" height="82" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <path d="M48 56 L109 100 L170 56" fill="none" stroke={TERRA} strokeWidth="2" strokeLinejoin="round" />
          <rect x="136" y="64" width="22" height="22" rx="2" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.5" />
          {/* Weight scale dial */}
          <circle cx="230" cy="96" r="36" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2.2" />
          <line x1="230" y1="96" x2="248" y2="74" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="230" cy="96" r="4" fill={INK} />
        </g>
      );

    case 'govt-service-readiness-checker':
      return (
        <g>
          <rect x="82" y="26" width="156" height="128" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <rect x="124" y="18" width="72" height="16" rx="4" fill={TEAL} />
          {[56, 86, 116].map((y, idx) => (
            <g key={y}>
              <rect x="100" y={y} width="18" height="18" rx="3" fill={idx < 2 ? TEAL_SOFT : SURFACE} stroke={idx < 2 ? TEAL : LINE} strokeWidth="1.8" />
              {idx < 2 && (
                <path d={`M104 ${y + 9} L108 ${y + 13} L114 ${y + 5}`} stroke={TEAL} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              )}
              <line x1="128" y1={y + 9} x2="214" y2={y + 9} stroke={idx < 2 ? INK : LINE} strokeWidth="2.6" strokeLinecap="round" />
            </g>
          ))}
        </g>
      );

    case 'gpa-cgpa-calculator':
    case 'calculator-buying-exam-guide':
      return (
        <g>
          {/* Academic mortarboard + grade progress bars */}
          <polygon points="48,70 112,44 176,70 112,96" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M74 82 V108 Q112 124 150 108 V82" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="172" y1="72" x2="172" y2="112" stroke={MAIZE} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="172" cy="116" r="4" fill={MAIZE} />
          {/* 5.0 / 4.0 scale bars */}
          <rect x="196" y="48" width="80" height="14" rx="3" fill={SOFT} />
          <rect x="196" y="48" width="72" height="14" rx="3" fill={TEAL} />
          <rect x="196" y="76" width="80" height="14" rx="3" fill={SOFT} />
          <rect x="196" y="76" width="58" height="14" rx="3" fill={BLUE} />
          <rect x="196" y="104" width="80" height="14" rx="3" fill={SOFT} />
          <rect x="196" y="104" width="64" height="14" rx="3" fill={MAIZE} />
        </g>
      );

    /* ============================
       SPECIALIST CALCULATORS
       ============================ */
    case 'solar-calculator':
      return (
        <g>
          {/* Sun & rays */}
          <circle cx="76" cy="52" r="18" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="2.2" />
          <line x1="102" y1="62" x2="132" y2="74" stroke={MAIZE} strokeWidth="2" strokeLinecap="round" />
          <line x1="96" y1="74" x2="122" y2="92" stroke={MAIZE} strokeWidth="2" strokeLinecap="round" />
          {/* Tilted PV grid panel */}
          <polygon points="122,128 156,56 264,56 230,128" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="140" y1="92" x2="246" y2="92" stroke={BLUE} strokeWidth="1.5" />
          <line x1="192" y1="56" x2="158" y2="128" stroke={BLUE} strokeWidth="1.5" />
          <line x1="228" y1="56" x2="194" y2="128" stroke={BLUE} strokeWidth="1.5" />
        </g>
      );

    case 'cattle-weight-calculator':
      return (
        <g>
          {/* Geometric torso silhouette with chest-girth tape & length arrow */}
          <rect x="78" y="54" width="152" height="66" rx="18" fill={PAPER} stroke={INK} strokeWidth="2.2" />
          <circle cx="62" cy="68" r="16" fill={SURFACE} stroke={INK} strokeWidth="2" />
          <line x1="102" y1="120" x2="102" y2="146" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <line x1="206" y1="120" x2="206" y2="146" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          {/* Girth vertical band */}
          <rect x="118" y="52" width="14" height="70" rx="3" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2" />
          {/* Length arrow */}
          <line x1="80" y1="36" x2="230" y2="36" stroke={TERRA} strokeWidth="2.2" />
          <line x1="80" y1="30" x2="80" y2="42" stroke={TERRA} strokeWidth="2.2" />
          <line x1="230" y1="30" x2="230" y2="42" stroke={TERRA} strokeWidth="2.2" />
        </g>
      );

    case 'bearing-size-finder':
      return (
        <g>
          {/* Precision concentric ball bearing */}
          <circle cx="160" cy="90" r="56" fill={PAPER} stroke={INK} strokeWidth="2.4" />
          <circle cx="160" cy="90" r="44" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.6" />
          <circle cx="160" cy="90" r="24" fill={PAPER} stroke={INK} strokeWidth="2.4" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={160 + 34 * Math.cos(rad)}
                cy={90 + 34 * Math.sin(rad)}
                r="6"
                fill={PAPER}
                stroke={TEAL}
                strokeWidth="2"
              />
            );
          })}
          {/* OD caliper ticks */}
          <line x1="84" y1="34" x2="84" y2="146" stroke={TERRA} strokeWidth="1.8" />
          <line x1="78" y1="34" x2="90" y2="34" stroke={TERRA} strokeWidth="1.8" />
          <line x1="78" y1="146" x2="90" y2="146" stroke={TERRA} strokeWidth="1.8" />
        </g>
      );

    case 'cricket-nrr-calculator':
      return (
        <g>
          {/* Three wickets + ball arc + run-rate bars */}
          <line x1="74" y1="48" x2="74" y2="136" stroke={MAIZE} strokeWidth="4" strokeLinecap="round" />
          <line x1="92" y1="48" x2="92" y2="136" stroke={MAIZE} strokeWidth="4" strokeLinecap="round" />
          <line x1="110" y1="48" x2="110" y2="136" stroke={MAIZE} strokeWidth="4" strokeLinecap="round" />
          <line x1="70" y1="46" x2="114" y2="46" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <circle cx="144" cy="70" r="11" fill={TERRA} />
          {/* Dual rate bars */}
          <rect x="176" y="64" width="96" height="18" rx="4" fill={SOFT} />
          <rect x="176" y="64" width="76" height="18" rx="4" fill={TEAL} />
          <rect x="176" y="96" width="96" height="18" rx="4" fill={SOFT} />
          <rect x="176" y="96" width="54" height="18" rx="4" fill={BLUE} />
        </g>
      );

    case 'zodiac-calculator':
      return (
        <g>
          <circle cx="160" cy="90" r="56" fill={PAPER} stroke={INK} strokeWidth="2" />
          <circle cx="160" cy="90" r="36" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.6" />
          {[0, 30, 60, 90, 120, 150].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={160 - 56 * Math.cos(rad)}
                y1={90 - 56 * Math.sin(rad)}
                x2={160 + 56 * Math.cos(rad)}
                y2={90 + 56 * Math.sin(rad)}
                stroke={LINE}
                strokeWidth="1.2"
              />
            );
          })}
          <circle cx="160" cy="90" r="12" fill={TEAL} />
        </g>
      );

    /* ============================
       CONVERTERS (3)
       ============================ */
    case 'measurement-converter':
      return (
        <g>
          {/* Upper ruler */}
          <rect x="44" y="42" width="232" height="34" rx="4" fill={PAPER} stroke={INK} strokeWidth="2" />
          {[62, 86, 110, 134, 158, 182, 206, 230, 254].map((x, idx) => (
            <line key={x} x1={x} y1="76" x2={x} y2={idx % 2 === 0 ? 56 : 64} stroke={INK} strokeWidth="1.8" />
          ))}
          {/* Lower ruler */}
          <rect x="44" y="104" width="232" height="34" rx="4" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2" />
          {[68, 102, 136, 170, 204, 238].map((x) => (
            <line key={x} x1={x} y1="104" x2={x} y2="122" stroke={TEAL} strokeWidth="1.8" />
          ))}
          {/* Alignment cursor */}
          <line x1="158" y1="30" x2="158" y2="150" stroke={TERRA} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="158" cy="90" r="6" fill={TERRA} />
        </g>
      );

    case 'csv-json-converter':
      return (
        <g>
          {/* CSV table grid */}
          <rect x="42" y="42" width="96" height="96" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <rect x="42" y="42" width="96" height="22" rx="4" fill={BLUE_SOFT} stroke={INK} strokeWidth="1.8" />
          <line x1="42" y1="90" x2="138" y2="90" stroke={LINE} strokeWidth="1.5" />
          <line x1="42" y1="114" x2="138" y2="114" stroke={LINE} strokeWidth="1.5" />
          <line x1="74" y1="42" x2="74" y2="138" stroke={LINE} strokeWidth="1.5" />
          <line x1="106" y1="42" x2="106" y2="138" stroke={LINE} strokeWidth="1.5" />
          {/* Arrow */}
          <path d="M148 90 L172 90 M166 84 L172 90 L166 96" stroke={TEAL} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {/* JSON indented tree */}
          <rect x="182" y="42" width="96" height="96" rx="5" fill={PAPER} stroke={TEAL} strokeWidth="2" />
          <line x1="196" y1="62" x2="232" y2="62" stroke={TEAL} strokeWidth="3" strokeLinecap="round" />
          <line x1="208" y1="80" x2="262" y2="80" stroke={TERRA} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="208" y1="98" x2="254" y2="98" stroke={BLUE} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="196" y1="116" x2="226" y2="116" stroke={TEAL} strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'base64-url-converter':
      return (
        <g>
          <rect x="40" y="50" width="92" height="80" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="56" y1="74" x2="116" y2="74" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="56" y1="92" x2="106" y2="92" stroke={LINE} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="56" y1="110" x2="96" y2="110" stroke={LINE} strokeWidth="2.8" strokeLinecap="round" />
          {/* Gate */}
          <path d="M144 90 L176 90 M170 84 L176 90 L170 96" stroke={TEAL} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="188" y="50" width="92" height="80" rx="6" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2" />
          <rect x="202" y="68" width="26" height="10" rx="2" fill={TEAL} />
          <rect x="234" y="68" width="32" height="10" rx="2" fill={BLUE} />
          <rect x="202" y="86" width="44" height="10" rx="2" fill={MAIZE} />
          <rect x="252" y="86" width="14" height="10" rx="2" fill={TERRA} />
          <rect x="202" y="104" width="34" height="10" rx="2" fill={INK} />
        </g>
      );

    /* ============================
       TEXT & DEVELOPER TOOLS (5)
       ============================ */
    case 'text-compare':
      return (
        <g>
          <rect x="42" y="34" width="108" height="112" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="56" y1="56" x2="132" y2="56" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="52" y="70" width="88" height="18" rx="3" fill={TERRA_SOFT} stroke={TERRA} strokeWidth="1.4" />
          <line x1="56" y1="104" x2="124" y2="104" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="56" y1="122" x2="130" y2="122" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />

          <rect x="170" y="34" width="108" height="112" rx="5" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="184" y1="56" x2="260" y2="56" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="180" y="70" width="88" height="18" rx="3" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.5" />
          <line x1="184" y1="104" x2="252" y2="104" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="184" y1="122" x2="258" y2="122" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    case 'json-formatter-validator':
      return (
        <g>
          <rect x="56" y="28" width="208" height="124" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="76" y1="52" x2="118" y2="52" stroke={TEAL} strokeWidth="3.2" strokeLinecap="round" />
          <line x1="94" y1="72" x2="190" y2="72" stroke={BLUE} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="94" y1="92" x2="170" y2="92" stroke={MAIZE} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="112" y1="112" x2="200" y2="112" stroke={TERRA} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="76" y1="132" x2="112" y2="132" stroke={TEAL} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="236" cy="122" r="14" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2" />
          <path d="M230 122 L234 126 L243 117" stroke={TEAL} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'word-character-counter':
      return (
        <g>
          <rect x="46" y="34" width="128" height="112" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="62" y1="56" x2="156" y2="56" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="62" y1="74" x2="148" y2="74" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="62" y1="92" x2="156" y2="92" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="62" y1="110" x2="128" y2="110" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          {/* Live metric cards */}
          <rect x="192" y="40" width="82" height="28" rx="4" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.6" />
          <rect x="192" y="76" width="82" height="28" rx="4" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.6" />
          <rect x="192" y="112" width="82" height="28" rx="4" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.6" />
        </g>
      );

    case 'case-line-utility':
      return (
        <g>
          <rect x="52" y="34" width="216" height="112" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <rect x="70" y="52" width="120" height="14" rx="3" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.5" />
          <rect x="70" y="76" width="160" height="14" rx="3" fill={SURFACE} stroke={LINE} strokeWidth="1.5" />
          <rect x="70" y="100" width="140" height="14" rx="3" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.5" />
          <path d="M242 54 V120 M236 112 L242 120 L248 112" stroke={TEAL} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'bijoy-unicode-converter':
      return (
        <g>
          <rect x="40" y="42" width="98" height="96" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="56" y1="68" x2="122" y2="68" stroke={TERRA} strokeWidth="3" strokeLinecap="round" />
          <line x1="56" y1="88" x2="112" y2="88" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="56" y1="108" x2="118" y2="108" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M148 80 H174 M168 74 L174 80 L168 86" stroke={TEAL} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M174 102 H148 M154 96 L148 102 L154 108" stroke={BLUE} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="182" y="42" width="98" height="96" rx="6" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2" />
          <line x1="198" y1="68" x2="264" y2="68" stroke={TEAL} strokeWidth="3" strokeLinecap="round" />
          <line x1="198" y1="88" x2="254" y2="88" stroke={MUTED} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="198" y1="108" x2="260" y2="108" stroke={MUTED} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    /* ============================
       FILE UTILITIES (2)
       ============================ */
    case 'zip-archive-creator':
      return (
        <g>
          {/* Loose files converging into stitched archive */}
          <rect x="44" y="40" width="50" height="62" rx="4" fill={PAPER} stroke={LINE} strokeWidth="1.8" />
          <rect x="64" y="54" width="50" height="62" rx="4" fill={PAPER} stroke={INK} strokeWidth="2" />
          <path d="M126 90 L158 90 M152 84 L158 90 L152 96" stroke={TEAL} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="174" y="34" width="100" height="112" rx="6" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="2.2" />
          {/* Zipper teeth down center */}
          <line x1="224" y1="36" x2="224" y2="144" stroke={INK} strokeWidth="2.2" strokeDasharray="5 5" />
          <rect x="216" y="76" width="16" height="24" rx="3" fill={TEAL} />
        </g>
      );

    case 'file-hash-checksum':
      return (
        <g>
          <rect x="48" y="38" width="84" height="104" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="64" y1="64" x2="116" y2="64" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="64" y1="82" x2="110" y2="82" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="64" y1="100" x2="116" y2="100" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          {/* Hash bridge */}
          <path d="M142 90 L172 90 M166 84 L172 90 L166 96" stroke={TEAL} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {/* Verified hex digest shield */}
          <polygon points="224,38 266,62 266,118 224,142 182,118 182,62" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M208 90 L220 102 L242 78" stroke={TEAL} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'age-cutoff-mode':
      // Cutoff boundary gauge with circular checkmark gate
      return (
        <g>
          <rect x="44" y="42" width="112" height="96" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <rect x="44" y="42" width="112" height="22" rx="5" fill={BLUE} />
          <line x1="60" y1="82" x2="140" y2="82" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
          <line x1="60" y1="100" x2="124" y2="100" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
          <line x1="60" y1="118" x2="102" y2="118" stroke={TERRA} strokeWidth="3" strokeLinecap="round" />
          {/* Vertical cutoff threshold line */}
          <line x1="184" y1="28" x2="184" y2="152" stroke={TERRA} strokeWidth="2.4" strokeDasharray="6 4" strokeLinecap="round" />
          <circle cx="184" cy="40" r="5" fill={TERRA} />
          {/* Approved badge on right side of cutoff */}
          <circle cx="238" cy="90" r="34" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2.4" />
          <path d="M223 90 L234 101 L254 79" stroke={TEAL} strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'khatian-share-mode':
      // Traditional ledger fraction bars splitting a 16-ana parcel ledger
      return (
        <g>
          <rect x="42" y="34" width="236" height="112" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <rect x="42" y="34" width="236" height="24" rx="5" fill={SURFACE} stroke={INK} strokeWidth="2" />
          <line x1="120" y1="34" x2="120" y2="146" stroke={LINE} strokeWidth="1.6" />
          <line x1="200" y1="34" x2="200" y2="146" stroke={LINE} strokeWidth="1.6" />
          {/* Proportional share segments */}
          <rect x="54" y="72" width="54" height="16" rx="3" fill={TEAL} />
          <rect x="132" y="72" width="54" height="16" rx="3" fill={MAIZE} />
          <rect x="212" y="72" width="54" height="16" rx="3" fill={TERRA} />
          <rect x="54" y="102" width="84" height="10" rx="2.5" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.4" />
          <rect x="148" y="102" width="60" height="10" rx="2.5" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="1.4" />
          <rect x="216" y="102" width="50" height="10" rx="2.5" fill={TERRA_SOFT} stroke={TERRA} strokeWidth="1.4" />
          <line x1="54" y1="128" x2="266" y2="128" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    case 'salary-arrears-mode':
      // Stacked old vs revised pay delta bars across months
      return (
        <g>
          <rect x="48" y="34" width="224" height="112" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          {/* 4 monthly comparison columns */}
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${72 + i * 48}, 0)`}>
              <rect x="0" y="96" width="28" height="32" rx="2" fill={SOFT} stroke={LINE} strokeWidth="1.5" />
              <rect x="0" y={62 - i * 4} width="28" height={34 + i * 4} rx="2" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.8" />
            </g>
          ))}
          {/* Upward delta arrow */}
          <path d="M68 54 L244 42" stroke={TERRA} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M236 37 L245 42 L238 49" stroke={TERRA} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="62" y1="128" x2="258" y2="128" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    case 'nu-cgpa-mode':
      // Four-year academic transcript bars with honours seal
      return (
        <g>
          <rect x="48" y="32" width="144" height="116" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <line x1="66" y1="54" x2="148" y2="54" stroke={MUTED} strokeWidth="2.8" strokeLinecap="round" />
          {/* 4-year rows */}
          <rect x="66" y="68" width="96" height="10" rx="2.5" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.4" />
          <rect x="66" y="86" width="108" height="10" rx="2.5" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.4" />
          <rect x="66" y="104" width="88" height="10" rx="2.5" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.4" />
          <rect x="66" y="122" width="112" height="10" rx="2.5" fill={TEAL} />
          {/* Academic medal seal */}
          <circle cx="242" cy="84" r="30" fill={MAIZE_SOFT} stroke={MAIZE} strokeWidth="2.2" />
          <circle cx="242" cy="84" r="18" fill={PAPER} stroke={MAIZE} strokeWidth="1.6" />
          <path d="M230 112 L222 144 L238 134 L242 144" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M254 112 L262 144 L246 134 L242 144" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.8" strokeLinejoin="round" />
        </g>
      );

    default:
      // Clean fallback geometric sheet
      return (
        <g>
          <rect x="74" y="32" width="172" height="116" rx="6" fill={PAPER} stroke={INK} strokeWidth="2" />
          <rect x="92" y="50" width="60" height="14" rx="3" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.5" />
          <line x1="92" y1="82" x2="228" y2="82" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="92" y1="102" x2="210" y2="102" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="92" y1="122" x2="176" y2="122" stroke={TEAL} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
  }
}

export function ToolThumbnail({ toolId, className = '' }: ToolThumbnailProps) {
  return (
    <div
      className={`w-full aspect-[16/9] bg-[#F5F7F6] overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 320 180"
        width="320"
        height="180"
        className="w-full h-full block"
        role="presentation"
      >
        <rect x="0" y="0" width="320" height="180" fill={SURFACE} />
        {renderIllustration(toolId)}
      </svg>
    </div>
  );
}

/**
 * Signature Home Desktop Editorial Composition (DESIGN.md):
 * Folded sheets, a calendar leaf, and a crop frame beside search.
 * Intentionally hidden on small mobile screens so working tasks stay above the fold.
 */
export function HomeEditorialArtwork({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 260"
      width="420"
      height="260"
      className={`w-full h-auto block ${className}`}
      aria-hidden="true"
      role="presentation"
    >
      <rect x="0" y="0" width="420" height="260" rx="14" fill={SURFACE} stroke={SOFT} strokeWidth="1.5" />

      {/* Folded sheets (left-back) */}
      <g transform="translate(28, 30)">
        <rect x="14" y="12" width="128" height="162" rx="6" fill={PAPER} stroke={LINE} strokeWidth="2" />
        <path
          d="M0 6 Q0 0 6 0 H98 L128 30 V156 Q128 162 122 162 H6 Q0 162 0 156 Z"
          fill={PAPER}
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Folded corner flap */}
        <path d="M98 0 V24 Q98 30 104 30 H128 Z" fill={TEAL_SOFT} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        {/* Document rows */}
        <rect x="18" y="42" width="52" height="10" rx="2.5" fill={TEAL} />
        <line x1="18" y1="70" x2="108" y2="70" stroke={MUTED} strokeWidth="2.4" strokeLinecap="round" />
        <line x1="18" y1="88" x2="96" y2="88" stroke={LINE} strokeWidth="2.4" strokeLinecap="round" />
        <line x1="18" y1="106" x2="108" y2="106" stroke={LINE} strokeWidth="2.4" strokeLinecap="round" />
        <line x1="18" y1="126" x2="88" y2="126" stroke={LINE} strokeWidth="2.4" strokeLinecap="round" />
        <line x1="68" y1="144" x2="108" y2="144" stroke={TEAL} strokeWidth="3.2" strokeLinecap="round" />
      </g>

      {/* Calendar leaf (top-right) */}
      <g transform="translate(220, 24)">
        <rect x="0" y="10" width="164" height="104" rx="7" fill={PAPER} stroke={INK} strokeWidth="2" />
        <rect x="0" y="10" width="164" height="26" rx="6" fill={TERRA} />
        <circle cx="34" cy="6" r="4" fill={INK} />
        <circle cx="130" cy="6" r="4" fill={INK} />
        {/* Date grid */}
        {[0, 1, 2, 3, 4].map((c) =>
          [0, 1].map((r) => (
            <rect
              key={`${c}-${r}`}
              x={16 + c * 28}
              y={50 + r * 26}
              width="20"
              height="18"
              rx="3"
              fill={c === 3 && r === 0 ? TEAL : c === 1 && r === 1 ? MAIZE_SOFT : SURFACE}
              stroke={c === 1 && r === 1 ? MAIZE : SOFT}
              strokeWidth="1.2"
            />
          ))
        )}
      </g>

      {/* Crop frame (bottom-right overlapping subtly) */}
      <g transform="translate(186, 134)">
        <rect x="0" y="0" width="186" height="98" rx="6" fill={PAPER} stroke={LINE} strokeWidth="1.6" strokeDasharray="5 4" />
        <rect x="16" y="14" width="140" height="70" fill={BLUE_SOFT} stroke={TEAL} strokeWidth="2.2" />
        <circle cx="46" cy="36" r="8" fill={MAIZE} />
        <path d="M24 78 L58 46 L86 64 L112 40 L148 78 Z" fill={PAPER} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        {/* Handles */}
        <rect x="11" y="9" width="10" height="10" rx="2" fill={PAPER} stroke={TEAL} strokeWidth="2" />
        <rect x="151" y="9" width="10" height="10" rx="2" fill={PAPER} stroke={TEAL} strokeWidth="2" />
        <rect x="11" y="79" width="10" height="10" rx="2" fill={PAPER} stroke={TEAL} strokeWidth="2" />
        <rect x="151" y="79" width="10" height="10" rx="2" fill={TEAL} stroke={TEAL} strokeWidth="2" />
      </g>
    </svg>
  );
}

/**
 * Clean blank digital interface preview of the HSP-MIS Scholarship Form for the single editorial feature on Home.
 */
export function ScholarshipFormPreviewArtwork({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 210"
      width="360"
      height="210"
      className={`w-full h-auto block ${className}`}
      aria-hidden="true"
      role="presentation"
    >
      <rect x="0" y="0" width="360" height="210" rx="10" fill={SURFACE} stroke={LINE} strokeWidth="1.5" />
      {/* Left blank form inputs panel */}
      <rect x="16" y="16" width="152" height="178" rx="6" fill={PAPER} stroke={LINE} strokeWidth="1.5" />
      <rect x="28" y="30" width="76" height="9" rx="2" fill={TEAL} />
      {[52, 84, 116, 148].map((y) => (
        <g key={y}>
          <rect x="28" y={y} width="54" height="6" rx="1.5" fill={MUTED} opacity="0.55" />
          <rect x="28" y={y + 10} width="128" height="14" rx="3" fill={SURFACE} stroke={LINE} strokeWidth="1.2" />
        </g>
      ))}
      {/* Right live A4 printable sheet preview */}
      <rect x="184" y="16" width="160" height="178" rx="4" fill={PAPER} stroke={INK} strokeWidth="1.6" />
      <line x1="214" y1="34" x2="314" y2="34" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <line x1="230" y1="44" x2="298" y2="44" stroke={MUTED} strokeWidth="1.6" strokeLinecap="round" />
      {/* Passport photo frame */}
      <rect x="304" y="54" width="28" height="34" rx="2" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.3" strokeDasharray="3 2" />
      {/* Form table rows */}
      {[58, 74, 90, 108, 124, 140, 156].map((y, idx) => (
        <rect
          key={y}
          x="196"
          y={y}
          width={idx < 3 ? 100 : 136}
          height="11"
          rx="1.5"
          fill={idx % 2 === 0 ? SURFACE : PAPER}
          stroke={SOFT}
          strokeWidth="1"
        />
      ))}
      <line x1="280" y1="180" x2="330" y2="180" stroke={MUTED} strokeWidth="1.4" />
    </svg>
  );
}
