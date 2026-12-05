import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  buildPublishedHomeCategories,
  clampCarouselPage,
  getHomeCategoryCardText,
  paginateCarouselCategories,
  resolvePageForFocusIndex,
  type HomeCategoryCardItem,
} from '../data/homeCategoryCarousel';
import type { SiteLocale } from '../context/LocaleContext';
import { toBanglaDigits } from '../utils/numberFormat';
import { trackCardClick, trackCardImpression } from '../utils/analytics';
import { ToolIcon } from './ToolIcon';

interface HomeCategoryCarouselProps {
  locale: SiteLocale;
  onNavigate: (path: string) => void;
  items?: HomeCategoryCardItem[];
}

export function HomeCategoryCarousel({
  locale,
  onNavigate,
  items,
}: HomeCategoryCarouselProps) {
  const categories = useMemo(
    () => (items && items.length > 0 ? items : buildPublishedHomeCategories()),
    [items]
  );

  const pages = useMemo(() => paginateCarouselCategories(categories, 8), [categories]);
  const totalPages = pages.length;
  const hasCarouselControls = totalPages > 1;

  const [currentPage, setCurrentPage] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());
  const currentPageRef = useRef(0);
  currentPageRef.current = currentPage;

  const fmtCount = (n: number) => (locale === 'bn' ? toBanglaDigits(n) : String(n));

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const scrollToPage = (targetPage: number, instant = false) => {
    const clamped = clampCarouselPage(targetPage, totalPages);
    setCurrentPage(clamped);
    const track = trackRef.current;
    if (!track || totalPages <= 1) return;
    const width = track.clientWidth;
    if (width <= 0) return;
    track.scrollTo({
      left: clamped * width,
      behavior: instant || prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  // Preserve active page cleanly on resize
  useEffect(() => {
    if (!hasCarouselControls) return;
    const handleResize = () => {
      const track = trackRef.current;
      if (!track) return;
      const width = track.clientWidth;
      if (width > 0) {
        track.scrollTo({
          left: currentPageRef.current * width,
          behavior: 'auto',
        });
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [hasCarouselControls]);

  // Keep page indicator synchronized on manual horizontal swipe
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !hasCarouselControls) return;
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const width = track.clientWidth;
        if (width <= 0) return;
        const nextPage = clampCarouselPage(Math.round(track.scrollLeft / width), totalPages);
        if (nextPage !== currentPageRef.current) {
          setCurrentPage(nextPage);
        }
      });
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      track.removeEventListener('scroll', onScroll);
    };
  }, [hasCarouselControls, totalPages]);

  // Consent-aware, deduplicated impression measurement
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          const cardId = el.dataset.cardId;
          const destination = el.dataset.destination;
          const position = Number(el.dataset.position || '0');
          if (cardId && destination && position > 0) {
            trackCardImpression({
              route: '/',
              section: 'home_category_carousel',
              cardId,
              position,
              destination,
              locale,
            });
          }
          observer.unobserve(el);
        }
      },
      { threshold: 0.35 }
    );

    for (const el of cardRefs.current.values()) {
      observer.observe(el);
    }
    return () => observer.disconnect();
  }, [categories, locale]);

  const handleTrackKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!hasCarouselControls) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollToPage(currentPage + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollToPage(currentPage - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      scrollToPage(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      scrollToPage(totalPages - 1);
    }
  };

  const renderCard = (card: HomeCategoryCardItem, globalIndex: number) => {
    const { title, tag } = getHomeCategoryCardText(card, locale);
    const isForms = card.slug === 'forms';
    const position = globalIndex + 1;

    return (
      <a
        key={card.id}
        ref={(node) => {
          if (node) {
            cardRefs.current.set(card.id, node);
          } else {
            cardRefs.current.delete(card.id);
          }
        }}
        href={card.path}
        data-card-id={card.id}
        data-destination={card.path}
        data-position={position}
        onFocus={() => {
          if (!hasCarouselControls) return;
          const ownerPage = resolvePageForFocusIndex(globalIndex, 8, categories.length);
          if (ownerPage !== currentPage) {
            scrollToPage(ownerPage, true);
          }
        }}
        onClick={(e) => {
          e.preventDefault();
          trackCardClick({
            route: '/',
            section: 'home_category_carousel',
            cardId: card.id,
            position,
            destination: card.path,
            locale,
          });
          onNavigate(card.path);
        }}
        className={`group p-3.5 sm:p-4 rounded-xl border border-[#C7D3D0] hover:border-[#075F53] transition-colors flex flex-col justify-between gap-2.5 min-w-0 min-h-[118px] sm:min-h-[128px] ${
          isForms ? 'bg-[#F5F7F6]' : 'bg-[#FFFFFF]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
              isForms
                ? 'bg-[#FFFFFF] border border-[#E3EAE8] text-[#075F53]'
                : 'bg-[#EDF5F3] text-[#075F53]'
            }`}
          >
            <ToolIcon name={card.icon} className="w-4.5 h-4.5" />
          </div>
          <span className="text-xs font-medium text-[#435652] tabular-nums whitespace-nowrap">
            {locale === 'bn'
              ? `${fmtCount(card.count)}${card.countUnitBn}`
              : `${card.count} ${card.countUnitEn}`}
          </span>
        </div>

        <div className="space-y-1 min-w-0">
          <h3 className="text-[15px] sm:text-base font-bold text-[#182B29] group-hover:text-[#075F53] transition-colors leading-snug line-clamp-2 break-words">
            {title}
          </h3>
          <p className="text-xs font-medium text-[#435652] leading-snug line-clamp-1">
            {tag}
          </p>
        </div>
      </a>
    );
  };

  if (!hasCarouselControls) {
    return (
      <div
        data-testid="home-category-grid"
        data-category-count={categories.length}
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5"
      >
        {categories.map((card, idx) => renderCard(card, idx))}
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={locale === 'bn' ? 'বিভাগ অনুযায়ী টুলস' : 'Browse by category'}
      onKeyDown={handleTrackKeyDown}
      className="space-y-4"
    >
      <div
        ref={trackRef}
        data-testid="home-category-carousel-track"
        className="flex overflow-x-auto snap-x snap-mandatory gap-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {pages.map((slideItems, slideIdx) => (
          <div
            key={`slide-${slideIdx}`}
            data-testid={`home-category-slide-${slideIdx}`}
            aria-label={
              locale === 'bn'
                ? `পৃষ্ঠা ${fmtCount(slideIdx + 1)} / ${fmtCount(totalPages)}`
                : `Slide ${slideIdx + 1} of ${totalPages}`
            }
            className="w-full shrink-0 snap-start"
          >
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5">
              {slideItems.map((card, itemOffset) =>
                renderCard(card, slideIdx * 8 + itemOffset)
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Single accessible previous/next control pair + compact page indicator */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div
          className="flex items-center gap-1.5"
          role="group"
          aria-label={locale === 'bn' ? 'স্লাইড পৃষ্ঠা' : 'Category pages'}
        >
          {pages.map((_, idx) => {
            const active = idx === currentPage;
            return (
              <button
                key={`page-btn-${idx}`}
                type="button"
                onClick={() => scrollToPage(idx)}
                aria-label={
                  locale === 'bn'
                    ? `পৃষ্ঠা ${fmtCount(idx + 1)}`
                    : `Page ${idx + 1} of ${totalPages}`
                }
                aria-current={active ? 'true' : undefined}
                className={`h-2.5 rounded-sm transition-all min-w-[20px] ${
                  active ? 'w-7 bg-[#075F53]' : 'w-2.5 bg-[#C7D3D0] hover:bg-[#435652]'
                }`}
              />
            );
          })}
          <span className="ml-2 text-xs font-medium text-[#435652] tabular-nums">
            {fmtCount(currentPage + 1)} / {fmtCount(totalPages)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollToPage(currentPage - 1)}
            disabled={currentPage === 0}
            aria-label={locale === 'bn' ? 'আগের বিভাগসমূহ' : 'Previous categories'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#C7D3D0] bg-[#FFFFFF] text-[#182B29] hover:border-[#075F53] hover:bg-[#F5F7F6] disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollToPage(currentPage + 1)}
            disabled={currentPage >= totalPages - 1}
            aria-label={locale === 'bn' ? 'পরের বিভাগসমূহ' : 'Next categories'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#C7D3D0] bg-[#FFFFFF] text-[#182B29] hover:border-[#075F53] hover:bg-[#F5F7F6] disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
