import React, { useState } from 'react';
import { ArrowLeftRight, Copy, Check, Download } from 'lucide-react';
import { ToolDefinition } from '../../data/toolRegistry';
import { useSiteLocale } from '../../context/LocaleContext';
import {
  MEASUREMENT_UNITS,
  MeasurementCategory,
  convertMeasurement,
  csvToJson,
  jsonToCsv,
  encodeDecodeText,
} from '../../utils/toolLogic';

interface ConverterToolRunnerProps {
  tool: ToolDefinition;
}

export function ConverterToolRunner({ tool }: ConverterToolRunnerProps) {
  const { locale } = useSiteLocale();
  const bn = locale === 'bn';
  const [copied, setCopied] = useState(false);

  // 1. Measurement Converter state
  const [measureCat, setMeasureCat] = useState<MeasurementCategory>('length');
  const [inputVal, setInputVal] = useState<number>(10);
  const [fromUnit, setFromUnit] = useState<string>('km');
  const [toUnit, setToUnit] = useState<string>('mi');

  // 2. CSV <-> JSON state
  const [dataDirection, setDataDirection] = useState<'csv-to-json' | 'json-to-csv'>('csv-to-json');
  const [dataInput, setDataInput] = useState<string>(
    'id,product,category,price,inStock\n101,Mechanical Keyboard,Hardware,129.50,true\n102,USB-C Dock,Accessories,74.00,true\n103,Desk Mat,Workspace,28.00,false'
  );

  // 3. Base64 & URL state
  const [codecMode, setCodecMode] = useState<
    'base64-encode' | 'base64-decode' | 'url-encode' | 'url-decode'
  >('base64-encode');
  const [codecInput, setCodecInput] = useState<string>(
    'https://vibedesk.si/?workspace=local&mode=convert'
  );

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  if (tool.id === 'measurement-converter') {
    const units = MEASUREMENT_UNITS[measureCat];
    const safeFrom = units.some((u) => u.id === fromUnit) ? fromUnit : units[0].id;
    const safeTo = units.some((u) => u.id === toUnit) ? toUnit : units[1]?.id ?? units[0].id;
    const convertedVal = convertMeasurement(inputVal, measureCat, safeFrom, safeTo);

    const handleCategorySelect = (cat: MeasurementCategory) => {
      setMeasureCat(cat);
      const nextUnits = MEASUREMENT_UNITS[cat];
      setFromUnit(nextUnits[0].id);
      setToUnit(nextUnits[1]?.id ?? nextUnits[0].id);
    };

    const categories: Array<{ id: MeasurementCategory; labelEn: string; labelBn: string }> = [
      { id: 'length', labelEn: 'Length', labelBn: 'দৈর্ঘ্য' },
      { id: 'weight', labelEn: 'Weight & Mass', labelBn: 'ওজন ও ভর' },
      { id: 'temperature', labelEn: 'Temperature', labelBn: 'তাপমাত্রা' },
      { id: 'area', labelEn: 'Area', labelBn: 'ক্ষেত্রফল' },
      { id: 'storage', labelEn: 'Digital Storage', labelBn: 'ডেটা স্টোরেজ' },
      { id: 'speed', labelEn: 'Speed', labelBn: 'গতিবেগ' },
    ];

    const currentCat = categories.find((c) => c.id === measureCat);

    return (
      <div className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => handleCategorySelect(c.id)}
              aria-pressed={measureCat === c.id}
              className={`px-3.5 py-2 text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap min-h-[42px] ${
                measureCat === c.id
                  ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                  : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0] hover:bg-[#F5F7F6]'
              }`}
            >
              {bn ? c.labelBn : c.labelEn}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-7 gap-4 items-end p-5 rounded-xl bg-[#F5F7F6] border border-[#E3EAE8]">
          <div className="md:col-span-3 space-y-1.5">
            <label htmlFor="unit-input-val" className="block text-sm font-semibold text-[#182B29]">
              {bn ? 'মান ও প্রাথমিক একক' : 'From value & unit'}
            </label>
            <div className="flex gap-2">
              <input
                id="unit-input-val"
                type="number"
                step="any"
                value={inputVal}
                onChange={(e) => setInputVal(Number(e.target.value))}
                className="w-1/2 px-3.5 py-2.5 text-base font-mono tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[46px]"
              />
              <select
                value={safeFrom}
                onChange={(e) => setFromUnit(e.target.value)}
                aria-label={bn ? 'প্রাথমিক একক' : 'From unit'}
                className="w-1/2 px-3 py-2.5 text-sm bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[46px]"
              >
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => {
                setFromUnit(safeTo);
                setToUnit(safeFrom);
              }}
              aria-label={bn ? 'একক অদলবদল করুন' : 'Swap units'}
              className="w-11 h-11 inline-flex items-center justify-center bg-[#FFFFFF] hover:bg-[#EDF5F3] border border-[#C7D3D0] rounded-lg text-[#075F53]"
            >
              <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <span className="block text-sm font-semibold text-[#182B29]">
              {bn ? 'রূপান্তরিত ফল ও লক্ষ্য একক' : 'Converted result & target unit'}
            </span>
            <div className="flex gap-2">
              <div
                aria-live="polite"
                className="w-1/2 px-3.5 py-2.5 text-base font-bold font-mono tabular-nums bg-[#EDF5F3] border border-[#075F53]/40 text-[#075F53] rounded-lg flex items-center overflow-x-auto min-h-[46px]"
              >
                <span>{convertedVal}</span>
              </div>
              <select
                value={safeTo}
                onChange={(e) => setToUnit(e.target.value)}
                aria-label={bn ? 'লক্ষ্য একক' : 'To unit'}
                className="w-1/2 px-3 py-2.5 text-sm bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[46px]"
              >
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-[#182B29] mb-2.5">
            {bn
              ? `সকল সমতুল্য ${currentCat?.labelBn ?? ''} একক`
              : `All equivalent ${currentCat?.labelEn.toLowerCase() ?? ''} units`}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {units.map((u) => {
              const eqVal = convertMeasurement(inputVal, measureCat, safeFrom, u.id);
              return (
                <div
                  key={u.id}
                  className="p-3.5 rounded-xl border border-[#E3EAE8] bg-[#F5F7F6] flex flex-col justify-between"
                >
                  <span className="text-xs text-[#435652]">{u.label}</span>
                  <span className="text-base font-bold font-mono tabular-nums text-[#182B29] mt-1">
                    {eqVal} {u.symbol}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (tool.id === 'csv-json-converter') {
    const conversion =
      dataDirection === 'csv-to-json' ? csvToJson(dataInput) : jsonToCsv(dataInput);
    const outputText =
      dataDirection === 'csv-to-json'
        ? (conversion as ReturnType<typeof csvToJson>).json
        : (conversion as ReturnType<typeof jsonToCsv>).csv;

    const handleDownloadData = () => {
      if (!outputText) return;
      const ext = dataDirection === 'csv-to-json' ? 'json' : 'csv';
      const mime = dataDirection === 'csv-to-json' ? 'application/json' : 'text/csv';
      const blob = new Blob([outputText], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vibedesk-converted.${ext}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 500);
    };

    return (
      <div className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg border border-[#C7D3D0] overflow-hidden">
            <button
              type="button"
              onClick={() => {
                setDataDirection('csv-to-json');
                setDataInput(
                  'id,product,category,price,inStock\n101,Mechanical Keyboard,Hardware,129.50,true\n102,USB-C Dock,Accessories,74.00,true'
                );
              }}
              aria-pressed={dataDirection === 'csv-to-json'}
              className={`px-4 py-2 text-sm font-semibold min-h-[42px] ${
                dataDirection === 'csv-to-json'
                  ? 'bg-[#075F53] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#182B29] hover:bg-[#F5F7F6]'
              }`}
            >
              CSV → JSON
            </button>
            <button
              type="button"
              onClick={() => {
                setDataDirection('json-to-csv');
                setDataInput(
                  '[\n  {"id": 101, "product": "Mechanical Keyboard", "price": 129.5},\n  {"id": 102, "product": "USB-C Dock", "price": 74}\n]'
                );
              }}
              aria-pressed={dataDirection === 'json-to-csv'}
              className={`px-4 py-2 text-sm font-semibold border-l border-[#C7D3D0] min-h-[42px] ${
                dataDirection === 'json-to-csv'
                  ? 'bg-[#075F53] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#182B29] hover:bg-[#F5F7F6]'
              }`}
            >
              JSON → CSV
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => copyText(outputText)}
              disabled={!outputText}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold bg-[#FFFFFF] hover:bg-[#EDF5F3] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[42px] disabled:opacity-40"
            >
              {copied ? (
                <Check className="w-4 h-4 text-[#075F53]" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4 text-[#075F53]" aria-hidden="true" />
              )}
              <span>{copied ? (bn ? 'কপি হয়েছে' : 'Copied') : bn ? 'কপি করুন' : 'Copy output'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadData}
              disabled={!outputText}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-lg min-h-[42px] disabled:opacity-40"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>
                {bn
                  ? `${dataDirection === 'csv-to-json' ? '.JSON' : '.CSV'} ডাউনলোড`
                  : `Download ${dataDirection === 'csv-to-json' ? '.JSON' : '.CSV'}`}
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="csv-json-input" className="block text-sm font-semibold text-[#182B29] mb-1.5">
              {bn ? 'ইনপুট' : 'Input'} ({dataDirection === 'csv-to-json' ? 'CSV' : 'JSON'})
            </label>
            <textarea
              id="csv-json-input"
              rows={10}
              value={dataInput}
              onChange={(e) => setDataInput(e.target.value)}
              className="w-full p-3.5 text-sm font-mono bg-[#F5F7F6] border border-[#C7D3D0] rounded-xl text-[#182B29]"
            />
          </div>
          <div>
            <label htmlFor="csv-json-output" className="block text-sm font-semibold text-[#182B29] mb-1.5">
              {bn
                ? `রূপান্তরিত আউটপুট (${conversion.rowCount}টি রেকর্ড)`
                : `Converted output (${conversion.rowCount} records)`}
            </label>
            <textarea
              id="csv-json-output"
              rows={10}
              readOnly
              value={conversion.error ? `Error: ${conversion.error}` : outputText}
              className="w-full p-3.5 text-sm font-mono bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl text-[#182B29]"
            />
          </div>
        </div>
      </div>
    );
  }

  // Base64 & URL Encoder / Decoder
  const codecResult = encodeDecodeText(codecInput, codecMode);

  return (
    <div className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-5 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'base64-encode', labelEn: 'Base64 Encode', labelBn: 'Base64 এনকোড' },
              { id: 'base64-decode', labelEn: 'Base64 Decode', labelBn: 'Base64 ডিকোড' },
              { id: 'url-encode', labelEn: 'URL Encode', labelBn: 'URL এনকোড' },
              { id: 'url-decode', labelEn: 'URL Decode', labelBn: 'URL ডিকোড' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setCodecMode(m.id)}
              aria-pressed={codecMode === m.id}
              className={`px-3.5 py-2 text-sm font-semibold rounded-lg border min-h-[42px] ${
                codecMode === m.id
                  ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                  : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0] hover:bg-[#F5F7F6]'
              }`}
            >
              {bn ? m.labelBn : m.labelEn}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => copyText(codecResult.output)}
          disabled={!!codecResult.error}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-lg min-h-[42px] disabled:opacity-40"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          <span>{copied ? (bn ? 'কপি হয়েছে' : 'Copied') : bn ? 'আউটপুট কপি করুন' : 'Copy output'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="codec-input" className="block text-sm font-semibold text-[#182B29] mb-1.5">
            {bn ? 'মূল টেক্সট' : 'Source text'}
          </label>
          <textarea
            id="codec-input"
            rows={7}
            value={codecInput}
            onChange={(e) => setCodecInput(e.target.value)}
            className="w-full p-3.5 text-sm font-mono bg-[#F5F7F6] border border-[#C7D3D0] rounded-xl text-[#182B29]"
          />
        </div>
        <div>
          <label htmlFor="codec-output" className="block text-sm font-semibold text-[#182B29] mb-1.5">
            {bn ? 'ফলাফল' : 'Result'}
          </label>
          <textarea
            id="codec-output"
            rows={7}
            readOnly
            value={codecResult.error || codecResult.output}
            className="w-full p-3.5 text-sm font-mono bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl text-[#182B29]"
          />
        </div>
      </div>
    </div>
  );
}
