import React, { useState } from 'react';
import { AlertCircle, Sparkles } from 'lucide-react';
import { ToolDefinition } from '../../data/toolRegistry';
import {
  calculateDiscount,
  calculateVatTax,
  calculateAverageStats,
} from '../../utils/toolLogic';
import { parseNumberListStrict } from '../../utils/banglaAndPolicyLogic';
import { GovernmentServiceWorkspaces } from './GovernmentServiceWorkspaces';
import { NationalPayScale2026Workspace } from './NationalPayScale2026Workspace';
import { AgeCalculatorWorkspace } from './calculators/AgeCalculatorWorkspace';
import { LandCalculatorWorkspace } from './calculators/LandCalculatorWorkspace';
import { GpaCalculatorWorkspace } from './calculators/GpaCalculatorWorkspace';
import { DateAndTimeWorkspace } from './calculators/DateAndTimeWorkspace';
import { ScientificAndBinaryWorkspace } from './calculators/ScientificAndBinaryWorkspace';
import { PercentageWorkspace } from './calculators/PercentageWorkspace';
import { LoanCalculatorWorkspace } from './calculators/LoanCalculatorWorkspace';
import { TimberCalculatorWorkspace } from './calculators/TimberCalculatorWorkspace';
import { GoldCalculatorWorkspace } from './calculators/GoldCalculatorWorkspace';
import {
  BrickCalculatorWorkspace,
  TilesCalculatorWorkspace,
  SoilSandCalculatorWorkspace,
  RodWeightCalculatorWorkspace,
  HouseCostCalculatorWorkspace,
} from './calculators/ConstructionWorkspaces';
import {
  CashOutChargeWorkspace,
  CompoundInterestWorkspace,
  BudgetCalculatorWorkspace,
  DailyProfitWorkspace,
} from './calculators/EverydayFinanceWorkspaces';
import {
  DeedRegistrationFeeWorkspace,
  LandTaxCalculatorWorkspace,
  BrtaVehicleFeeWorkspace,
} from './calculators/LandAndBrtaWorkspaces';
import {
  PensionGratuityWorkspace,
  PrlRetirementWorkspace,
  GpfCalculatorWorkspace,
  IbasTaDaWorkspace,
} from './calculators/GovtServiceFinanceWorkspaces';
import {
  SanchaypatraWorkspace,
  DpsCalculatorWorkspace,
  IncomeTaxWorkspace,
  PostalRateWorkspace,
  InsurancePremiumWorkspace,
} from './calculators/SavingsTaxPostalWorkspaces';
import { InheritanceWorkspace } from './calculators/InheritanceWorkspace';
import { ZakatWorkspace } from './calculators/ZakatWorkspace';
import {
  PregnancyCalculatorWorkspace,
  PeriodOvulationWorkspace,
  BmiCalculatorWorkspace,
  CalorieCalculatorWorkspace,
  EgfrCalculatorWorkspace,
} from './calculators/HealthWorkspaces';
import {
  SolarCalculatorWorkspace,
  CattleWeightWorkspace,
  BearingFinderWorkspace,
  CricketNrrWorkspace,
  ZodiacCalculatorWorkspace,
  CalculatorGuideWorkspace,
} from './calculators/SpecialistWorkspaces';

interface CalculatorToolRunnerProps {
  tool: ToolDefinition;
  onNavigate?: (path: string) => void;
}

