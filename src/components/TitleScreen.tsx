import React from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { pizzeriaHeroCounter } from '../assets/images';
import { CUSTOMERS, DIFFICULTY_CONFIG } from '../data/pizzeriaData';
import { CareerStats, DifficultyId, TopicFocus } from '../types/game';

interface TitleScreenProps {
  difficulty: DifficultyId;
  topicFocus: TopicFocus;
  career: CareerStats;
  onSelectDifficulty: (diff: DifficultyId) => void;
  onSelectTopicFocus: (focus: TopicFocus) => void;
  onStartDay: () => void;
  onResetCareer: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  difficulty,
  topicFocus,
  career,
  onSelectDifficulty,
  onSelectTopicFocus,
  onStartDay,
  onResetCareer,
}) => {
  const englishAccuracy =
    career.englishTotalCount > 0
      ? Math.round((career.englishCorrectCount / career.englishTotalCount) * 100)
      : 0;

  return (
    <div className="min-h-screen kitchen-tile-bg text-[#1A120B] flex flex-col">
      {/* Classic Pizzeria Checkered Awning */}
      <div className="h-4 w-full checker-banner border-b-[3px] border-[#1A120B]" />

      {/* Clean 3-Zone Top Bar */}
      <header className="bg-[#FFFDF7] border-b-[3px] border-[#1A120B]">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-8">
          <span className="font-display text-2xl font-bold tracking-tight text-[#EF4444] whitespace-nowrap shrink-0">
            Tony’s Pizzeria
          </span>

          <nav className="hidden md:flex items-center gap-6 text-sm font-extrabold text-[#57493E]">
            <a
              href="#minigames"
              className="hover:text-[#EF4444] transition-colors whitespace-nowrap shrink-0"
            >
              Minigames
            </a>
            <a
              href="#regulars"
              className="hover:text-[#EF4444] transition-colors whitespace-nowrap shrink-0"
            >
              Cartoon Cast
            </a>
            <a
              href="#career"
              className="hover:text-[#EF4444] transition-colors whitespace-nowrap shrink-0"
            >
              Scoreboard
            </a>
          </nav>

          <button
            onClick={onStartDay}
            className="px-5 py-2 rounded-xl bg-[#EF4444] text-white text-sm font-extrabold arcade-btn cursor-pointer whitespace-nowrap shrink-0"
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
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#EF4444]">
                <span>CARTOON ARCADE ENGLISH PIZZERIA</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#1A120B]">DAY {career.day}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#1A120B] leading-[1.08] text-balance">
                Chat, stretch, swirl, fight the flames &amp; slice!
              </h1>

              <p className="text-base font-bold text-[#57493E] leading-relaxed max-w-xl">
                Answer goofy regulars in English before taking their order, stretch dough, swirl sauce &amp; cheese with your mouse, tame brick-oven flare-ups before crusts scorch, and drag-slice pizzas to order!
              </p>

              {/* Difficulty Segmented Selector */}
              <div className="space-y-2.5 pt-2">
                <div className="text-xs font-extrabold text-[#1A120B]">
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
                            ? 'bg-[#FFE169] text-[#1A120B]'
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

              {/* English Material Selector */}
              <div className="space-y-2 pt-1">
                <div className="text-xs font-extrabold text-[#1A120B]">
                  English Topic Focus
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => onSelectTopicFocus('mixed')}
                    className={`px-3 py-2 rounded-xl text-left arcade-btn cursor-pointer ${
                      topicFocus === 'mixed'
                        ? 'bg-[#0EA5E9] text-white'
                        : 'bg-white text-[#57493E] hover:bg-[#FFF7E6]'
                    }`}
                  >
                    <div className="text-xs font-extrabold whitespace-nowrap">
                      Mixed English + Parts of Speech
                    </div>
                  </button>
                  <button
                    onClick={() => onSelectTopicFocus('parts_of_speech')}
                    className={`px-3 py-2 rounded-xl text-left arcade-btn cursor-pointer ${
                      topicFocus === 'parts_of_speech'
                        ? 'bg-[#0EA5E9] text-white'
                        : 'bg-white text-[#57493E] hover:bg-[#FFF7E6]'
                    }`}
                  >
                    <div className="text-xs font-extrabold whitespace-nowrap">
                      Parts of Speech Only
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t-2 border-[#1A120B]/15 flex flex-wrap items-center gap-4">
              <button
                onClick={onStartDay}
                className="px-6 py-3.5 rounded-2xl bg-[#22C55E] text-[#1A120B] font-display text-lg font-bold arcade-btn flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Open Shop · Day {career.day}</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              {career.ordersCompleted > 0 && (
                <button
                  onClick={onResetCareer}
                  className="px-4 py-3 rounded-2xl bg-white text-xs font-extrabold text-[#EF4444] arcade-btn flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset Save</span>
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 relative rounded-3xl overflow-hidden arcade-card bg-[#1A120B] min-h-[320px]">
            <img
              src={pizzeriaHeroCounter}
              alt="Tony's Pizzeria cartoon storefront"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-6 text-white">
              <div className="text-xs font-extrabold text-[#FFE169] mb-1">
                6 INTERACTIVE MINIGAMES
              </div>
              <p className="font-display text-2xl font-bold leading-snug">
                Talk fast, cook smart, and keep every customer smiling!
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Minigames Breakdown */}
        <section id="minigames" className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A120B]">
            Hands-On Kitchen Minigames
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                num: '1.',
                color: 'bg-[#EF4444] text-white',
                title: 'English Counter Chat',
                desc: 'Answer customers politely in English under time pressure for a +$1.50 Speed Tip!',
              },
              {
                num: '2.',
                color: 'bg-[#0EA5E9] text-white',
                title: 'Stretch, Swirl & Shake',
                desc: 'Tap to stretch dough, drag to swirl sauce, shake mozzarella, and drop 4-quadrant toppings!',
              },
              {
                num: '3.',
                color: 'bg-[#F97316] text-white',
                title: 'Tame Oven Flare-Ups',
                desc: 'Spin the pizza peel and cool down sudden fire spikes so your crust bakes golden, not burnt!',
              },
              {
                num: '4.',
                color: 'bg-[#22C55E] text-[#1A120B]',
                title: 'Drag Cutter & Box Stamp',
                desc: 'Drag the rolling pizza cutter straight across the pie, stamp the box, and serve!',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="bg-[#FFFDF7] arcade-card rounded-2xl p-5"
              >
                <span
                  className={`inline-block font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg border-2 border-[#1A120B] mb-2.5 ${step.color}`}
                >
                  GAME {step.num}
                </span>
                <h3 className="font-display text-lg font-bold text-[#1A120B] mb-1">
                  {step.title}
                </h3>
                <p className="text-sm font-bold text-[#57493E] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Cartoon Cast & Scoreboard */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div id="regulars" className="lg:col-span-7 bg-[#FFFDF7] arcade-card rounded-3xl p-6">
            <h2 className="font-display text-xl font-bold text-[#1A120B] mb-4">
              Cartoon Regulars
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {CUSTOMERS.map((c) => (
                <div key={c.id} className="space-y-2">
                  <div className="aspect-square rounded-2xl overflow-hidden bg-[#FFE9C7] border-[2.5px] border-[#1A120B] shadow-[0_3px_0_#1A120B]">
                    <img
                      src={c.avatarUrl}
                      alt={c.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-[#1A120B]">{c.name}</div>
                    <div className="text-xs font-bold text-[#57493E]">{c.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div id="career" className="lg:col-span-5 bg-[#FFFDF7] arcade-card rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-[#1A120B] mb-4">
                Shop Scoreboard
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#FFF7E6] border-2 border-[#1A120B] rounded-2xl p-3.5">
                  <div className="text-xs font-extrabold text-[#57493E]">Shift Day</div>
                  <div className="font-mono text-2xl font-extrabold text-[#1A120B] tabular-nums mt-0.5">
                    Day {career.day}
                  </div>
                </div>
                <div className="bg-[#DCFCE7] border-2 border-[#1A120B] rounded-2xl p-3.5">
                  <div className="text-xs font-extrabold text-[#15803D]">Total Cash</div>
                  <div className="font-mono text-2xl font-extrabold text-[#15803D] tabular-nums mt-0.5">
                    ${career.totalCash.toFixed(2)}
                  </div>
                </div>
                <div className="bg-[#FFF7E6] border-2 border-[#1A120B] rounded-2xl p-3.5">
                  <div className="text-xs font-extrabold text-[#57493E]">Orders Done</div>
                  <div className="font-mono text-2xl font-extrabold text-[#1A120B] tabular-nums mt-0.5">
                    {career.ordersCompleted}
                  </div>
                </div>
                <div className="bg-[#FEE2E2] border-2 border-[#1A120B] rounded-2xl p-3.5">
                  <div className="text-xs font-extrabold text-[#B91C1C]">English Score</div>
                  <div className="font-mono text-2xl font-extrabold text-[#B91C1C] tabular-nums mt-0.5">
                    {career.englishTotalCount > 0 ? `${englishAccuracy}%` : '—'}
                  </div>
                </div>
              </div>
            </div>

            <p className="text-xs font-bold text-[#57493E] mt-4">
              Watch your patience bars and brick-oven flare-ups—don’t let crusts burn or guests walk out!
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};
