import { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Flame, Scale, Utensils } from 'lucide-react';
import type { DietCoachPrefill } from './DietCoachDrawer';
import { RevealOnScroll } from './RevealOnScroll';

type CalcGoal = 'Muscle Gain' | 'Fat Loss' | 'General Fitness';
type CalcDietType = 'veg' | 'non-veg';

interface BmiProteinCalculatorSectionProps {
  onGenerateDietForMacros: (prefill: DietCoachPrefill) => void;
}

const GOALS: CalcGoal[] = ['Muscle Gain', 'Fat Loss', 'General Fitness'];

function getBmiCategory(bmi: number): {
  label: string;
  toneClass: string;
} {
  if (bmi < 18.5) {
    return { label: 'Underweight', toneClass: 'text-amber-300' };
  }
  if (bmi < 25) {
    return { label: 'Healthy Weight', toneClass: 'text-emerald-400' };
  }
  if (bmi < 30) {
    return { label: 'Overweight', toneClass: 'text-amber-300' };
  }
  return { label: 'Obese Range', toneClass: 'text-[#FB7185]' };
}

/**
 * Compact dark-themed glassmorphic "Quick BMI & Daily Protein Calculator" card
 * placed directly above the Member Reviews section. Computes live BMI, protein
 * targets, and daily calories, and launches the AI Diet Coach pre-filled with
 * the user's exact stats.
 */
