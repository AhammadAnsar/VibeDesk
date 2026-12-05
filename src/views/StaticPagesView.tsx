import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, Mail, ArrowLeft } from 'lucide-react';
import {
  getPrivacyPreferences,
  savePrivacyPreferences,
  clearLocalToolHistory,
} from '../utils/localUsage';
import {
  GA4_MEASUREMENT_ID,
  GA4_PROPERTY_ID,
  GA4_STREAM_ID,
  GTM_CONTAINER_ID,
  VIBEDESK_ICON_PATH,
} from '../utils/analytics';
import { getFeaturedSiteLinks } from '../data/internalLinkGraph';
import { useSiteLocale } from '../context/LocaleContext';

interface StaticPagesViewProps {
  page: 'about' | 'contact' | 'privacy' | 'cookies' | 'terms' | '404';
  onNavigate: (path: string) => void;
}

const POLICY_LINKS: Array<{
  page: StaticPagesViewProps['page'];
  labelEn: string;
  labelBn: string;
  path: string;
}> = [
  { page: 'about', labelEn: 'About VibeDesk', labelBn: 'আমাদের সম্পর্কে', path: '/about/' },
  { page: 'contact', labelEn: 'Contact', labelBn: 'যোগাযোগ', path: '/contact/' },
  { page: 'privacy', labelEn: 'Privacy Policy', labelBn: 'গোপনীয়তা নীতি', path: '/privacy/' },
  { page: 'cookies', labelEn: 'Cookie Preferences', labelBn: 'কুকি পছন্দ', path: '/cookies/' },
  { page: 'terms', labelEn: 'Terms of Use', labelBn: 'ব্যবহারের শর্তাবলি', path: '/terms/' },
];

function StaticInternalLinksFooter({
  currentPage,
  onNavigate,
}: {
  currentPage: StaticPagesViewProps['page'];
  onNavigate: (path: string) => void;
}) {
  const { locale } = useSiteLocale();
  const bn = locale === 'bn';
  const featured = getFeaturedSiteLinks();
  return (
    <section
      aria-label={bn ? 'VibeDesk-এর অন্যান্য বিভাগ' : 'Explore VibeDesk'}
      className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-5 sm:p-6 space-y-4 mt-6 text-left"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-[#182B29]">
          {bn ? 'অন্যান্য ওয়ার্কস্পেস দেখুন' : 'Explore VibeDesk workspaces'}
        </h2>
        <div className="flex flex-wrap items-center gap-3 text-sm text-[#435652]">
          {POLICY_LINKS.filter((item) => item.page !== currentPage).map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.path);
              }}
              className="hover:text-[#075F53] hover:underline underline-offset-2 transition-colors font-medium"
            >
              {bn ? item.labelBn : item.labelEn}
            </a>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {featured.map((link) => {
          const bnMap: Record<string, { label: string; sublabel: string }> = {
            '/tools/': { label: 'সকল ব্রাউজার টুলস', sublabel: 'পিডিএফ, ছবি, হিসাব ও কনভার্টার' },
            '/forms/': { label: 'দেশভিত্তিক সরকারি ফরম', sublabel: '৭৩টি পূরণযোগ্য সরকারি ফরম' },
            '/forms/bangladesh/': { label: 'বাংলাদেশ সরকারি ফরম পূরণ', sublabel: '৭৩টি পূরণযোগ্য সরকারি ফরম' },
            '/forms/?cat=marriage-family-law': { label: 'নিকাহনামা ও বিবাহ ফরম', sublabel: 'ফরম ১৬০১, ফরম ঘ ১, ফরম ছ ১' },
            '/calculators/salary-calculator/': { label: 'জাতীয় বেতন স্কেল ২০২৬', sublabel: 'সরকারি ও এমপিও বেতন হিসাব' },
            '/calculators/age-calculator/': { label: 'বয়স ক্যালকুলেটর', sublabel: 'চাকরির বয়সসীমা ও সঠিক বয়স' },
            '/pdf/merge-pdf/': { label: 'পিডিএফ একত্র করুন', sublabel: 'ব্রাউজারে একাধিক পিডিএফ জুড়ুন' },
          };
          const localized = bn ? bnMap[link.path] : undefined;
          return (
            <a
              key={link.path}
              href={link.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(link.path);
              }}
              className="group p-3.5 rounded-xl border border-[#E3EAE8] hover:border-[#075F53] bg-[#F5F7F6] hover:bg-[#FFFFFF] transition-colors"
            >
              <div className="text-sm font-semibold text-[#182B29] group-hover:text-[#075F53]">
                {localized ? localized.label : link.label}
              </div>
              {(localized?.sublabel || link.sublabel) && (
                <div className="text-xs text-[#435652] mt-0.5">
                  {localized ? localized.sublabel : link.sublabel}
                </div>
              )}
            </a>
          );
        })}
      </div>
    </section>
  );
}