export function CalculatorToolRunner({ tool, onNavigate }: CalculatorToolRunnerProps) {
  // Discount & VAT state
  const [pricingTab, setPricingTab] = useState<'discount' | 'vat'>('discount');
  const [origPrice, setOrigPrice] = useState<number>(180);
  const [discPct1, setDiscPct1] = useState<number>(20);
  const [discPct2, setDiscPct2] = useState<number>(10);
  const [salesTaxPct, setSalesTaxPct] = useState<number>(8);
  const [vatAmountInput, setVatAmountInput] = useState<number>(500);
  const [vatRateInput, setVatRateInput] = useState<number>(20);
  const [vatMode, setVatMode] = useState<'exclusive' | 'inclusive'>('exclusive');

  // Average & Statistics state (starts empty)
  const [statsInput, setStatsInput] = useState<string>('');

  // Delegate Bangladesh Government Service Calculators & Planners
  if (
    tool.id === 'epassport-fee-calculator' ||
    tool.id === 'mutation-khatian-fee-calculator' ||
    tool.id === 'electricity-bill-calculator' ||
    tool.id === 'brta-rjsc-fee-calculator' ||
    tool.id === 'govt-service-readiness-checker'
  ) {
    return <GovernmentServiceWorkspaces tool={tool} />;
  }

  // Batch 1 DESIGN.md Bangla-First Calculator Workspaces
  if (tool.id === 'age-calculator') {
    return <AgeCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'bd-land-calculator') {
    return <LandCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'gpa-cgpa-calculator') {
    return <GpaCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'date-difference-calculator') {
    return <DateAndTimeWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'basic-calculator') {
    return <ScientificAndBinaryWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'percentage-calculator') {
    return <PercentageWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'loan-emi-calculator') {
    return <LoanCalculatorWorkspace onNavigate={onNavigate} />;
  }

  // Batch 2 Everyday Bangladesh Calculators
  if (tool.id === 'timber-calculator') {
    return <TimberCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'gold-calculator') {
    return <GoldCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'brick-calculator') {
    return <BrickCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'tiles-calculator') {
    return <TilesCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'soil-sand-calculator') {
    return <SoilSandCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'rod-weight-calculator') {
    return <RodWeightCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'house-cost-calculator') {
    return <HouseCostCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'cash-out-charge-calculator') {
    return <CashOutChargeWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'compound-interest-calculator') {
    return <CompoundInterestWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'budget-calculator') {
    return <BudgetCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'daily-profit-calculator') {
    return <DailyProfitWorkspace onNavigate={onNavigate} />;
  }

  // Batch 3 Bangladesh Public-Service & Financial Calculators
  if (tool.id === 'deed-registration-fee-calculator') {
    return <DeedRegistrationFeeWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'land-tax-calculator') {
    return <LandTaxCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'brta-vehicle-fee-calculator') {
    return <BrtaVehicleFeeWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'pension-gratuity-calculator') {
    return <PensionGratuityWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'prl-retirement-calculator') {
    return <PrlRetirementWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'gpf-calculator') {
    return <GpfCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'sanchaypatra-calculator') {
    return <SanchaypatraWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'dps-calculator') {
    return <DpsCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'income-tax-calculator') {
    return <IncomeTaxWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'postal-rate-calculator') {
    return <PostalRateWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'insurance-premium-calculator') {
    return <InsurancePremiumWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'ibas-tada-calculator') {
    return <IbasTaDaWorkspace onNavigate={onNavigate} />;
  }

  // Batch 4 Inheritance, Zakat & Health Calculators
  if (tool.id === 'inheritance-calculator') {
    return <InheritanceWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'zakat-calculator') {
    return <ZakatWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'pregnancy-calculator') {
    return <PregnancyCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'period-ovulation-calculator') {
    return <PeriodOvulationWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'bmi-calculator') {
    return <BmiCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'calorie-calculator') {
    return <CalorieCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'egfr-calculator') {
    return <EgfrCalculatorWorkspace onNavigate={onNavigate} />;
  }

  // Batch 5 Specialist Utilities & Guide
  if (tool.id === 'solar-calculator') {
    return <SolarCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'cattle-weight-calculator') {
    return <CattleWeightWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'bearing-size-finder') {
    return <BearingFinderWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'cricket-nrr-calculator') {
    return <CricketNrrWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'zodiac-calculator') {
    return <ZodiacCalculatorWorkspace onNavigate={onNavigate} />;
  }
  if (tool.id === 'calculator-buying-exam-guide') {
    return <CalculatorGuideWorkspace onNavigate={onNavigate} />;
  }

  // National Pay Scale 2026 & MPO Teacher-Employee Salary Calculator (with Arrears tab)
  if (tool.id === 'bd-salary-calculator' || tool.id === 'mpo-salary-calculator') {
    return (
      <NationalPayScale2026Workspace
        initialMode={tool.id === 'mpo-salary-calculator' ? 'mpo' : 'govt'}
        onNavigate={onNavigate}
      />
    );
  }

  // Discount & VAT Calculator
  if (tool.id === 'discount-vat-calculator') {
    const discRes = calculateDiscount(origPrice, discPct1, discPct2, salesTaxPct);
    const vatRes = calculateVatTax(vatAmountInput, vatRateInput, vatMode);

    return (
      <div className="bg-white border border-[#C7D3D0] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="inline-flex p-1 bg-[#F5F7F6] border border-[#C7D3D0] rounded-lg">
          <button
            type="button"
            onClick={() => setPricingTab('discount')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors ${
              pricingTab === 'discount' ? 'bg-[#075F53] text-white' : 'text-[#435652]'
            }`}
          >
            Sale Discount Calculator
          </button>
          <button
            type="button"
            onClick={() => setPricingTab('vat')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors ${
              pricingTab === 'vat' ? 'bg-[#075F53] text-white' : 'text-[#435652]'
            }`}
          >
            VAT / Sales Tax Calculator
          </button>
        </div>

        {pricingTab === 'discount' ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-5 rounded-xl bg-[#F5F7F6] border border-[#E3EAE8]">
              <div>
                <label className="block text-xs font-semibold text-[#182B29] mb-1.5">
                  Original Price
                </label>
                <input
                  type="number"
                  value={origPrice}
                  onChange={(e) => setOrigPrice(Number(e.target.value))}
                  aria-label="Original Price"
                  className="w-full px-3 py-2 text-base font-mono bg-white border border-[#C7D3D0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#182B29] mb-1.5">
                  Primary Discount (%)
                </label>
                <input
                  type="number"
                  value={discPct1}
                  onChange={(e) => setDiscPct1(Number(e.target.value))}
                  aria-label="Primary Discount Percent"
                  className="w-full px-3 py-2 text-base font-mono bg-white border border-[#C7D3D0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#182B29] mb-1.5">
                  Extra Stacked Discount (%)
                </label>
                <input
                  type="number"
                  value={discPct2}
                  onChange={(e) => setDiscPct2(Number(e.target.value))}
                  aria-label="Extra Stacked Discount Percent"
                  className="w-full px-3 py-2 text-base font-mono bg-white border border-[#C7D3D0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#182B29] mb-1.5">
                  Sales Tax (%)
                </label>
                <input
                  type="number"
                  value={salesTaxPct}
                  onChange={(e) => setSalesTaxPct(Number(e.target.value))}
                  aria-label="Sales Tax Percent"
                  className="w-full px-3 py-2 text-base font-mono bg-white border border-[#C7D3D0] rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl border border-[#075F53]/30 bg-[#E6F1EE]">
                <span className="text-xs text-[#435652]">Final Payable Price</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#075F53] mt-1">
                  {discRes.finalPrice.toFixed(2)}
                </div>
              </div>
              <div className="p-5 rounded-xl border border-[#E3EAE8] bg-white">
                <span className="text-xs text-[#435652]">Total Amount Saved</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#182B29] mt-1">
                  {discRes.amountSaved.toFixed(2)} ({discRes.effectiveDiscountPercent}% off)
                </div>
              </div>
              <div className="p-5 rounded-xl border border-[#E3EAE8] bg-white">
                <span className="text-xs text-[#435652]">Included Tax Amount</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#182B29] mt-1">
                  {discRes.taxAmount.toFixed(2)}
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 rounded-xl bg-[#F5F7F6] border border-[#E3EAE8]">
              <div>
                <label className="block text-xs font-semibold text-[#182B29] mb-1.5">Amount</label>
                <input
                  type="number"
                  value={vatAmountInput}
                  onChange={(e) => setVatAmountInput(Number(e.target.value))}
                  aria-label="VAT Input Amount"
                  className="w-full px-3 py-2 text-base font-mono bg-white border border-[#C7D3D0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#182B29] mb-1.5">
                  VAT / Tax Rate (%)
                </label>
                <input
                  type="number"
                  value={vatRateInput}
                  onChange={(e) => setVatRateInput(Number(e.target.value))}
                  aria-label="VAT Rate Percent"
                  className="w-full px-3 py-2 text-base font-mono bg-white border border-[#C7D3D0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#182B29] mb-1.5">
                  Calculation Mode
                </label>
                <select
                  value={vatMode}
                  onChange={(e) => setVatMode(e.target.value as 'exclusive' | 'inclusive')}
                  aria-label="VAT Calculation Mode"
                  className="w-full px-3 py-2 text-base bg-white border border-[#C7D3D0] rounded-lg"
                >
                  <option value="exclusive">Add Tax (Net → Gross)</option>
                  <option value="inclusive">Extract Tax (Gross → Net)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl border border-[#E3EAE8] bg-white">
                <span className="text-xs text-[#435652]">Net Amount (Excl. Tax)</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#182B29] mt-1">
                  {vatRes.netAmount.toFixed(2)}
                </div>
              </div>
              <div className="p-5 rounded-xl border border-[#E3EAE8] bg-white">
                <span className="text-xs text-[#435652]">VAT / Tax Portion</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#075F53] mt-1">
                  {vatRes.vatAmount.toFixed(2)}
                </div>
              </div>
              <div className="p-5 rounded-xl border border-[#E3EAE8] bg-white">
                <span className="text-xs text-[#435652]">Gross Total (Incl. Tax)</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#1E6B47] mt-1">
                  {vatRes.grossAmount.toFixed(2)}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // Average, Median & Range Calculator
  const parsedStrict = parseNumberListStrict(statsInput);
  const stats = calculateAverageStats(parsedStrict.validNumbers);

  return (
    <div className="bg-white border border-[#C7D3D0] rounded-xl p-6 sm:p-8 space-y-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <label htmlFor="stats-numbers-input" className="text-xs font-semibold text-[#182B29]">
            Enter Numbers (separated by commas, spaces, or line breaks)
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setStatsInput('14, 28, 35, 42, 56, 70, 98')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#075F53] hover:underline"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Load Sample Data</span>
            </button>
            {statsInput && (
              <button
                type="button"
                onClick={() => setStatsInput('')}
                className="text-xs font-medium text-[#435652] hover:text-[#9D3028]"
              >
                Clear
              </button>
            )}
          </div>
        </div>
        <textarea
          id="stats-numbers-input"
          rows={4}
          value={statsInput}
          onChange={(e) => setStatsInput(e.target.value)}
          placeholder="e.g. 14, 28, 35, 42, 56, 70, 98"
          className="w-full p-3.5 text-base font-mono bg-[#F5F7F6] border border-[#C7D3D0] rounded-lg focus:outline-2 focus:outline-[#12649A]"
        />
      </div>

      {parsedStrict.invalidTokens.length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#FBEAE8] border border-[#9D3028]/30 text-xs text-[#9D3028]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">
              Ignored {parsedStrict.invalidTokens.length} invalid non-numeric{' '}
              {parsedStrict.invalidTokens.length === 1 ? 'token' : 'tokens'}:
            </span>{' '}
            <span className="font-mono">
              {parsedStrict.invalidTokens.map((t) => `"${t}"`).join(', ')}
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: 'Mean Average', value: stats.mean },
          { label: 'Median', value: stats.median },
          { label: 'Range (Max − Min)', value: stats.range },
          { label: 'Sum Total', value: stats.sum },
          { label: 'Count', value: stats.count },
          { label: 'Minimum', value: stats.min },
          { label: 'Maximum', value: stats.max },
          { label: 'Std Deviation', value: stats.standardDeviation },
        ].map((item) => (
          <div key={item.label} className="p-3.5 rounded-lg border border-[#E3EAE8] bg-[#F5F7F6]">
            <span className="text-[11px] text-[#435652] block">{item.label}</span>
            <div className="text-lg font-bold font-mono tabular-nums text-[#182B29] mt-1">
              {item.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
