import React from 'react';
import {
  ChevronRight,
  ArrowRight,
  FileText,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import {
  UpobrittiSeoCluster,
  applyYearTemplate,
  getActiveSeoYear,
  getSeoClusterById,
} from '../data/upobrittiSeoClusters';
import {
  BD_GOV_LOGO_URL,
  PMEAT_LOGO_URL,
} from '../components/forms/UpobrittiVectorDocument';
import { AdSlot } from '../components/AdSlot';

interface UpobrittiSeoPageViewProps {
  cluster: UpobrittiSeoCluster;
  onNavigate: (path: string) => void;
}

export function UpobrittiSeoPageView({
  cluster,
  onNavigate,
}: UpobrittiSeoPageViewProps) {
  const year = getActiveSeoYear();
  const h1Text = applyYearTemplate(cluster.h1Template, year);
  const relatedClusters = cluster.internalLinksTo
    .map((id) => getSeoClusterById(id))
    .filter((item): item is UpobrittiSeoCluster => Boolean(item));

  return (
    <article className="max-w-[1100px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10 font-bengali">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]"
      >
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="font-sans hover:text-[#0F172A] transition-colors"
        >
          Home
        </a>
        <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/60" />
        <a
          href="/forms/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/forms/');
          }}
          className="font-sans hover:text-[#0F172A] transition-colors"
        >
          Form Filler
        </a>
        <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/60" />
        <span className="font-medium text-[#0F172A]">{cluster.clusterName}</span>
      </nav>

      {/* Editorial Header */}
      <header className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-3.5">
            <img
              src={BD_GOV_LOGO_URL}
              alt="গণপ্রজাতন্ত্রী বাংলাদেশ সরকার"
              className="w-11 h-11 object-contain shrink-0"
            />
            <img
              src={PMEAT_LOGO_URL}
              alt="প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্ট"
              className="w-11 h-11 object-contain shrink-0"
            />
            <div className="text-xs text-[#64748B] leading-snug">
              <div className="font-semibold text-[#0F172A]">
                প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্ট · সমন্বিত উপবৃত্তি কর্মসূচি
              </div>
              <div>
                {cluster.targetClasses} · হালনাগাদ গাইড ({year})
              </div>
            </div>
          </div>

          <a
            href="/forms/hsp-mis-upobritti/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/forms/hsp-mis-upobritti/');
            }}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 text-xs font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA] rounded-xl transition-colors whitespace-nowrap"
          >
            <FileText className="w-4 h-4" />
            <span>অনলাইনে উপবৃত্তির ফরম পূরণ করুন</span>
          </a>
        </div>

        <div className="max-w-3xl space-y-3">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] leading-[1.35]">
            {h1Text}
          </h1>
          <p className="text-base text-[#334155] leading-[1.8]">
            {cluster.leadSummary}
          </p>
        </div>

        {/* AI Overview & Quick Facts Definition List */}
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {cluster.quickSummaryFacts.map((fact) => (
            <div
              key={fact.label}
              className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
            >
              <dt className="text-xs font-medium text-[#64748B]">{fact.label}</dt>
              <dd className="text-sm font-bold text-[#0F172A] mt-1 leading-snug">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      {/* Main Guide Content + Sidebar Navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-8">
          {cluster.sections.map((section, sectionIdx) => (
            <section
              key={section.id}
              id={section.id}
              className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-4"
            >
              <h2 className="text-xl font-bold text-[#0F172A] leading-snug">
                {section.heading}
              </h2>

              <div className="space-y-3 max-w-3xl">
                {section.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-[15px] text-[#334155] leading-[1.85]"
                  >
                    {p}
                  </p>
                ))}
              </div>

              {section.bullets && section.bullets.length > 0 && (
                <ul className="space-y-2.5 pt-1 max-w-3xl">
                  {section.bullets.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-[15px] text-[#0F172A] leading-[1.75]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-1.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {section.orderedSteps && section.orderedSteps.length > 0 && (
                <ol className="space-y-3 pt-1 max-w-3xl">
                  {section.orderedSteps.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-[15px] text-[#0F172A] leading-[1.75] p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                    >
                      <span className="font-mono text-xs font-bold text-[#4F46E5] bg-white border border-[#E2E8F0] rounded-lg px-2 py-1 shrink-0 mt-0.5">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              )}

              {section.table && (
                <div className="overflow-x-auto pt-2">
                  <table className="w-full border-collapse border border-[#E2E8F0] text-sm">
                    <thead>
                      <tr className="bg-[#F8FAFC]">
                        {section.table.headers.map((header) => (
                          <th
                            key={header}
                            className="border border-[#E2E8F0] px-4 py-3 text-left font-bold text-[#0F172A]"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.table.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className={rIdx % 2 === 1 ? 'bg-[#F8FAFC]/50' : 'bg-white'}
                        >
                          {row.cells.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="border border-[#E2E8F0] px-4 py-3 text-[#334155] leading-relaxed"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {section.calloutTitle && section.calloutBody && (
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-1">
                  <div className="text-sm font-bold text-[#0F172A]">
                    {section.calloutTitle}
                  </div>
                  <p className="text-sm text-[#334155] leading-[1.75]">
                    {section.calloutBody}
                  </p>
                </div>
              )}

              {sectionIdx === 0 && (
                <div className="pt-2">
                  <AdSlot
                    slotId={`seo-${cluster.id.toLowerCase()}-mid`}
                    format="horizontal"
                    enabled={false}
                  />
                </div>
              )}
            </section>
          ))}

          {/* FAQs Section */}
          {cluster.faqs.length > 0 && (
            <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-5">
              <h2 className="text-xl font-bold text-[#0F172A]">
                সচরাচর জিজ্ঞাসিত প্রশ্নোত্তর (FAQ)
              </h2>
              <div className="space-y-4">
                {cluster.faqs.map((faq) => (
                  <div
                    key={faq.question}
                    className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5"
                  >
                    <h3 className="text-base font-bold text-[#0F172A]">
                      {faq.question}
                    </h3>
                    <p className="text-sm text-[#334155] leading-[1.8]">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sticky Sidebar: Form Tool CTA & Related Guides */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          {/* Interactive Form Tool Launch Card */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
            <div className="text-xs font-semibold text-[#4F46E5] font-sans">
              VibeDesk Form Filler Tool
            </div>
            <h2 className="text-lg font-bold text-[#0F172A] leading-snug">
              অফিশিয়াল ৫ পৃষ্ঠার উপবৃত্তি আবেদন ফরম এখনই পূরণ করুন
            </h2>
            <p className="text-sm text-[#64748B] leading-relaxed">
              সার্ভারে কোনো তথ্য না পাঠিয়ে সরাসরি ব্রাউজারে বাংলা/ইংরেজি তথ্য, ছবি ও স্বাক্ষর যুক্ত করে ৩০০ ডিপিআই A4 PDF ডাউনলোড ও প্রিন্ট করুন।
            </p>
            <a
              href="/forms/hsp-mis-upobritti/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/forms/hsp-mis-upobritti/');
              }}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA] rounded-xl transition-colors"
            >
              <span>ফরম ফিলার ওপেন করুন</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          {/* Table of Contents */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-3">
            <h2 className="text-sm font-bold text-[#0F172A]">এই পাতার বিষয়সূচি</h2>
            <ul className="space-y-2 text-sm text-[#64748B]">
              {cluster.sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="hover:text-[#4F46E5] transition-colors block py-0.5 leading-snug"
                  >
                    {s.heading}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Related SEO Clusters */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#4F46E5]" />
              <h2 className="text-sm font-bold text-[#0F172A]">
                সমন্বিত উপবৃত্তির আরও গাইড
              </h2>
            </div>
            <div className="space-y-2.5">
              {relatedClusters.map((rel) => (
                <a
                  key={rel.id}
                  href={rel.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(rel.path);
                  }}
                  className="block p-3 rounded-xl bg-[#F8FAFC] hover:bg-white border border-[#E2E8F0] hover:border-[#4F46E5]/50 transition-colors"
                >
                  <div className="text-xs font-semibold text-[#4F46E5]">
                    {rel.targetKeyword}
                  </div>
                  <div className="text-sm font-semibold text-[#0F172A] mt-0.5 leading-snug">
                    {rel.clusterName}
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Related Forms & Utilities */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-3">
            <h2 className="text-sm font-bold text-[#0F172A]">
              অন্যান্য সরকারি ফরম ও সহায়ক টুলস
            </h2>
            <ul className="space-y-2 text-xs">
              {[
                { label: 'সকল সরকারি ফরম ও টেমপ্লেট', path: '/forms/' },
                { label: 'ভর্তি সহায়তা আবেদন (PMEAT)', path: '/forms/pmeat-vorti-sohayota/' },
                { label: 'নতুন জন্ম নিবন্ধন আবেদন ফরম', path: '/forms/birth-registration-new/' },
                { label: 'নিকাহনামা ও বিবাহ সনদ ফরম', path: '/forms/?cat=marriage-family-law' },
                { label: 'ছবি রিসাইজ ও কমপ্রেস টুল', path: '/images/resize-image/' },
                { label: 'পিডিএফ মার্জ টুল (Merge PDF)', path: '/pdf/merge-pdf/' },
              ].map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.path);
                    }}
                    className="flex items-center justify-between gap-2 py-1.5 text-[#334155] hover:text-[#4F46E5] font-medium transition-colors"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </article>
  );
}
