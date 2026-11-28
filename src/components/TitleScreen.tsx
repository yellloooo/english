import React from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { pizzeriaHeroCounter } from '../assets/images';
import { CUSTOMERS, DIFFICULTY_CONFIG } from '../data/pizzeriaData';
import { CareerStats, DifficultyId } from '../types/game';

interface TitleScreenProps {
  difficulty: DifficultyId;
  career: CareerStats;
  onSelectDifficulty: (diff: DifficultyId) => void;
  onStartDay: () => void;
  onResetCareer: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  difficulty,
  career,
  onSelectDifficulty,
  onStartDay,
  onResetCareer,
}) => {
  const englishAccuracy =
    career.englishTotalCount > 0
      ? Math.round((career.englishCorrectCount / career.englishTotalCount) * 100)
      : 0;

  return (
    <div className="min-h-screen kitchen-tile-bg text-[#1E1510] flex flex-col">
      {/* Classic Pizzeria Checkered Awning */}
      <div className="h-4 w-full checker-banner border-b-[3px] border-[#1E1510]" />

      {/* Clean 3-Zone Top Bar */}
      <header className="bg-[#FFFDF7] border-b-[3px] border-[#1E1510]">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-8">
          <span className="font-display text-2xl font-bold tracking-tight text-[#DC2626] whitespace-nowrap shrink-0">
            Bella’s Brick Oven
          </span>

          <nav className="hidden md:flex items-center gap-6 text-sm font-extrabold text-[#57493E]">
            <a
              href="#how-it-works"
              className="hover:text-[#DC2626] transition-colors whitespace-nowrap shrink-0"
            >
              How to Play
            </a>
            <a
              href="#regulars"
              className="hover:text-[#DC2626] transition-colors whitespace-nowrap shrink-0"
            >
              Customers
            </a>
            <a
              href="#career"
              className="hover:text-[#DC2626] transition-colors whitespace-nowrap shrink-0"
            >
              Scoreboard
            </a>
          </nav>

          <button
            onClick={onStartDay}
            className="px-5 py-2 rounded-xl bg-[#DC2626] text-white text-sm font-extrabold arcade-btn cursor-pointer whitespace-nowrap shrink-0"
          >
            Play Day {career.day}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
        {/* Hero Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between bg-[#FFFDF7] arcade-card rounded-3xl p-6 sm:p-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#DC2626]">
                <span>ARCADE ENGLISH PIZZERIA</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#1E1510]">DAY {career.day}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#1E1510] leading-[1.08] text-balance">
                Answer fast, bake crisp, beat the rush!
              </h1>

              <p className="text-base font-semibold text-[#57493E] leading-relaxed max-w-xl">
                Hungry regulars are lining up! Talk to each customer in English before taking their order, juggle 4-quadrant toppings and a sizzling 4-hearth oven before pies burn, slice fast, and answer their pickup check-in before they lose patience!
              </p>

              {/* Difficulty Segmented Selector */}
              <div className="space-y-2.5 pt-2">
                <div className="text-xs font-extrabold text-[#1E1510]">
                  Choose Rush Speed
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(Object.keys(DIFFICULTY_CONFIG) as DifficultyId[]).map((diffId) => {
                    const preset = DIFFICULTY_CONFIG[diffId];
                    const active = difficulty === diffId;
                    return (
                      <button
                        key={diffId}
                        onClick={() => onSelectDifficulty(diffId)}
                        className={`px-3 py-2.5 rounded-xl text-left arcade-btn cursor-pointer ${
                          active
                            ? 'bg-[#FACC15] text-[#1E1510]'
                            : 'bg-white text-[#57493E] hover:bg-[#FFF7E6]'
                        }`}
                      >
                        <div className="text-xs font-extrabold whitespace-nowrap">
                          {preset.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs font-bold text-[#57493E]">
                  {DIFFICULTY_CONFIG[difficulty].description}
                </p>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t-2 border-[#1E1510]/15 flex flex-wrap items-center gap-4">
              <button
                onClick={onStartDay}
                className="px-6 py-3.5 rounded-2xl bg-[#16A34A] text-white font-display text-lg font-bold arcade-btn flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Open Pizzeria · Day {career.day}</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              {career.ordersCompleted > 0 && (
                <button
                  onClick={onResetCareer}
                  className="px-4 py-3 rounded-2xl bg-white text-xs font-extrabold text-[#DC2626] arcade-btn flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset Save</span>
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 relative rounded-3xl overflow-hidden arcade-card bg-[#1E1510] min-h-[320px]">
            <img
              src={pizzeriaHeroCounter}
              alt="Bella's Brick Oven counter"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-6 text-white">
              <div className="text-xs font-extrabold text-[#FACC15] mb-1">
                4 STATIONS · REAL-TIME RUSH
              </div>
              <p className="font-display text-2xl font-bold leading-snug">
                Don’t let customers storm out—and don’t burn the crust!
              </p>
            </div>
          </div>
        </section>

        {/* 4 Stations Workflow */}
        <section id="how-it-works" className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1E1510]">
            The 4-Station Rush Loop
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                num: '1.',
                color: 'bg-[#DC2626] text-white',
                title: 'Order Counter',
                desc: 'Answer the customer in English fast (+$1.50 Speed Tip) to print their ticket.',
              },
              {
                num: '2.',
                color: 'bg-[#0284C7] text-white',
                title: 'Topping Station',
                desc: 'Sauce, mozzarella, and drop exact toppings into the requested quadrants (TL/TR/BL/BR).',
              },
              {
                num: '3.',
                color: 'bg-[#EA580C] text-white',
                title: '4-Hearth Oven',
                desc: 'Juggle up to 4 pies at once and yank them out before the alarm turns red!',
              },
              {
                num: '4.',
                color: 'bg-[#16A34A] text-white',
                title: 'Cut & Serve',
                desc: 'Slice into 4, 6, or 8 pieces, answer their pickup question, and rack up tips!',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="bg-[#FFFDF7] arcade-card rounded-2xl p-5"
              >
                <span
                  className={`inline-block font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg border-2 border-[#1E1510] mb-2.5 ${step.color}`}
                >
                  STEP {step.num}
                </span>
                <h3 className="font-display text-lg font-bold text-[#1E1510] mb-1">
                  {step.title}
                </h3>
                <p className="text-sm font-semibold text-[#57493E] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Regulars & Scoreboard */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div id="regulars" className="lg:col-span-7 bg-[#FFFDF7] arcade-card rounded-2xl p-6">
            <h2 className="font-display text-xl font-bold text-[#1E1510] mb-4">
              Hungry Regulars
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {CUSTOMERS.map((c) => (
                <div key={c.id} className="space-y-2">
                  <div className="aspect-square rounded-2xl overflow-hidden bg-[#FFE9C7] border-2 border-[#1E1510]">
                    <img
                      src={c.avatarUrl}
                      alt={c.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-[#1E1510]">{c.name}</div>
                    <div className="text-xs font-semibold text-[#57493E]">{c.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div id="career" className="lg:col-span-5 bg-[#FFFDF7] arcade-card rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-[#1E1510] mb-4">
                Shop Scoreboard
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#FFF7E6] border-2 border-[#1E1510] rounded-xl p-3.5">
                  <div className="text-xs font-bold text-[#57493E]">Shift Day</div>
                  <div className="font-mono text-2xl font-extrabold text-[#1E1510] tabular-nums mt-0.5">
                    Day {career.day}
                  </div>
                </div>
                <div className="bg-[#DCFCE7] border-2 border-[#1E1510] rounded-xl p-3.5">
                  <div className="text-xs font-bold text-[#15803D]">Total Cash</div>
                  <div className="font-mono text-2xl font-extrabold text-[#15803D] tabular-nums mt-0.5">
                    ${career.totalCash.toFixed(2)}
                  </div>
                </div>
                <div className="bg-[#FFF7E6] border-2 border-[#1E1510] rounded-xl p-3.5">
                  <div className="text-xs font-bold text-[#57493E]">Orders Done</div>
                  <div className="font-mono text-2xl font-extrabold text-[#1E1510] tabular-nums mt-0.5">
                    {career.ordersCompleted}
                  </div>
                </div>
                <div className="bg-[#FEE2E2] border-2 border-[#1E1510] rounded-xl p-3.5">
                  <div className="text-xs font-bold text-[#B91C1C]">English Score</div>
                  <div className="font-mono text-2xl font-extrabold text-[#B91C1C] tabular-nums mt-0.5">
                    {career.englishTotalCount > 0 ? `${englishAccuracy}%` : '—'}
                  </div>
                </div>
              </div>
            </div>

            <p className="text-xs font-bold text-[#57493E] mt-4">
              Watch your patience bars—if a customer hits 0%, they storm out with $0!
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};
