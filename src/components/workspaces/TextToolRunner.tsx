import React, { useState } from 'react';
import {
  Copy,
  Check,
  Download,
  CheckCircle2,
  AlertCircle,
  ArrowLeftRight,
} from 'lucide-react';
import { ToolDefinition } from '../../data/toolRegistry';
import { useSiteLocale } from '../../context/LocaleContext';
import {
  computeLineDiff,
  formatAndValidateJson,
  analyzeTextMetrics,
  convertTextCase,
  CaseConversionMode,
  processTextLines,
} from '../../utils/toolLogic';
import {
  convertUnicodeToBijoy,
  convertBijoyToUnicode,
  numberToWordsBn,
  numberToWordsEn,
  toBanglaDigits,
} from '../../utils/banglaAndPolicyLogic';

interface TextToolRunnerProps {
  tool: ToolDefinition;
}

export function TextToolRunner({ tool }: TextToolRunnerProps) {
  const { locale } = useSiteLocale();
  const bn = locale === 'bn';
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // 1. Text Compare state
  const [leftText, setLeftText] = useState(
    'server {\n  listen 80;\n  server_name vibedesk.si;\n  root /var/www/html;\n  index index.html;\n}'
  );
  const [rightText, setRightText] = useState(
    'server {\n  listen 443 ssl http2;\n  server_name vibedesk.si www.vibedesk.si;\n  root /var/www/public;\n  index index.html;\n}'
  );
  const [onlyShowChanges, setOnlyShowChanges] = useState(false);

  // 2. JSON Formatter state
  const [jsonInput, setJsonInput] = useState(
    '{"brand":"VibeDesk","domain":"https://vibedesk.si","localOnly":true,"categories":["PDF","Images","Calculators","Converters"]}'
  );
  const [jsonIndent, setJsonIndent] = useState<number | 'minify'>(2);

  // 3. Word Counter state
  const [proseInput, setProseInput] = useState(
    'VibeDesk runs everyday PDF, image, form, and calculator utilities directly in your browser without uploading files to remote servers.'
  );

  // 4. Case & Line Cleaner state
  const [caseInput, setCaseInput] = useState(
    'Merge PDF Document\nCompress Image File\nMerge PDF Document\nPercentage Calculator\nUnit Converter\nCompress Image File'
  );
  const [removeDups, setRemoveDups] = useState(true);
  const [caseSensitiveDups, setCaseSensitiveDups] = useState(true);
  const [trimWhitespace, setTrimWhitespace] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [sortMode, setSortMode] = useState<'none' | 'asc' | 'desc' | 'length-asc' | 'reverse'>(
    'none'
  );

  // 5. Bijoy ⇄ Unicode & Bangla Taka Words state
  const [banglaTab, setBanglaTab] = useState<'uni-to-bijoy' | 'bijoy-to-uni' | 'taka-words'>(
    'uni-to-bijoy'
  );
  const [banglaInput, setBanglaInput] = useState(
    'আমার সোনার বাংলা, আমি তোমায় ভালোবাসি। ২০২৬ সালে বাংলাদেশের সরকারি ও দাপ্তরিক ফরম পূরণ করুন।'
  );
  const [takaAmountInput, setTakaAmountInput] = useState<string>('125500');

  const copyToClipboard = (val: string, key = 'main') => {
    navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  if (tool.id === 'text-compare') {
    const diffResult = computeLineDiff(leftText, rightText);
    const visibleDiffs = onlyShowChanges
      ? diffResult.diffs.filter((d) => d.type !== 'same')
      : diffResult.diffs;

    return (
      <div className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-5 sm:p-7 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="diff-left" className="block text-sm font-semibold text-[#182B29] mb-1.5">
              {bn ? 'মূল লেখা / কোড' : 'Original text / code'}
            </label>
            <textarea
              id="diff-left"
              rows={8}
              value={leftText}
              onChange={(e) => setLeftText(e.target.value)}
              className="w-full p-3.5 text-sm font-mono bg-[#F5F7F6] border border-[#C7D3D0] rounded-xl text-[#182B29]"
            />
          </div>
          <div>
            <label htmlFor="diff-right" className="block text-sm font-semibold text-[#182B29] mb-1.5">
              {bn ? 'পরিবর্তিত লেখা / কোড' : 'Modified text / code'}
            </label>
            <textarea
              id="diff-right"
              rows={8}
              value={rightText}
              onChange={(e) => setRightText(e.target.value)}
              className="w-full p-3.5 text-sm font-mono bg-[#F5F7F6] border border-[#C7D3D0] rounded-xl text-[#182B29]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E3EAE8]">
          <div className="flex items-center gap-4 text-sm font-mono tabular-nums">
            <span className="font-semibold text-[#075F53]">
              +{diffResult.addedCount} {bn ? 'যোগ হয়েছে' : 'added'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#9D3028]">
              -{diffResult.removedCount} {bn ? 'বাদ পড়েছে' : 'removed'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#435652]">
              {diffResult.unchangedCount} {bn ? 'অপরিবর্তিত' : 'unchanged'}
            </span>
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-[#182B29] cursor-pointer min-h-[40px]">
            <input
              type="checkbox"
              checked={onlyShowChanges}
              onChange={(e) => setOnlyShowChanges(e.target.checked)}
              className="w-4 h-4 accent-[#075F53] rounded"
            />
            <span>{bn ? 'শুধু পরিবর্তিত লাইন দেখুন' : 'Only show modified lines'}</span>
          </label>
        </div>

        <div className="border border-[#C7D3D0] rounded-xl overflow-hidden bg-[#F5F7F6] font-mono text-xs sm:text-sm">
          {visibleDiffs.length === 0 ? (
            <div className="p-6 text-center text-[#435652]">
              {bn ? 'কোনো পার্থক্য পাওয়া যায়নি।' : 'No differences found.'}
            </div>
          ) : (
            <div className="divide-y divide-[#E3EAE8] max-h-[420px] overflow-y-auto">
              {visibleDiffs.map((line, idx) => (
                <div
                  key={idx}
                  className={`flex items-start px-3 py-1.5 ${
                    line.type === 'added'
                      ? 'bg-[#EDF5F3] text-[#075F53]'
                      : line.type === 'removed'
                      ? 'bg-[#FDF2F1] text-[#9D3028]'
                      : 'bg-[#FFFFFF] text-[#182B29]'
                  }`}
                >
                  <span className="w-8 shrink-0 text-[#435652] select-none tabular-nums">
                    {line.leftLineNumber ?? ''}
                  </span>
                  <span className="w-8 shrink-0 text-[#435652] select-none tabular-nums">
                    {line.rightLineNumber ?? ''}
                  </span>
                  <span className="w-5 shrink-0 font-bold select-none">
                    {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                  </span>
                  <span className="whitespace-pre-wrap break-all">{line.text || ' '}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (tool.id === 'json-formatter-validator') {
    const res = formatAndValidateJson(jsonInput, jsonIndent);

    const handleDownloadJson = () => {
      if (!res.valid) return;
      const blob = new Blob([res.formatted], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'vibedesk-formatted.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 500);
    };

    return (
      <div className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 2, labelEn: '2 Spaces', labelBn: '২ স্পেস' },
                { id: 4, labelEn: '4 Spaces', labelBn: '৪ স্পেস' },
                { id: 'minify', labelEn: 'Minify', labelBn: 'মিনিফাই' },
              ] as const
            ).map((opt) => (
              <button
                key={String(opt.id)}
                type="button"
                onClick={() => setJsonIndent(opt.id)}
                aria-pressed={jsonIndent === opt.id}
                className={`px-3.5 py-2 text-sm font-semibold rounded-lg border min-h-[42px] ${
                  jsonIndent === opt.id
                    ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                    : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0] hover:bg-[#F5F7F6]'
                }`}
              >
                {bn ? opt.labelBn : opt.labelEn}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => copyToClipboard(res.formatted, 'json')}
              disabled={!res.valid}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold bg-[#FFFFFF] hover:bg-[#EDF5F3] border border-[#C7D3D0] text-[#182B29] rounded-lg min-h-[42px] disabled:opacity-40"
            >
              {copiedKey === 'json' ? (
                <Check className="w-4 h-4 text-[#075F53]" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4 text-[#075F53]" aria-hidden="true" />
              )}
              <span>
                {copiedKey === 'json'
                  ? bn
                    ? 'কপি হয়েছে'
                    : 'Copied'
                  : bn
                  ? 'JSON কপি করুন'
                  : 'Copy JSON'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              disabled={!res.valid}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-lg min-h-[42px] disabled:opacity-40"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{bn ? '.JSON ডাউনলোড' : 'Download .JSON'}</span>
            </button>
          </div>
        </div>

        <div
          aria-live="polite"
          className={`flex items-center justify-between px-4 py-3 rounded-xl border text-sm ${
            res.valid
              ? 'bg-[#EDF5F3] border-[#075F53]/35 text-[#075F53]'
              : 'bg-[#FDF2F1] border-[#9D3028]/35 text-[#9D3028]'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            {res.valid ? (
              <>
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>{bn ? 'সঠিক RFC-8259 JSON' : 'Valid RFC-8259 JSON'}</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-4 h-4" aria-hidden="true" />
                <span>
                  {bn ? 'সিনট্যাক্স ত্রুটি:' : 'Syntax error:'} {res.error}
                </span>
              </>
            )}
          </div>
          {res.valid && (
            <span className="font-mono tabular-nums text-[#182B29]">{res.sizeBytes} bytes</span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="json-raw-input" className="block text-sm font-semibold text-[#182B29] mb-1.5">
              {bn ? 'কাঁচা JSON ইনপুট' : 'Raw JSON input'}
            </label>
            <textarea
              id="json-raw-input"
              rows={12}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              className="w-full p-3.5 text-sm font-mono bg-[#F5F7F6] border border-[#C7D3D0] rounded-xl text-[#182B29]"
            />
          </div>
          <div>
            <label htmlFor="json-formatted-output" className="block text-sm font-semibold text-[#182B29] mb-1.5">
              {bn ? 'সাজানো আউটপুট' : 'Formatted output'}
            </label>
            <textarea
              id="json-formatted-output"
              rows={12}
              readOnly
              value={res.valid ? res.formatted : ''}
              placeholder={res.error || ''}
              className="w-full p-3.5 text-sm font-mono bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl text-[#182B29]"
            />
          </div>
        </div>
      </div>
    );
  }

  if (tool.id === 'word-character-counter') {
    const metrics = analyzeTextMetrics(proseInput);

    return (
      <div className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-5 sm:p-7 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: bn ? 'শব্দ' : 'Words', value: metrics.words },
            { label: bn ? 'অক্ষর' : 'Characters', value: metrics.characters },
            { label: bn ? 'স্পেস ছাড়া' : 'No spaces', value: metrics.charactersNoSpaces },
            { label: bn ? 'বাক্য' : 'Sentences', value: metrics.sentences },
            { label: bn ? 'অনুচ্ছেদ' : 'Paragraphs', value: metrics.paragraphs },
            {
              label: bn ? 'পড়ার সময়' : 'Reading time',
              value: bn ? `${toBanglaDigits(metrics.readingTimeMinutes)} মিনিট` : `${metrics.readingTimeMinutes} min`,
            },
          ].map((stat) => (
            <div key={stat.label} className="p-4 rounded-xl border border-[#E3EAE8] bg-[#F5F7F6]">
              <span className="text-xs font-medium text-[#435652]">{stat.label}</span>
              <div className="text-xl font-bold font-mono tabular-nums text-[#182B29] mt-1">
                {typeof stat.value === 'number' && bn ? toBanglaDigits(stat.value) : stat.value}
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="word-counter-textarea" className="text-sm font-semibold text-[#182B29]">
              {bn ? 'নিচে আপনার লেখা টাইপ বা পেস্ট করুন' : 'Type or paste your text below'}
            </label>
            <button
              type="button"
              onClick={() => setProseInput('')}
              className="text-sm font-semibold text-[#9D3028] hover:underline"
            >
              {bn ? 'মুছে ফেলুন' : 'Clear text'}
            </button>
          </div>
          <textarea
            id="word-counter-textarea"
            rows={10}
            value={proseInput}
            onChange={(e) => setProseInput(e.target.value)}
            placeholder={
              bn ? 'এখানে লেখা শুরু করুন বা পেস্ট করুন...' : 'Start typing or paste your text here...'
            }
            className="w-full p-4 text-base leading-relaxed bg-[#F5F7F6] border border-[#C7D3D0] rounded-xl text-[#182B29]"
          />
        </div>
      </div>
    );
  }

  if (tool.id === 'bijoy-unicode-converter') {
    const convertedText =
      banglaTab === 'uni-to-bijoy'
        ? convertUnicodeToBijoy(banglaInput)
        : banglaTab === 'bijoy-to-uni'
        ? convertBijoyToUnicode(banglaInput)
        : '';

    const normalizedAmount = Number(
      takaAmountInput.replace(/,/g, '').replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
    );
    const validAmount = Number.isFinite(normalizedAmount) ? normalizedAmount : 0;
    const bnTakaWords = numberToWordsBn(validAmount, true);
    const enTakaWords = numberToWordsEn(validAmount, true);
    const bnFormattedDigits = toBanglaDigits(
      validAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })
    );

    const handleSwapDirection = () => {
      if (banglaTab === 'uni-to-bijoy') {
        setBanglaInput(convertedText);
        setBanglaTab('bijoy-to-uni');
      } else if (banglaTab === 'bijoy-to-uni') {
        setBanglaInput(convertedText);
        setBanglaTab('uni-to-bijoy');
      }
    };

    return (
      <div className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3EAE8] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (banglaTab === 'bijoy-to-uni') {
                  setBanglaInput(convertBijoyToUnicode(banglaInput));
                }
                setBanglaTab('uni-to-bijoy');
              }}
              aria-pressed={banglaTab === 'uni-to-bijoy'}
              className={`px-4 py-2 text-sm font-semibold rounded-lg border min-h-[42px] transition-colors ${
                banglaTab === 'uni-to-bijoy'
                  ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                  : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0] hover:bg-[#F5F7F6]'
              }`}
            >
              {bn ? 'ইউনিকোড → বিজয় (ANSI)' : 'Unicode → Bijoy (ANSI)'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (banglaTab === 'uni-to-bijoy') {
                  setBanglaInput(convertUnicodeToBijoy(banglaInput));
                }
                setBanglaTab('bijoy-to-uni');
              }}
              aria-pressed={banglaTab === 'bijoy-to-uni'}
              className={`px-4 py-2 text-sm font-semibold rounded-lg border min-h-[42px] transition-colors ${
                banglaTab === 'bijoy-to-uni'
                  ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                  : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0] hover:bg-[#F5F7F6]'
              }`}
            >
              {bn ? 'বিজয় (ANSI) → ইউনিকোড' : 'Bijoy (ANSI) → Unicode'}
            </button>
            <button
              type="button"
              onClick={() => setBanglaTab('taka-words')}
              aria-pressed={banglaTab === 'taka-words'}
              className={`px-4 py-2 text-sm font-semibold rounded-lg border min-h-[42px] transition-colors ${
                banglaTab === 'taka-words'
                  ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                  : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0] hover:bg-[#F5F7F6]'
              }`}
            >
              {bn ? 'কথায় টাকা (অঙ্ক → কথা)' : 'Number to Taka words'}
            </button>
          </div>

          {banglaTab !== 'taka-words' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSwapDirection}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-[#182B29] bg-[#FFFFFF] hover:bg-[#EDF5F3] border border-[#C7D3D0] rounded-lg min-h-[40px]"
              >
                <ArrowLeftRight className="w-4 h-4 text-[#075F53]" aria-hidden="true" />
                <span>{bn ? 'অদলবদল করুন' : 'Swap'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setBanglaInput(
                    banglaTab === 'uni-to-bijoy'
                      ? 'আমার সোনার বাংলা, আমি তোমায় ভালোবাসি। ২০২৬'
                      : 'Avgvi †mvbvi evsjv, Avwg †Zvgvq fv‡jvevwm| 2026'
                  )
                }
                className="px-3 py-2 text-sm font-semibold text-[#075F53] hover:underline min-h-[40px]"
              >
                {bn ? 'নমুনা লেখা' : 'Sample'}
              </button>
            </div>
          )}
        </div>

        {banglaTab !== 'taka-words' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="bangla-src-input" className="text-sm font-semibold text-[#182B29]">
                  {banglaTab === 'uni-to-bijoy'
                    ? bn
                      ? 'ইউনিকোড বাংলা ইনপুট'
                      : 'Unicode Bengali input'
                    : bn
                    ? 'বিজয় ANSI ইনপুট (SutonnyMJ)'
                    : 'Bijoy ANSI input (SutonnyMJ)'}
                </label>
                {banglaInput && (
                  <button
                    type="button"
                    onClick={() => setBanglaInput('')}
                    className="text-sm font-semibold text-[#9D3028] hover:underline"
                  >
                    {bn ? 'মুছুন' : 'Clear'}
                  </button>
                )}
              </div>
              <textarea
                id="bangla-src-input"
                rows={9}
                value={banglaInput}
                onChange={(e) => setBanglaInput(e.target.value)}
                placeholder={
                  banglaTab === 'uni-to-bijoy'
                    ? 'ইউনিকোড বাংলা এখানে লিখুন বা পেস্ট করুন...'
                    : 'Paste Bijoy ANSI text here...'
                }
                className="w-full p-3.5 text-base bg-[#F5F7F6] border border-[#C7D3D0] rounded-xl leading-relaxed text-[#182B29]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="bangla-out-input" className="text-sm font-semibold text-[#182B29]">
                  {banglaTab === 'uni-to-bijoy'
                    ? bn
                      ? 'বিজয় ANSI আউটপুট (SutonnyMJ)'
                      : 'Bijoy ANSI output (for SutonnyMJ)'
                    : bn
                    ? 'ইউনিকোড বাংলা আউটপুট'
                    : 'Unicode Bengali output'}
                </label>
                <button
                  type="button"
                  onClick={() => copyToClipboard(convertedText, 'bijoy')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#075F53] hover:underline"
                >
                  {copiedKey === 'bijoy' ? (
                    <Check className="w-4 h-4 text-[#075F53]" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{copiedKey === 'bijoy' ? (bn ? 'কপি হয়েছে' : 'Copied') : bn ? 'কপি করুন' : 'Copy output'}</span>
                </button>
              </div>
              <textarea
                id="bangla-out-input"
                rows={9}
                readOnly
                value={convertedText}
                className="w-full p-3.5 text-base bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl leading-relaxed text-[#182B29]"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="max-w-md">
              <label htmlFor="taka-amount-input" className="block text-sm font-semibold text-[#182B29] mb-1.5">
                {bn ? 'টাকার পরিমাণ লিখুন (ইংরেজি বা বাংলা অঙ্কে)' : 'Enter amount in Taka'}
              </label>
              <input
                id="taka-amount-input"
                type="text"
                value={takaAmountInput}
                onChange={(e) => setTakaAmountInput(e.target.value)}
                placeholder="e.g. 125500"
                className="w-full px-3.5 py-2.5 text-base font-mono bg-[#F5F7F6] border border-[#C7D3D0] rounded-lg min-h-[46px]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl border border-[#075F53]/35 bg-[#EDF5F3] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#075F53]">
                    {bn ? 'বাংলায় কথায় টাকা' : 'Bangla Taka in words'}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(bnTakaWords, 'taka-bn')}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#075F53] hover:underline"
                  >
                    {copiedKey === 'taka-bn' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedKey === 'taka-bn' ? (bn ? 'কপি হয়েছে' : 'Copied') : bn ? 'কপি' : 'Copy'}</span>
                  </button>
                </div>
                <p className="text-lg font-bold text-[#182B29]">{bnTakaWords}</p>
                <p className="text-sm text-[#435652] tabular-nums">বাংলা অঙ্কে: ৳{bnFormattedDigits}</p>
              </div>

              <div className="p-5 rounded-xl border border-[#C7D3D0] bg-[#F5F7F6] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#435652]">
                    {bn ? 'ইংরেজিতে (লক্ষ/কোটি পদ্ধতি)' : 'English South-Asian lakh/crore words'}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(enTakaWords, 'taka-en')}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#075F53] hover:underline"
                  >
                    {copiedKey === 'taka-en' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedKey === 'taka-en' ? (bn ? 'কপি হয়েছে' : 'Copied') : bn ? 'কপি' : 'Copy'}</span>
                  </button>
                </div>
                <p className="text-lg font-bold text-[#182B29]">{enTakaWords}</p>
                <p className="text-sm text-[#435652] font-mono tabular-nums">
                  BDT {validAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Case Converter & Line Cleaner
  const lineProcessed = processTextLines(caseInput, {
    removeDuplicates: removeDups,
    caseSensitive: caseSensitiveDups,
    trimLines: trimWhitespace,
    removeEmptyLines: removeEmpty,
    sortMode,
  });

  const caseButtons: Array<{ mode: CaseConversionMode; label: string }> = [
    { mode: 'uppercase', label: 'UPPERCASE' },
    { mode: 'lowercase', label: 'lowercase' },
    { mode: 'titlecase', label: 'Title Case' },
    { mode: 'sentencecase', label: 'Sentence case' },
    { mode: 'camelcase', label: 'camelCase' },
    { mode: 'pascalcase', label: 'PascalCase' },
    { mode: 'snakecase', label: 'snake_case' },
    { mode: 'kebabcase', label: 'kebab-case' },
  ];

  return (
    <div className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-5 sm:p-7 space-y-6">
      <div className="space-y-2">
        <span className="block text-sm font-semibold text-[#182B29]">
          {bn ? 'তাৎক্ষণিক কেস রূপান্তর' : 'Case transformations'}
        </span>
        <div className="flex flex-wrap gap-2">
          {caseButtons.map((btn) => (
            <button
              key={btn.mode}
              type="button"
              onClick={() => setCaseInput(convertTextCase(caseInput, btn.mode))}
              className="px-3.5 py-2 text-sm font-semibold bg-[#F5F7F6] hover:bg-[#075F53] hover:text-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg transition-colors min-h-[40px]"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[#F5F7F6] border border-[#E3EAE8] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-[#182B29]">
          <label className="inline-flex items-center gap-2 cursor-pointer min-h-[36px]">
            <input
              type="checkbox"
              checked={removeDups}
              onChange={(e) => setRemoveDups(e.target.checked)}
              className="w-4 h-4 accent-[#075F53] rounded"
            />
            <span>{bn ? 'ডুপ্লিকেট লাইন বাদ দিন' : 'Remove duplicates'}</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer min-h-[36px]">
            <input
              type="checkbox"
              checked={caseSensitiveDups}
              onChange={(e) => setCaseSensitiveDups(e.target.checked)}
              className="w-4 h-4 accent-[#075F53] rounded"
            />
            <span>{bn ? 'বড়-ছোট অক্ষর আলাদা' : 'Case-sensitive'}</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer min-h-[36px]">
            <input
              type="checkbox"
              checked={trimWhitespace}
              onChange={(e) => setTrimWhitespace(e.target.checked)}
              className="w-4 h-4 accent-[#075F53] rounded"
            />
            <span>{bn ? 'বাড়তি স্পেস ছাঁটুন' : 'Trim whitespace'}</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer min-h-[36px]">
            <input
              type="checkbox"
              checked={removeEmpty}
              onChange={(e) => setRemoveEmpty(e.target.checked)}
              className="w-4 h-4 accent-[#075F53] rounded"
            />
            <span>{bn ? 'খালি লাইন বাদ দিন' : 'Remove empty lines'}</span>
          </label>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="line-sort-select" className="text-sm font-semibold text-[#435652]">
            {bn ? 'ক্রম:' : 'Sort:'}
          </label>
          <select
            id="line-sort-select"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as typeof sortMode)}
            className="px-3 py-2 text-sm bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[40px]"
          >
            <option value="none">{bn ? 'মূল ক্রম' : 'Original order'}</option>
            <option value="asc">{bn ? 'বর্ণানুক্রমিক (A → Z)' : 'Alphabetical (A → Z)'}</option>
            <option value="desc">{bn ? 'উল্টো বর্ণানুক্রম (Z → A)' : 'Alphabetical (Z → A)'}</option>
            <option value="length-asc">{bn ? 'দৈর্ঘ্য অনুযায়ী' : 'By line length'}</option>
            <option value="reverse">{bn ? 'উল্টো ক্রম' : 'Reverse order'}</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label htmlFor="case-line-input" className="block text-sm font-semibold text-[#182B29] mb-1.5">
            {bn
              ? `মূল লেখা (${toBanglaDigits(lineProcessed.originalCount)} লাইন)`
              : `Source text (${lineProcessed.originalCount} lines)`}
          </label>
          <textarea
            id="case-line-input"
            rows={9}
            value={caseInput}
            onChange={(e) => setCaseInput(e.target.value)}
            className="w-full p-3.5 text-sm font-mono bg-[#F5F7F6] border border-[#C7D3D0] rounded-xl text-[#182B29]"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="case-line-output" className="text-sm font-semibold text-[#182B29]">
              {bn
                ? `পরিচ্ছন্ন আউটপুট (${toBanglaDigits(lineProcessed.finalCount)} লাইন · ${toBanglaDigits(lineProcessed.removedCount)} বাদ)`
                : `Cleaned output (${lineProcessed.finalCount} lines · ${lineProcessed.removedCount} removed)`}
            </label>
            <button
              type="button"
              onClick={() => copyToClipboard(lineProcessed.output, 'clean')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#075F53] hover:underline"
            >
              {copiedKey === 'clean' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedKey === 'clean' ? (bn ? 'কপি হয়েছে' : 'Copied') : bn ? 'কপি করুন' : 'Copy output'}</span>
            </button>
          </div>
          <textarea
            id="case-line-output"
            rows={9}
            readOnly
            value={lineProcessed.output}
            className="w-full p-3.5 text-sm font-mono bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl text-[#182B29]"
          />
        </div>
      </div>
    </div>
  );
}
