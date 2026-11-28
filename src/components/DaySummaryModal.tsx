import React from 'react';
import { Star, ArrowRight, Home } from 'lucide-react';
import { OrderEvaluation } from '../types/game';

interface DaySummaryModalProps {
  day: number;
  evaluations: OrderEvaluation[];
  dayEnglishCorrect: number;
  dayEnglishTotal: number;
  onNextDay: () => void;
  onBackToTitle: () => void;
}

export const DaySummaryModal: React.FC<DaySummaryModalProps> = ({
  day,
  evaluations,
  dayEnglishCorrect,
  dayEnglishTotal,
  onNextDay,
  onBackToTitle,
}) => {
  const totalDayCash = evaluations.reduce((sum, e) => sum + e.totalEarned, 0);
  const totalTips = evaluations.reduce((sum, e) => sum + e.tipEarned, 0);
  const avgScore =
    evaluations.length > 0
      ? Math.round(evaluations.reduce((sum, e) => sum + e.overallScore, 0) / evaluations.length)
      : 0;
  const englishPct =
    dayEnglishTotal > 0 ? Math.round((dayEnglishCorrect / dayEnglishTotal) * 100) : 0;

  return (
    <div className="min-h-screen kitchen-tile-bg text-[#1E1510] flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-3xl w-full bg-[#FFFDF7] arcade-card rounded-3xl overflow-hidden">
        <div className="h-3 w-full checker-banner border-b-2 border-[#1E1510]" />
        <div className="bg-[#DC2626] text-white px-6 py-5 border-b-[2.5px] border-[#1E1510] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-extrabold text-[#FACC15]">SHIFT COMPLETE!</div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-0.5">
              Day {day} Payday Summary
            </h1>
          </div>
          <div className="text-right bg-[#1E1510] px-4 py-2 rounded-xl border-2 border-[#FACC15]">
            <div className="text-[11px] font-bold text-[#FACC15]">DAY EARNINGS</div>
            <div className="font-mono text-2xl font-extrabold text-[#4ADE80] tabular-nums">
              ${totalDayCash.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#FFF7E6] border-2 border-[#1E1510] rounded-xl p-3.5">
              <div className="text-xs font-bold text-[#57493E]">Customers</div>
              <div className="font-mono text-xl font-extrabold text-[#1E1510] tabular-nums mt-0.5">
                {evaluations.length}
              </div>
            </div>
            <div className="bg-[#DCFCE7] border-2 border-[#1E1510] rounded-xl p-3.5">
              <div className="text-xs font-bold text-[#15803D]">English Chat</div>
              <div className="font-mono text-xl font-extrabold text-[#15803D] tabular-nums mt-0.5">
                {englishPct}%
              </div>
            </div>
            <div className="bg-[#FFF7E6] border-2 border-[#1E1510] rounded-xl p-3.5">
              <div className="text-xs font-bold text-[#57493E]">Avg Score</div>
              <div className="font-mono text-xl font-extrabold text-[#1E1510] tabular-nums mt-0.5">
                {avgScore}%
              </div>
            </div>
            <div className="bg-[#FEF3C7] border-2 border-[#1E1510] rounded-xl p-3.5">
              <div className="text-xs font-bold text-[#B45309]">Tips Earned</div>
              <div className="font-mono text-xl font-extrabold text-[#B45309] tabular-nums mt-0.5">
                ${totalTips.toFixed(2)}
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-display text-lg font-bold text-[#1E1510] mb-3">
              Customer Score Cards
            </h2>
            <div className="space-y-2.5">
              {evaluations.map((ev) => (
                <div
                  key={ev.orderId}
                  className={`p-3.5 rounded-xl border-2 border-[#1E1510] flex flex-wrap items-center justify-between gap-3 ${
                    ev.walkedOut ? 'bg-[#FEE2E2]' : 'bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={ev.customerAvatar}
                      alt={ev.customerName}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-xl object-cover border-2 border-[#1E1510]"
                    />
                    <div>
                      <div className="text-sm font-extrabold text-[#1E1510]">
                        #{ev.ticketNumber} {ev.customerName} ·{' '}
                        {ev.walkedOut ? 'Walked Out Angry!' : ev.pizzaName}
                      </div>
                      <div className="text-xs font-bold text-[#57493E] tabular-nums">
                        English {ev.conversationScore}% · Toppings {ev.toppingScore}% · Bake{' '}
                        {ev.bakeScore}% · Cut {ev.cutScore}%
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1 text-sm font-extrabold text-[#D97706] tabular-nums">
                      <Star className="w-4 h-4 fill-[#FACC15] text-[#1E1510]" />
                      {ev.stars.toFixed(1)}
                    </span>
                    <span
                      className={`font-mono text-sm font-extrabold tabular-nums ${
                        ev.walkedOut ? 'text-[#DC2626]' : 'text-[#16A34A]'
                      }`}
                    >
                      +${ev.totalEarned.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              onClick={onBackToTitle}
              className="px-4 py-2.5 rounded-xl bg-white text-sm font-extrabold text-[#1E1510] arcade-btn flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Home className="w-4 h-4" />
              <span>Title Menu</span>
            </button>
            <button
              onClick={onNextDay}
              className="px-6 py-3 rounded-xl bg-[#16A34A] text-white font-display text-base font-bold arcade-btn flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>Start Day {day + 1}!</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
