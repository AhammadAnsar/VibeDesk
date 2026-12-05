import React, { useEffect, useRef, useState } from 'react';
import { Search, Menu, X } from 'lucide-react';
import { CATEGORIES, getPublishedTools } from '../data/toolRegistry';
import { getLocalizedCategory } from '../data/toolLocalization';
import { getPublishedForms } from '../data/formRegistry';
import {
  PRIMARY_NAV_ITEMS,
  getNavItemLabel,
  isNavItemActive,
} from '../data/siteNavigation';
import { useSiteLocale } from '../context/LocaleContext';
import { toBanglaDigits } from '../utils/numberFormat';
import { VIBEDESK_ICON_PATH } from '../utils/analytics';
import { ToolIcon } from './ToolIcon';

interface LayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenSearch: (initialQuery?: string) => void;
  children: React.ReactNode;
}

export function Layout({
  currentPath,
  onNavigate,
  onOpenSearch,
  children,
}: LayoutProps) {
  const { locale: siteLocale, hasExplicitLocale, setLocale } = useSiteLocale();
  const isAdmissionDefaultBnRoute =
    currentPath === '/forms/student-admission-registration/' ||
    currentPath === '/forms/student-admission-registration';
  const locale = !hasExplicitLocale && isAdmissionDefaultBnRoute ? 'bn' : siteLocale;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const firstDrawerLinkRef = useRef<HTMLAnchorElement>(null);
  const wasOpenRef = useRef(false);

  const closeMenu = (restoreFocus: boolean) => {
    setMobileMenuOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => {
        menuTriggerRef.current?.focus();
      });
    }
  };

  useEffect(() => {
    if (mobileMenuOpen) {
      wasOpenRef.current = true;
      requestAnimationFrame(() => {
        firstDrawerLinkRef.current?.focus();
      });

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeMenu(true);
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
    }
  }, [mobileMenuOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  const publishedCount = getPublishedTools().length;
  const publishedFormsCount = getPublishedForms().length;
  const displayCount = (n: number) => (locale === 'bn' ? toBanglaDigits(n) : String(n));

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#182B29]">
      {/* Header: Mobile = far-left hamburger + brand + right search/language; Desktop = brand + icon-paired nav + search/language */}
      <header className="no-print sticky top-0 z-30 bg-[#FFFFFF] border-b border-[#E3EAE8]">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-1.5 sm:gap-5 px-2.5 sm:px-6 h-16">
          {/* Left Zone: Far-left Mobile Hamburger + Brand */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink-0">
            <button
              ref={menuTriggerRef}
              type="button"
              onClick={() => {
                if (mobileMenuOpen) {
                  closeMenu(true);
                } else {
                  setMobileMenuOpen(true);
                }
              }}
              aria-label={
                mobileMenuOpen
                  ? locale === 'bn'
                    ? 'মেনু বন্ধ করুন'
                    : 'Close navigation menu'
                  : locale === 'bn'
                  ? 'মেনু খুলুন'
                  : 'Open navigation menu'
              }
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-primary-nav"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-[#182B29] hover:bg-[#F5F7F6] border border-[#C7D3D0] rounded-lg shrink-0 transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>

            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              className="inline-flex items-center gap-1.5 sm:gap-2 font-display text-[15px] sm:text-lg font-bold text-[#182B29] hover:text-[#075F53] transition-colors whitespace-nowrap shrink-0"
            >
              <img
                src={VIBEDESK_ICON_PATH}
                alt=""
                width={26}
                height={26}
                className="w-5 h-5 sm:w-6.5 sm:h-6.5 object-contain shrink-0"
              />
              <span>VibeDesk</span>
            </a>
          </div>

          {/* Center Zone: Desktop navigation links paired with restrained outline icons */}
          <nav
            aria-label={locale === 'bn' ? 'প্রধান নেভিগেশন' : 'Main navigation'}
            className="hidden lg:flex items-center gap-5 xl:gap-6 text-[15px] font-medium text-[#435652]"
          >
            {PRIMARY_NAV_ITEMS.map((item) => {
              const isActive = isNavItemActive(item.path, currentPath);
              const label = getNavItemLabel(item, locale);
              return (
                <a
                  key={item.id}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 py-1.5 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'text-[#075F53] font-semibold border-[#075F53]'
                      : 'border-transparent hover:text-[#182B29] hover:border-[#C7D3D0]'
                  }`}
                >
                  <ToolIcon
                    name={item.icon}
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#075F53]' : 'text-[#435652]'
                    }`}
                  />
                  <span>{label}</span>
                </a>
              );
            })}
          </nav>

          {/* Right Zone: Search trigger + visible English / বাংলা switch */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenSearch('')}
              aria-label={locale === 'bn' ? 'টুল খুঁজুন' : 'Search tools'}
              className="inline-flex items-center justify-center gap-1.5 px-2 sm:px-3.5 min-h-[40px] min-w-[38px] sm:min-w-[40px] text-sm font-medium text-[#182B29] bg-[#F5F7F6] hover:bg-[#EDF5F3] border border-[#C7D3D0] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Search className="w-4 h-4 text-[#075F53]" aria-hidden="true" />
              <span className="hidden sm:inline">
                {locale === 'bn' ? 'খুঁজুন' : 'Search'}
              </span>
            </button>

            <div
              role="group"
              aria-label={locale === 'bn' ? 'ভাষা নির্বাচন' : 'Site language'}
              className="inline-flex border border-[#C7D3D0] rounded-lg bg-[#FFFFFF] overflow-hidden shrink-0"
            >
              <button
                type="button"
                onClick={() => setLocale('en')}
                aria-pressed={locale === 'en'}
                lang="en"
                className={`px-2 sm:px-3 min-h-[40px] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                  locale === 'en'
                    ? 'bg-[#075F53] text-[#FFFFFF]'
                    : 'bg-[#FFFFFF] text-[#182B29] hover:bg-[#F5F7F6]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLocale('bn')}
                aria-pressed={locale === 'bn'}
                lang="bn"
                className={`px-2 sm:px-3 min-h-[40px] text-xs sm:text-sm font-semibold border-l border-[#C7D3D0] transition-colors whitespace-nowrap ${
                  locale === 'bn'
                    ? 'bg-[#075F53] text-[#FFFFFF]'
                    : 'bg-[#FFFFFF] text-[#182B29] hover:bg-[#F5F7F6]'
                }`}
              >
                বাংলা
              </button>
            </div>
          </div>
        </div>

        {/* Accessible Mobile Drawer reusing PRIMARY_NAV_ITEMS */}
        {mobileMenuOpen && (
          <nav
            id="mobile-primary-nav"
            aria-label={locale === 'bn' ? 'মোবাইল নেভিগেশন' : 'Mobile navigation'}
            className="lg:hidden border-t border-[#E3EAE8] bg-[#FFFFFF] px-4 py-4 space-y-4 max-h-[calc(100vh-4rem)] overflow-y-auto shadow-md"
          >
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#435652] px-2 pb-1">
                {locale === 'bn' ? 'প্রধান মেনু' : 'Navigation'}
              </div>
              {PRIMARY_NAV_ITEMS.map((item, idx) => {
                const isActive = isNavItemActive(item.path, currentPath);
                const label = getNavItemLabel(item, locale);
                return (
                  <a
                    key={item.id}
                    ref={idx === 0 ? firstDrawerLinkRef : undefined}
                    href={item.path}
                    onClick={(e) => handleLinkClick(e, item.path)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`px-3 py-2.5 rounded-lg text-base font-semibold min-h-[44px] flex items-center justify-between transition-colors ${
                      isActive
                        ? 'bg-[#EDF5F3] text-[#075F53]'
                        : 'text-[#182B29] hover:bg-[#F5F7F6]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <ToolIcon
                        name={item.icon}
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#075F53]' : 'text-[#435652]'
                        }`}
                      />
                      <span>{label}</span>
                    </span>
                    {item.id === 'all-tools' && (
                      <span className="text-sm text-[#435652] tabular-nums">
                        {displayCount(publishedCount)}
                      </span>
                    )}
                    {item.id === 'forms' && (
                      <span className="text-sm text-[#435652] tabular-nums">
                        {displayCount(publishedFormsCount)}
                      </span>
                    )}
                  </a>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[#E3EAE8] space-y-1">
              <div className="text-xs font-semibold text-[#435652] px-2 pb-1">
                {locale === 'bn' ? 'সব বিভাগ ও ফরম' : 'Categories & Directory'}
              </div>
              {CATEGORIES.map((cat) => {
                const loc = getLocalizedCategory(cat, locale);
                const isCatActive = currentPath.startsWith(`/${cat.slug}/`);
                return (
                  <a
                    key={cat.slug}
                    href={`/${cat.slug}/`}
                    onClick={(e) => handleLinkClick(e, `/${cat.slug}/`)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium min-h-[42px] flex items-center gap-2.5 transition-colors ${
                      isCatActive
                        ? 'bg-[#EDF5F3] text-[#075F53] font-semibold'
                        : 'text-[#182B29] hover:bg-[#F5F7F6]'
                    }`}
                  >
                    <ToolIcon name={cat.icon} className="w-4 h-4 text-[#435652] shrink-0" />
                    <span>{loc.name}</span>
                  </a>
                );
              })}
              <a
                href="/forms/bangladesh/"
                onClick={(e) => handleLinkClick(e, '/forms/bangladesh/')}
                className={`px-3 py-2 rounded-lg text-sm font-medium min-h-[42px] flex items-center justify-between transition-colors ${
                  currentPath === '/forms/bangladesh/'
                    ? 'bg-[#EDF5F3] text-[#075F53] font-semibold'
                    : 'text-[#075F53] hover:bg-[#EDF5F3]'
                }`}
              >
                <span>{locale === 'bn' ? 'বাংলাদেশের ফরম' : 'Bangladesh Forms'}</span>
                <span className="text-xs text-[#435652] tabular-nums">
                  {displayCount(publishedFormsCount)}
                </span>
              </a>
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 bg-[#FFFFFF]">{children}</main>

      {/* Clean Editorial Footer */}
      <footer className="no-print bg-[#F5F7F6] border-t border-[#E3EAE8] mt-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-2">
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, '/')}
                className="inline-flex items-center gap-2 font-display text-lg font-bold text-[#182B29] hover:text-[#075F53] transition-colors"
              >
                <img
                  src={VIBEDESK_ICON_PATH}
                  alt=""
                  width={24}
                  height={24}
                  className="w-6 h-6 object-contain shrink-0"
                />
                <span>VibeDesk</span>
              </a>
              <p className="text-sm text-[#435652] mt-2.5 max-w-sm leading-relaxed">
                {locale === 'bn'
                  ? 'ফাইল, ফরম ও হিসাবের কাজ সরাসরি আপনার ব্রাউজারে। কোনো ব্যক্তিগত নথি বা ছবি সার্ভারে আপলোড হয় না।'
                  : 'Practical tools for files, forms, and calculations that run directly in your browser without uploading private files.'}
              </p>
              <p className="text-xs text-[#435652] mt-4 tabular-nums">
                <span className="font-mono text-[#182B29]">vibedesk.si</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                {locale === 'bn'
                  ? `${displayCount(publishedCount)}টি টুল ও ${displayCount(publishedFormsCount)}টি সরকারি ফরম`
                  : `${publishedCount} local tools & ${publishedFormsCount} official forms`}
              </p>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[#182B29] mb-3">
                {locale === 'bn' ? 'প্রয়োজনীয় লিংক' : 'Shortcuts'}
              </h2>
              <ul className="space-y-2.5 text-sm text-[#435652]">
                <li>
                  <a href="/tools/" onClick={(e) => handleLinkClick(e, '/tools/')} className="hover:text-[#075F53] transition-colors">
                    {locale === 'bn' ? 'সব টুলস' : 'All Tools'}
                  </a>
                </li>
                <li>
                  <a href="/forms/" onClick={(e) => handleLinkClick(e, '/forms/')} className="hover:text-[#075F53] transition-colors">
                    {locale === 'bn' ? 'দেশভিত্তিক ফরম' : 'Forms by Country'}
                  </a>
                </li>
                <li>
                  <a href="/forms/bangladesh/" onClick={(e) => handleLinkClick(e, '/forms/bangladesh/')} className="hover:text-[#075F53] transition-colors">
                    {locale === 'bn' ? 'বাংলাদেশের ফরম' : 'Bangladesh Forms'}
                  </a>
                </li>
                <li>
                  <a href="/forms/student-admission-registration/" onClick={(e) => handleLinkClick(e, '/forms/student-admission-registration/')} className="hover:text-[#075F53] transition-colors">
                    {locale === 'bn' ? 'শিক্ষার্থী ভর্তি ফরম' : 'School Admission Form'}
                  </a>
                </li>
                <li>
                  <a href="/forms/hsp-mis-upobritti/" onClick={(e) => handleLinkClick(e, '/forms/hsp-mis-upobritti/')} className="hover:text-[#075F53] transition-colors">
                    {locale === 'bn' ? 'উপবৃত্তি ফরম (HSP-MIS)' : 'Upobritti Scholarship Form'}
                  </a>
                </li>
                <li>
                  <a href="/calculators/salary-calculator/" onClick={(e) => handleLinkClick(e, '/calculators/salary-calculator/')} className="hover:text-[#075F53] transition-colors">
                    {locale === 'bn' ? 'সরকারি বেতন ক্যালকুলেটর ২০২৬' : 'Salary Calculator 2026'}
                  </a>
                </li>
                <li>
                  <a href="/forms/?cat=marriage-family-law" onClick={(e) => handleLinkClick(e, '/forms/?cat=marriage-family-law')} className="hover:text-[#075F53] transition-colors">
                    {locale === 'bn' ? 'নিকাহনামা ও বিবাহের ফরম' : 'Nikahnama & Marriage Forms'}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[#182B29] mb-3">
                {locale === 'bn' ? 'বিভাগসমূহ' : 'Categories'}
              </h2>
              <ul className="space-y-2.5 text-sm text-[#435652]">
                {CATEGORIES.map((cat) => {
                  const loc = getLocalizedCategory(cat, locale);
                  return (
                    <li key={cat.slug}>
                      <a
                        href={`/${cat.slug}/`}
                        onClick={(e) => handleLinkClick(e, `/${cat.slug}/`)}
                        className="hover:text-[#075F53] transition-colors"
                      >
                        {loc.name}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[#182B29] mb-3">
                {locale === 'bn' ? 'তথ্য ও নীতিমালা' : 'About & Policies'}
              </h2>
              <ul className="space-y-2.5 text-sm text-[#435652]">
                <li>
                  <a href="/about/" onClick={(e) => handleLinkClick(e, '/about/')} className="hover:text-[#075F53] transition-colors">
                    {locale === 'bn' ? 'VibeDesk সম্পর্কে' : 'About VibeDesk'}
                  </a>
                </li>
                <li>
                  <a href="/contact/" onClick={(e) => handleLinkClick(e, '/contact/')} className="hover:text-[#075F53] transition-colors">
                    {locale === 'bn' ? 'যোগাযোগ' : 'Contact'}
                  </a>
                </li>
                <li>
                  <a href="/privacy/" onClick={(e) => handleLinkClick(e, '/privacy/')} className="hover:text-[#075F53] transition-colors">
                    {locale === 'bn' ? 'গোপনীয়তা নীতি' : 'Privacy Policy'}
                  </a>
                </li>
                <li>
                  <a href="/cookies/" onClick={(e) => handleLinkClick(e, '/cookies/')} className="hover:text-[#075F53] transition-colors">
                    {locale === 'bn' ? 'কুকি পছন্দ' : 'Cookie Preferences'}
                  </a>
                </li>
                <li>
                  <a href="/terms/" onClick={(e) => handleLinkClick(e, '/terms/')} className="hover:text-[#075F53] transition-colors">
                    {locale === 'bn' ? 'ব্যবহারের শর্তাবলি' : 'Terms of Use'}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#E3EAE8] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#435652]">
            <div>
              <span className="font-semibold text-[#182B29]">
                {locale === 'bn' ? 'VibeDesk — SoftDows-এর উদ্যোগ' : 'VibeDesk — A SoftDows Venture'}
              </span>
              <span className="mx-2" aria-hidden="true">·</span>
              <a
                href="https://softdows.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#075F53] hover:underline underline-offset-2"
              >
                SoftDows
              </a>
            </div>
            <div>
              © {locale === 'bn' ? toBanglaDigits(new Date().getFullYear()) : new Date().getFullYear()}{' '}
              VibeDesk (vibedesk.si)
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
