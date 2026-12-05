import React, { useState, useEffect, useRef } from 'react';
import { Search, X, ArrowRight, FileText, BookOpen } from 'lucide-react';
import {
  getPublishedTools,
  getFeaturedTools,
  getCategoryBySlug,
  normalizeBanglaSearchText,
} from '../data/toolRegistry';
import {
  getLocalizedCategory,
  getLocalizedTool,
  getToolBilingualSearchText,
} from '../data/toolLocalization';
import { searchPublishedForms, getPriorityForms } from '../data/formRegistry';
import { searchSeoClusters, applyYearTemplate } from '../data/upobrittiSeoClusters';
import { useSiteLocale } from '../context/LocaleContext';
import { ToolIcon } from './ToolIcon';

interface SearchModalProps {
  isOpen: boolean;
  initialQuery?: string;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

interface UnifiedSearchItem {
  id: string;
  title: string;
  subtitle: string;
  path: string;
  kind: 'tool' | 'form' | 'guide';
  icon?: string;
}

export function SearchModal({
  isOpen,
  initialQuery = '',
  onClose,
  onNavigate,
}: SearchModalProps) {
  const { locale } = useSiteLocale();
  const [query, setQuery] = useState(initialQuery);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery(initialQuery);
      setSelectedIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 20);
    }
  }, [isOpen, initialQuery]);

  if (!isOpen) return null;

  const trimmed = query.trim();
  const normalizedQuery = normalizeBanglaSearchText(trimmed);

  // Cross-script bilingual search matching both English & Bengali in either UI mode
  const matchedTools = normalizedQuery
    ? getPublishedTools()
        .filter((tool) => {
          const hay = normalizeBanglaSearchText(getToolBilingualSearchText(tool));
          return normalizedQuery
            .split(' ')
            .filter(Boolean)
            .every((tok) => hay.includes(tok));
        })
        .slice(0, 10)
    : getFeaturedTools(6);

  const matchedForms = trimmed
    ? searchPublishedForms(trimmed).slice(0, 6)
    : getPriorityForms().slice(0, 3);

  const matchedGuides = trimmed ? searchSeoClusters(trimmed).slice(0, 3) : [];

  const results: UnifiedSearchItem[] = [
    ...matchedTools.map((tool) => {
      const category = getCategoryBySlug(tool.category);
      const locTool = getLocalizedTool(tool, locale);
      const locCat = category ? getLocalizedCategory(category, locale) : null;
      return {
        id: `tool-${tool.id}`,
        title: locTool.name,
        subtitle: `${locCat?.shortName || tool.category} · ${locTool.shortDescription}`,
        path: `/${tool.category}/${tool.slug}/`,
        kind: 'tool' as const,
        icon: tool.icon,
      };
    }),
    ...matchedForms.map((form) => ({
      id: `form-${form.id}`,
      title: locale === 'bn' ? form.bengaliTitle : form.title,
      subtitle:
        locale === 'bn'
          ? `ফরম পূরণ · ${form.title}`
          : `Official Form · ${form.bengaliTitle}`,
      path: `/forms/${form.slug}/`,
      kind: 'form' as const,
    })),
    ...matchedGuides.map((guide) => ({
      id: `guide-${guide.id}`,
      title: applyYearTemplate(guide.h1Template),
      subtitle: locale === 'bn' ? `গাইড · ${guide.targetKeyword}` : `Guide · ${guide.targetKeyword}`,
      path: guide.path,
      kind: 'guide' as const,
    })),
  ];

  const handleSelectItem = (item: UnifiedSearchItem) => {
    onClose();
    onNavigate(item.path);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      handleSelectItem(results[selectedIndex]);
    }
  };

  const quickExamples =
    locale === 'bn'
      ? [
          { label: 'ছবি ছোট করা', query: 'ছবি ছোট' },
          { label: 'পিডিএফ একত্র', query: 'পিডিএফ একত্র' },
          { label: 'বয়স হিসাব', query: 'বয়স' },
          { label: 'উপবৃত্তি ফরম', query: 'upobritti' },
        ]
      : [
          { label: 'compress image', query: 'compress image' },
          { label: 'merge pdf', query: 'merge pdf' },
          { label: 'age calculator', query: 'age' },
          { label: 'upobritti form', query: 'upobritti' },
        ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={locale === 'bn' ? 'টুল বা ফরম খুঁজুন' : 'Search tools or forms'}
      className="fixed inset-0 z-50 flex items-start justify-center pt-14 sm:pt-20 px-4 bg-[#182B29]/40"
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div
        className="w-full max-w-2xl bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl overflow-hidden shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E3EAE8]">
          <Search className="w-5 h-5 text-[#075F53] shrink-0" aria-hidden="true" />
          <label htmlFor="vibedesk-modal-search" className="sr-only">
            {locale === 'bn' ? 'টুল বা ফরম খুঁজুন' : 'Search tools or forms'}
          </label>
          <input
            id="vibedesk-modal-search"
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder={
              locale === 'bn'
                ? 'খুঁজুন: ছবি ছোট করা, পিডিএফ একত্র, বয়স, জমি, উপবৃত্তি...'
                : 'Search tools or forms (e.g. compress image, merge pdf, age, land)...'
            }
            className="w-full text-base text-[#182B29] placeholder:text-[#435652]/75 bg-transparent focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label={locale === 'bn' ? 'লেখা মুছুন' : 'Clear search query'}
              className="p-1.5 text-[#435652] hover:text-[#182B29] rounded-md"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={locale === 'bn' ? 'অনুসন্ধান বন্ধ করুন' : 'Close search dialog'}
            className="px-2.5 py-1 text-xs font-semibold text-[#435652] hover:text-[#182B29] border border-[#C7D3D0] rounded-md whitespace-nowrap shrink-0"
          >
            Esc
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-3">
          <div className="px-2 py-1.5 flex items-center justify-between text-xs text-[#435652]">
            <span>
              {trimmed
                ? locale === 'bn'
                  ? `মিলেছে (${results.length})`
                  : `Matching items (${results.length})`
                : locale === 'bn'
                ? 'বাছাই করা টুলস ও ফরম'
                : 'Selected tools & forms'}
            </span>
            <span className="hidden sm:inline">
              {locale === 'bn' ? '↑↓ ও Enter চাপুন' : 'Use ↑↓ arrows and Enter'}
            </span>
          </div>

          {results.length > 0 ? (
            <ul
              role="listbox"
              aria-label={locale === 'bn' ? 'খোঁজার ফলাফল' : 'Search results'}
              className="mt-1 space-y-1"
            >
              {results.map((item, index) => {
                const isSelected = index === selectedIndex;
                return (
                  <li key={item.id} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => handleSelectItem(item)}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-3 rounded-lg text-left transition-colors ${
                        isSelected ? 'bg-[#EDF5F3]' : 'hover:bg-[#F5F7F6]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-[#EDF5F3] text-[#075F53] flex items-center justify-center shrink-0">
                          {item.kind === 'form' ? (
                            <FileText className="w-4 h-4" aria-hidden="true" />
                          ) : item.kind === 'guide' ? (
                            <BookOpen className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <ToolIcon name={item.icon || 'FileText'} className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm sm:text-base font-semibold text-[#182B29] truncate">
                            {item.title}
                          </div>
                          <div className="text-xs sm:text-sm text-[#435652] truncate">
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-[#075F53]' : 'text-[#435652]/60'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="py-10 px-4 text-center">
              <p className="text-base font-semibold text-[#182B29]">
                {locale === 'bn'
                  ? `“${query}” নামে কোনো টুল বা ফরম পাওয়া যায়নি।`
                  : `No tools or forms match "${query}".`}
              </p>
              <p className="text-sm text-[#435652] mt-1">
                {locale === 'bn'
                  ? 'বাংলা বা ইংরেজিতে সহজ শব্দ দিয়ে খুঁজে দেখুন:'
                  : 'Try searching in English or Bangla:'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {quickExamples.map((ex) => (
                  <button
                    key={ex.label}
                    type="button"
                    onClick={() => setQuery(ex.query)}
                    className="px-3 py-2 text-sm font-medium text-[#182B29] bg-[#F5F7F6] hover:bg-[#EDF5F3] border border-[#C7D3D0] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