export function BmiProteinCalculatorSection({
  onGenerateDietForMacros,
}: BmiProteinCalculatorSectionProps) {
  const [heightCm, setHeightCm] = useState('172');
  const [weightKg, setWeightKg] = useState('70');
  const [goal, setGoal] = useState<CalcGoal>('Muscle Gain');
  const [dietType, setDietType] = useState<CalcDietType>('veg');

  const stats = useMemo(() => {
    const h = Number.parseFloat(heightCm);
    const w = Number.parseFloat(weightKg);
    const validHeight = Number.isFinite(h) && h >= 100 && h <= 240 ? h : 172;
    const validWeight = Number.isFinite(w) && w >= 30 && w <= 220 ? w : 70;

    const meters = validHeight / 100;
    const bmi = Number((validWeight / (meters * meters)).toFixed(1));
    const category = getBmiCategory(bmi);

    // Practical gym nutrition ranges based on body weight & goal
    let proteinMinMultiplier = 1.6;
    let proteinMaxMultiplier = 2.0;
    let calMultiplier = 34;

    if (goal === 'Fat Loss') {
      proteinMinMultiplier = 1.5;
      proteinMaxMultiplier = 1.9;
      calMultiplier = 25;
    } else if (goal === 'General Fitness') {
      proteinMinMultiplier = 1.2;
      proteinMaxMultiplier = 1.6;
      calMultiplier = 30;
    }

    const proteinMin = Math.round(validWeight * proteinMinMultiplier);
    const proteinMax = Math.round(validWeight * proteinMaxMultiplier);
    const dailyCalories = Math.round((validWeight * calMultiplier) / 50) * 50;

    return {
      height: Math.round(validHeight),
      weight: Math.round(validWeight),
      bmi,
      category,
      proteinMin,
      proteinMax,
      dailyCalories,
    };
  }, [heightCm, weightKg, goal]);

  const handleGenerateClick = () => {
    const dietText =
      dietType === 'veg' ? 'strict Vegetarian (no eggs, no meat)' : 'Non-Vegetarian';
    const prompt = `Create a full 7-meal Indian gym diet plan for my macros: Height ${stats.height} cm, Weight ${stats.weight} kg (BMI ${stats.bmi} - ${stats.category.label}), Goal: ${goal}, Diet: ${dietText}. Target around ${stats.dailyCalories} kcal/day and ${stats.proteinMin}-${stats.proteinMax}g daily protein.`;

    onGenerateDietForMacros({
      id: Date.now(),
      dietType,
      goal,
      prompt,
    });
  };

  return (
    <section
      id="bmi-calculator"
      className="border-b border-white/[0.07] bg-[#050507] py-12 sm:py-16"
    >
      <RevealOnScroll className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="lux-card lux-card-hover relative overflow-hidden rounded-2xl p-6 sm:p-8">
          {/* Subtle corner crimson ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle_at_center,rgba(225,29,72,0.18)_0%,transparent_70%)] blur-2xl"
          />

          <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            {/* Left: Heading & Inputs */}
            <div className="lg:col-span-7">
              <div className="eyebrow-label flex items-center gap-2">
                <Calculator className="h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
                <span>Free Fitness Tool</span>
              </div>

              <h2 className="font-display heading-metallic mt-2.5 text-4xl tracking-wide sm:text-5xl">
                Quick BMI &amp; Daily Protein Calculator
              </h2>
              <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
                Enter your height, weight, and training goal to estimate your BMI, daily protein target, and calories—then build an Indian diet plan in one tap.
              </p>

              {/* Inputs Grid */}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label
                    htmlFor="calc-height"
                    className="block text-[11px] font-semibold text-[#D4D4D8]"
                  >
                    Height (cm)
                  </label>
                  <input
                    id="calc-height"
                    type="number"
                    inputMode="numeric"
                    min={100}
                    max={240}
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="tabular-nums mt-1.5 block min-h-[42px] w-full rounded-lg border border-white/[0.08] bg-[#050507]/90 px-3 py-2 text-sm font-medium text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="calc-weight"
                    className="block text-[11px] font-semibold text-[#D4D4D8]"
                  >
                    Weight (kg)
                  </label>
                  <input
                    id="calc-weight"
                    type="number"
                    inputMode="numeric"
                    min={30}
                    max={220}
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="tabular-nums mt-1.5 block min-h-[42px] w-full rounded-lg border border-white/[0.08] bg-[#050507]/90 px-3 py-2 text-sm font-medium text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none"
                  />
                </div>

                <div className="col-span-2">
                  <span className="block text-[11px] font-semibold text-[#D4D4D8]">
                    Diet Preference
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Calculator Diet Preference"
                    className="mt-1.5 grid min-h-[42px] grid-cols-2 gap-1 rounded-lg border border-white/[0.08] bg-[#050507]/90 p-1"
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={dietType === 'veg'}
                      onClick={() => setDietType('veg')}
                      className={`cursor-pointer whitespace-nowrap rounded-md px-2.5 text-xs font-semibold transition-colors ${
                        dietType === 'veg'
                          ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/45'
                          : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                      }`}
                    >
                      Veg
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={dietType === 'non-veg'}
                      onClick={() => setDietType('non-veg')}
                      className={`cursor-pointer whitespace-nowrap rounded-md px-2.5 text-xs font-semibold transition-colors ${
                        dietType === 'non-veg'
                          ? 'bg-[#E11D48]/20 text-[#FDA4AF] ring-1 ring-[#E11D48]/50'
                          : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                      }`}
                    >
                      Non-Veg
                    </button>
                  </div>
                </div>
              </div>

              {/* Goal Selector Chips */}
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium text-[#A1A1AA]">
                  Goal:
                </span>
                {GOALS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setGoal(item)}
                    className={`min-h-[34px] cursor-pointer whitespace-nowrap rounded-full border px-3.5 text-xs font-semibold transition-all duration-150 active:scale-[0.98] ${
                      goal === item
                        ? 'border-[#E11D48] bg-[#E11D48]/15 text-[#FAFAFA] shadow-[0_0_16px_rgba(225,29,72,0.24)]'
                        : 'border-white/[0.08] bg-[#050507]/70 text-[#A1A1AA] hover:border-white/25 hover:text-[#FAFAFA]'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Live Results + AI Diet Coach Launch CTA */}
            <div className="flex flex-col justify-between gap-5 rounded-xl border border-white/[0.07] bg-[#050507]/80 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] lg:col-span-5">
              <div className="grid grid-cols-3 gap-3 text-left">
                <div>
                  <div className="flex items-center gap-1 text-[11px] text-[#A1A1AA]">
                    <Scale className="h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
                    <span>BMI</span>
                  </div>
                  <p className="font-display tabular-nums heading-metallic mt-1 text-3xl sm:text-4xl">
                    {stats.bmi}
                  </p>
                  <p className={`text-[11px] font-semibold ${stats.category.toneClass}`}>
                    {stats.category.label}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-1 text-[11px] text-[#A1A1AA]">
                    <Utensils className="h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
                    <span>Protein</span>
                  </div>
                  <p className="font-display tabular-nums heading-metallic mt-1 text-3xl sm:text-4xl">
                    {stats.proteinMin}–{stats.proteinMax}g
                  </p>
                  <p className="text-[11px] text-[#A1A1AA]">per day</p>
                </div>

                <div>
                  <div className="flex items-center gap-1 text-[11px] text-[#A1A1AA]">
                    <Flame className="h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
                    <span>Calories</span>
                  </div>
                  <p className="font-display tabular-nums heading-metallic mt-1 text-3xl sm:text-4xl">
                    {stats.dailyCalories}
                  </p>
                  <p className="text-[11px] text-[#A1A1AA]">kcal / day</p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGenerateClick}
                className="btn-crimson-shimmer inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-3 text-sm font-semibold text-white"
              >
                <span>Generate Diet for My Macros</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}