export function StaticPagesView({ page, onNavigate }: StaticPagesViewProps) {
  const { locale } = useSiteLocale();
  const bn = locale === 'bn';
  const [prefs, setPrefs] = useState(() => getPrivacyPreferences());
  const [savedNotice, setSavedNotice] = useState(false);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactTopic, setContactTopic] = useState('Tool Feedback');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  if (page === 'about') {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-3">
            <img
              src={VIBEDESK_ICON_PATH}
              alt="VibeDesk logo"
              width={36}
              height={36}
              className="w-9 h-9 object-contain shrink-0"
            />
            <div>
              <h1 className="font-display text-3xl font-bold text-[#0F172A]">About VibeDesk</h1>
              <p className="text-xs text-[#64748B]">
                Independent Browser Utility &amp; Official Document Workspace · Published by SoftDows
              </p>
            </div>
          </div>

          <p className="text-base font-medium text-[#0F172A] leading-relaxed">
            VibeDesk (<span className="font-mono">vibedesk.si</span>) is an independent web utility and document workspace published by SoftDows to make everyday PDF work, image preparation, practical calculations, and public form filling straightforward, accurate, and genuinely private.
          </p>

          <p className="text-sm text-[#475569] leading-relaxed">
            Most people only need thirty seconds to merge two PDF attachments, shrink a passport photo below an upload limit, verify a salary fixation breakdown, or fill out an official scholarship or municipal application form. Yet too many websites force visitors through slow upload queues, daily file limits, intrusive watermarks, or forced sign-ups. We built VibeDesk around a simpler rule: open the page, complete the task in your browser, and keep your documents on your own device.
          </p>

          <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              How Our Local Browser Processing Works
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              Instead of uploading files to a remote server, VibeDesk executes PDF merging and splitting, image compression and resizing, cryptographic checksums, and vector A4 document rendering directly inside your browser tab using standard WebAssembly modules, HTML5 Canvas, and the Web Crypto API. On both desktop computers and Android smartphones, your personal files stay in your own device memory.
            </p>
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Gazette Verification, Circular Updates &amp; Regional Forms
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              English serves as the primary interface language across VibeDesk for our PDF, image, converter, developer, and financial tools. Alongside those global utilities, our regional public-service section provides salary calculators and interactive official form templates covering Bangladesh circulars—including the National Pay Scale Gazette (S.R.O. No. 347-Law/2026), DSHE MPO allowance rules, PMEAT HSP-MIS Upobritti, BDRIS birth registration, EC voter migration, DIP passport applications, BRTA, and BERC tariff structures.
            </p>
            <p className="text-sm text-[#475569] leading-relaxed">
              Before any calculator formula or official form layout goes live, our engineering and editorial team cross-checks official ministry circulars and tests exported A4 print alignment. When a ministry or directorate revises rates or form fields, we update the schema and worked examples so citizens, students, and educators can check reliable figures and print clean paperwork.
            </p>
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Independence &amp; Publisher Ownership
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              VibeDesk is maintained by the product engineering and editorial team at{' '}
              <a
                href="https://softdows.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#075F53] font-medium hover:underline"
              >
                SoftDows
              </a>
              . VibeDesk is an independent software publisher and is not affiliated with, endorsed by, or an official portal of the Government of Bangladesh or any government agency. Always submit completed forms and verify final eligibility through your school, office, or the respective issuing authority.
            </p>
          </div>
        </div>
        <StaticInternalLinksFooter currentPage="about" onNavigate={onNavigate} />
      </div>
    );
  }

  if (page === 'contact') {
    const handleContactSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setContactError(null);
      if (!contactName.trim() || !contactEmail.includes('@') || !contactMessage.trim()) {
        setContactError('Please enter your name, a valid email address, and a message.');
        return;
      }
      setContactSubmitted(true);
    };

    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#075F53]/10 text-[#075F53] flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#0F172A]">Contact VibeDesk</h1>
              <p className="text-xs text-[#64748B]">
                Report a bug, submit a Gazette or circular update, or send a privacy inquiry.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#475569] space-y-1.5">
            <div>
              <strong className="text-[#0F172A]">Direct Editorial &amp; Support Email:</strong>{' '}
              <a href="mailto:contact@vibedesk.si" className="font-mono text-[#075F53] hover:underline">
                contact@vibedesk.si
              </a>
            </div>
            <div>
              <strong className="text-[#0F172A]">Publisher:</strong> SoftDows (softdows.com) · Typical response time: 1–2 business days.
            </div>
            <div className="text-[#64748B] pt-1">
              For Gazette or official form corrections, please include the tool/form URL and the circular reference number so our editorial team can review and update it promptly. For privacy, GDPR, or advertising questions, select the Privacy topic below.
            </div>
          </div>

          {contactSubmitted ? (
            <div className="p-6 rounded-xl bg-[#059669]/5 border border-[#059669]/25 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#059669]">
                <CheckCircle2 className="w-5 h-5" />
                <span>Message Prepared</span>
              </div>
              <p className="text-xs text-[#475569] leading-relaxed">
                Thank you, {contactName}. Because VibeDesk operates without storing visitor inquiries on third-party form servers, you can send your prepared message directly using your email client to{' '}
                <a
                  href={`mailto:contact@vibedesk.si?subject=${encodeURIComponent(
                    `[VibeDesk] ${contactTopic}`
                  )}&body=${encodeURIComponent(
                    `From: ${contactName} (${contactEmail})\n\n${contactMessage}`
                  )}`}
                  className="font-mono font-semibold text-[#075F53] underline"
                >
                  contact@vibedesk.si
                </a>
                .
              </p>
              <button
                type="button"
                onClick={() => {
                  setContactSubmitted(false);
                  setContactMessage('');
                }}
                className="px-4 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#E2E8F0] rounded-lg"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              {contactError && (
                <div className="p-3 rounded-lg bg-[#DC2626]/5 border border-[#DC2626]/20 text-xs text-[#DC2626]">
                  {contactError}
                </div>
              )}
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="contact-topic" className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Subject
                </label>
                <select
                  id="contact-topic"
                  value={contactTopic}
                  onChange={(e) => setContactTopic(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
                >
                  <option value="Tool Feedback">Tool Feedback</option>
                  <option value="Gazette or Form Circular Update">Gazette or Form Circular Update</option>
                  <option value="Bug or Browser Issue">Bug or Browser Issue</option>
                  <option value="Privacy, Data Rights or Advertising">Privacy, Data Rights or Advertising</option>
                  <option value="General Inquiry">General Inquiry</option>
                </select>
              </div>
              <div>
                <label htmlFor="contact-msg" className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Message
                </label>
                <textarea
                  id="contact-msg"
                  rows={4}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  className="w-full p-3.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#075F53] hover:bg-[#054A41] rounded-xl transition-colors"
              >
                Prepare Message
              </button>
            </form>
          )}
        </div>
        <StaticInternalLinksFooter currentPage="contact" onNavigate={onNavigate} />
      </div>
    );
  }

  if (page === 'privacy') {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-[#059669]">
              <ShieldCheck className="w-4 h-4" />
              <span>Local Browser Processing &amp; Transparent Privacy Policy</span>
            </div>
            <span className="text-xs text-[#64748B] font-mono">Last Updated: December 2026</span>
          </div>

          <h1 className="font-display text-3xl font-bold text-[#0F172A]">Privacy Policy</h1>

          <div className="space-y-4 text-sm text-[#475569] leading-relaxed">
            <p>
              This Privacy Policy explains how VibeDesk (<span className="font-mono text-xs text-[#0F172A]">https://vibedesk.si</span>), published and operated by SoftDows, handles information when you visit our website or use our browser utilities, calculators, official form fillers, and editorial guides.
            </p>

            <p>
              <strong className="text-[#0F172A]">1. Local File &amp; Form Processing Boundary:</strong> When you open PDF documents, photos, spreadsheets, or complete official application forms (including NID, birth certificate, banking, salary, or scholarship details) on VibeDesk, processing takes place strictly inside your web browser memory. Your files and form entries are never uploaded to VibeDesk or SoftDows servers.
            </p>

            <p>
              <strong className="text-[#0F172A]">2. Zero Server Retention &amp; Browser Draft Storage:</strong> VibeDesk does not store, log, or read the contents or filenames of documents you process. In our Form Filler tools, optional draft auto-save uses your browser&apos;s own <code className="font-mono text-xs">localStorage</code> so you do not lose entries on an accidental refresh. You can erase saved drafts at any time using the form&apos;s Clear button or your browser settings.
            </p>

            <p>
              <strong className="text-[#0F172A]">3. Optional Anonymous Tool Usage History:</strong> To power the &ldquo;Your Frequently Used Tools&rdquo; section on the homepage, VibeDesk optionally records only anonymous tool identifiers (such as <code className="font-mono text-xs">merge-pdf</code>) and visit counts in your browser&apos;s <code className="font-mono text-xs">localStorage</code>. This information never leaves your device and can be cleared or disabled anytime on our Cookie Preferences page.
            </p>

            <p>
              <strong className="text-[#0F172A]">4. Google Analytics 4 &amp; Google Tag Manager:</strong> To understand aggregate traffic, browser compatibility, and which guides or tools readers find most useful, VibeDesk uses Google Tag Manager (<code className="font-mono text-xs">{GTM_CONTAINER_ID}</code>) and Google Analytics 4 (Measurement ID <code className="font-mono text-xs">{GA4_MEASUREMENT_ID}</code>, Stream ID <code className="font-mono text-xs">{GA4_STREAM_ID}</code>, Property ID <code className="font-mono text-xs">{GA4_PROPERTY_ID}</code>). Analytics measures page paths, page titles, and general browser/device statistics—never your files, form fields, or salary calculator inputs.
            </p>

            <p>
              <strong className="text-[#0F172A]">5. Google AdSense &amp; Advertising Cookies Disclosure:</strong> VibeDesk uses Google AdSense to display non-intrusive advertisements so that all tools, calculators, and form downloads remain free to use.
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
              <li>
                Third-party vendors, including Google, use cookies to serve ads based on a visitor&apos;s prior visits to VibeDesk or other websites on the internet.
              </li>
              <li>
                Google&apos;s use of advertising cookies enables Google and its partners to serve relevant ads to visitors based on their visit to this site and/or other websites on the Internet. Where personalized advertising is declined, non-personalized contextual ads may still be served without relying on behavioral tracking profiles.
              </li>
              <li>
                You can review Google&apos;s partner data practices at{' '}
                <a
                  href="https://policies.google.com/technologies/partner-sites"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#075F53] underline"
                >
                  How Google uses information from sites that use our services
                </a>
                , or opt out of personalized advertising anytime through{' '}
                <a
                  href="https://www.google.com/settings/ads"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#075F53] underline"
                >
                  Google Ads Settings
                </a>{' '}
                and{' '}
                <a
                  href="https://www.aboutads.info/choices/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#075F53] underline"
                >
                  www.aboutads.info
                </a>
                .
              </li>
              <li>
                You can also control advertising consent directly on our{' '}
                <a
                  href="/cookies/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/cookies/');
                  }}
                  className="text-[#075F53] underline"
                >
                  Cookie Preferences
                </a>{' '}
                page, which updates Google Consent Mode signals in your browser.
              </li>
            </ul>

            <p>
              <strong className="text-[#0F172A]">6. Data Retention &amp; Your Choices:</strong> VibeDesk maintains no user accounts or server-side personal databases. Local form drafts and tool history remain solely in your device&apos;s browser storage until you clear them. Aggregate analytics data is governed by standard Google Analytics retention settings.
            </p>

            <p>
              <strong className="text-[#0F172A]">7. Children&apos;s Privacy:</strong> VibeDesk is a general-audience document, calculation, and educational reference platform and does not knowingly collect personal data from children under 13 (or the applicable age of digital consent in your jurisdiction). Because file processing and scholarship form previews operate locally without accounts or uploads, students and parents retain full control on their own device.
            </p>

            <p>
              <strong className="text-[#0F172A]">8. Policy Updates &amp; Contact:</strong> We may revise this Privacy Policy when regulations or site capabilities evolve; the updated date at the top of this page reflects the latest revision. For privacy questions or requests under GDPR, CCPA, or local privacy laws, email <span className="font-mono text-xs text-[#0F172A]">contact@vibedesk.si</span>.
            </p>
          </div>
        </div>
        <StaticInternalLinksFooter currentPage="privacy" onNavigate={onNavigate} />
      </div>
    );
  }

  if (page === 'cookies') {
    const handleSavePrefs = () => {
      const updated = savePrivacyPreferences(prefs);
      setPrefs(updated);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    };

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-10 space-y-6">
          <h1 className="font-display text-3xl font-bold text-[#0F172A]">
            Cookie &amp; Local Storage Preferences
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed">
            Control how VibeDesk stores optional data in your browser and update your consent preferences for Google AdSense advertising cookies. Saving your settings updates both local storage preferences and browser consent signals.
          </p>

          <div className="space-y-4 pt-2">
            <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-start justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Essential Local Tool &amp; Form Execution
                </h2>
                <p className="text-xs text-[#64748B] mt-1">
                  Required for in-browser PDF, image, calculator, and form-draft saving in localStorage. Does not transmit personal files over the network.
                </p>
              </div>
              <span className="text-xs font-mono text-[#059669] font-semibold shrink-0">
                Always Active
              </span>
            </div>

            <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white flex items-start justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Anonymous Frequently Used Tools History (localStorage)
                </h2>
                <p className="text-xs text-[#64748B] mt-1">
                  Remembers which utilities you open most often on this device. Never stores filenames, calculator inputs, or file data.
                </p>
              </div>
              <input
                type="checkbox"
                aria-label="Enable anonymous local tool history"
                checked={prefs.localHistoryEnabled}
                onChange={(e) =>
                  setPrefs((prev) => ({ ...prev, localHistoryEnabled: e.target.checked }))
                }
                className="w-5 h-5 accent-[#075F53] rounded mt-1"
              />
            </div>

            <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white flex items-start justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Advertising &amp; Personalization Cookies (Google AdSense)
                </h2>
                <p className="text-xs text-[#64748B] mt-1">
                  Manages consent for Google AdSense advertising cookies and personalized ad delivery (<code className="font-mono text-[11px]">ad_storage</code>, <code className="font-mono text-[11px]">ad_user_data</code>, <code className="font-mono text-[11px]">ad_personalization</code>). Turning this off disables ad personalization cookies in your browser session.
                </p>
              </div>
              <input
                type="checkbox"
                aria-label="Enable advertising consent"
                checked={prefs.advertisingConsent}
                onChange={(e) =>
                  setPrefs((prev) => ({ ...prev, advertisingConsent: e.target.checked }))
                }
                className="w-5 h-5 accent-[#075F53] rounded mt-1"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => {
                clearLocalToolHistory();
                setSavedNotice(true);
                setTimeout(() => setSavedNotice(false), 2500);
              }}
              className="px-4 py-2 text-xs font-semibold text-[#DC2626] bg-[#DC2626]/5 hover:bg-[#DC2626]/10 border border-[#DC2626]/20 rounded-lg"
            >
              Clear Local Usage History Now
            </button>

            <button
              type="button"
              onClick={handleSavePrefs}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-[#075F53] hover:bg-[#054A41] rounded-lg"
            >
              Save Preferences
            </button>
          </div>

          {savedNotice && (
            <div className="text-xs font-semibold text-[#059669] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Your privacy and consent preferences have been saved locally.</span>
            </div>
          )}
        </div>
        <StaticInternalLinksFooter currentPage="cookies" onNavigate={onNavigate} />
      </div>
    );
  }

  if (page === 'terms') {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h1 className="font-display text-3xl font-bold text-[#0F172A]">Terms of Use</h1>
            <span className="text-xs text-[#64748B] font-mono">Effective: December 2026</span>
          </div>

          <div className="space-y-4 text-sm text-[#475569] leading-relaxed">
            <p>
              <strong className="text-[#0F172A]">1. Acceptance of Terms:</strong> By accessing VibeDesk (<span className="font-mono text-xs">https://vibedesk.si</span>), published by SoftDows, you agree to use our utilities, calculators, editorial guides, and official form fillers lawfully and in accordance with these Terms of Use.
            </p>
            <p>
              <strong className="text-[#0F172A]">2. Local Processing &amp; User Responsibility:</strong> Because document, image, form, and data transformations run locally inside your web browser, you retain full ownership and responsibility for the files and entries you process. Always maintain backups of original documents before compressing, splitting, or editing them.
            </p>
            <p>
              <strong className="text-[#0F172A]">3. Official Public Forms &amp; Gazette Calculators Disclaimer:</strong> VibeDesk provides interactive browser form fillers, print-ready A4 PDFs, and Gazette-referenced calculators (including S.R.O. No. 347-Law/2026 Pay Scale, MPO allowance tables, PMEAT HSP-MIS Upobritti, BDRIS, EC, and DIP templates) for public convenience based on publicly available circulars. VibeDesk is an independent software platform—not a government ministry or issuing authority. Printed forms and Salary Cards are informational calculation summaries and not official government declarations; always confirm final figures and document requirements with your institution or issuing office.
            </p>
            <p>
              <strong className="text-[#0F172A]">4. Acceptable Use &amp; Automated Access:</strong> You agree not to abuse VibeDesk through automated bulk scraping, denial-of-service traffic, redistribution of compiled templates under misleading official branding, or attempts to interfere with advertising or security headers.
            </p>
            <p>
              <strong className="text-[#0F172A]">5. Intellectual Property:</strong> Original source code, interface design, editorial guides, and custom schemas on VibeDesk belong to SoftDows. Public statutory form structures remain governed by their respective issuing authorities.
            </p>
            <p>
              <strong className="text-[#0F172A]">6. No Professional Advice &amp; Limitation of Liability:</strong> All tools, calculators, and articles are provided &ldquo;as is&rdquo; for general informational and productivity purposes and do not constitute certified legal, financial, tax, or HR advice. To the fullest extent permitted by law, VibeDesk and SoftDows are not liable for indirect or consequential damages arising from reliance on calculated estimates or unverified submissions.
            </p>
            <p>
              <strong className="text-[#0F172A]">7. Updates to These Terms:</strong> We may update these Terms of Use periodically when adding new capabilities or responding to regulatory updates. Continued use of the website after updates constitutes acceptance of the revised terms.
            </p>
          </div>
        </div>
        <StaticInternalLinksFooter currentPage="terms" onNavigate={onNavigate} />
      </div>
    );
  }

  // 404 Page
  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-16 text-center">
      <div className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-8 sm:p-10 space-y-4">
        <span className={`text-xs font-semibold text-[#075F53] tabular-nums ${bn ? '' : 'font-mono'}`}>
          {bn ? '৪০৪ · পাতা পাওয়া যায়নি' : '404 · Page Not Found'}
        </span>
        <h1 className="text-2xl font-bold text-[#182B29]">
          {bn ? 'এই টুল বা পাতাটি খুঁজে পাওয়া যায়নি' : "We couldn't find that tool or page"}
        </h1>
        <p className="text-base text-[#435652]">
          {bn
            ? 'আপনার খোঁজা পাতাটি সরানো হয়ে থাকতে পারে অথবা ক্যাটালগে নেই।'
            : 'The tool or form you requested may have moved or is not part of the published catalogue.'}
        </p>
        <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-lg min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{bn ? 'হোমে ফিরে যান' : 'Back to VibeDesk Home'}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/forms/')}
            className="px-4 py-2.5 text-sm font-semibold text-[#182B29] bg-[#F5F7F6] hover:bg-[#EDF5F3] border border-[#C7D3D0] rounded-lg min-h-[44px]"
          >
            {bn ? 'সরকারি ফরম দেখুন' : 'Browse Forms'}
          </button>
        </div>
      </div>
      <div className="max-w-3xl mx-auto">
        <StaticInternalLinksFooter currentPage="404" onNavigate={onNavigate} />
      </div>
    </div>
  );
}
