import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ToolDefinition, getCategoryBySlug } from '../data/toolRegistry';
import { getLocalizedCategory, getLocalizedTool } from '../data/toolLocalization';
import { useSiteLocale } from '../context/LocaleContext';
import { toBanglaDigits } from '../utils/numberFormat';
import { ToolIcon } from './ToolIcon';
import { ToolThumbnail } from './ToolThumbnail';

interface ToolCardProps {
  tool: ToolDefinition;
  onNavigate: (path: string) => void;
  /** Compact icon-row card used ONLY for device-local Recents or slim quick-launch rows */
  compact?: boolean;
  /** Optional custom href (e.g. mode deep-link like /calculators/land-calculator/?mode=khatian) */
  hrefOverride?: string;
  /** Optional localized title override for mode-specific catalogue entries */
  titleOverride?: string;
  /** Optional localized description override */
  descriptionOverride?: string;
  /** Optional thumbnail ID override */
  thumbnailToolId?: string;
  /** Show concise description below title (default true) */
  showDescription?: boolean;
  usageCount?: number;
}

export function ToolCard({
  tool,
  onNavigate,
  compact = false,
  hrefOverride,
  titleOverride,
  descriptionOverride,
  thumbnailToolId,
  showDescription = true,
  usageCount,
}: ToolCardProps) {
  const { locale } = useSiteLocale();
  const category = getCategoryBySlug(tool.category);
  const locTool = getLocalizedTool(tool, locale);
  const locCat = category ? getLocalizedCategory(category, locale) : null;

  const href = hrefOverride ?? `/${tool.category}/${tool.slug}/`;
  const displayTitle = titleOverride ?? locTool.name;
  const displayDesc = descriptionOverride ?? locTool.shortDescription;

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(href);
  };

  if (compact) {
    return (
      <a
        href={href}
        onClick={handleClick}
        className="group flex items-center justify-between gap-3 p-3.5 bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-xl transition-colors min-h-[60px]"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-[#EDF5F3] text-[#075F53] flex items-center justify-center shrink-0">
            <ToolIcon name={tool.icon} className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold text-[#182B29] group-hover:text-[#075F53] transition-colors truncate leading-snug">
              {displayTitle}
            </h3>
            <p className="text-xs text-[#435652] truncate mt-0.5 tabular-nums">
              {locCat?.shortName}
              {typeof usageCount === 'number' && usageCount > 0
                ? locale === 'bn'
                  ? ` · ${toBanglaDigits(usageCount)} বার ব্যবহৃত`
                  : ` · Used ${usageCount}×`
                : ''}
            </p>
          </div>
        </div>
        <ArrowRight
          className="w-4 h-4 text-[#435652] group-hover:text-[#075F53] shrink-0"
          aria-hidden="true"
        />
      </a>
    );
  }

  // Thumbnail App Card:
  // - Entire card is ONE accessible <a> link (no redundant "Open" button)
  // - On narrow mobile widths (< sm): clean horizontal thumbnail layout so long EN/BN titles never squeeze or wrap awkwardly while retaining the crisp 16:9 thumbnail!
  // - On sm+ screens: crisp vertical catalogue card with full-width 320x180 SVG thumbnail above title + concise outcome.
  return (
    <a
      href={href}
      onClick={handleClick}
      className="group flex flex-row sm:flex-col bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-xl overflow-hidden transition-colors"
    >
      <div className="w-[126px] sm:w-full shrink-0 border-r sm:border-r-0 sm:border-b border-[#E3EAE8] bg-[#F5F7F6] flex items-center">
        <ToolThumbnail toolId={thumbnailToolId ?? tool.id} />
      </div>

      <div className="p-3.5 sm:p-4 flex flex-col justify-center sm:justify-start min-w-0 flex-1">
        <h3 className="text-[15px] sm:text-base font-semibold text-[#182B29] group-hover:text-[#075F53] transition-colors leading-snug">
          {displayTitle}
        </h3>
        {showDescription && displayDesc && (
          <p className="text-[13px] sm:text-sm text-[#435652] mt-1 leading-relaxed line-clamp-2">
            {displayDesc}
          </p>
        )}
      </div>
    </a>
  );
}
