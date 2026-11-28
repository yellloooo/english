import React from 'react';
import { Flame, ArrowRight, AlertTriangle } from 'lucide-react';
import { BAKE_TARGETS } from '../data/pizzeriaData';
import { ActiveCustomerOrder, PizzaInProgress } from '../types/game';
import { PizzaVisual } from './PizzaVisual';
import { OrderTicketPanel } from './TicketRail';

interface BakeStationProps {
  orders: ActiveCustomerOrder[];
  pizzas: Record<string, PizzaInProgress>;
  selectedOrderId: string | null;
  onSelectOrder: (orderId: string) => void;
  onPullFromOven: (orderId: string) => void;
  onGoToTopping: () => void;
}

function getBakeLabel(progress: number): string {
  if (progress < 34) return 'Dough Baking...';
  if (progress <= 48) return 'Light (2/4)';
  if (progress <= 69) return 'Classic (3/4)';
  if (progress <= 89) return 'Crispy (4/4)';
  return 'BURNING!';
}

function OvenDial({ progress, targetTicks }: { progress: number; targetTicks: number }) {
  const filledQuarter = Math.min(4, Math.floor((progress / 85) * 4));
  const isOver = progress > 89;

  return (
    <svg viewBox="0 0 40 40" width="38" height="38" className="shrink-0" aria-label="Oven dial">
      <circle cx="20" cy="20" r="18" fill="#1E1510" stroke="#FACC15" strokeWidth="2" />
      {[0, 1, 2, 3].map((q) => {
        const startDeg = -90 + q * 90;
        const endDeg = startDeg + 90;
        const r = 14;
        const x1 = 20 + r * Math.cos((startDeg * Math.PI) / 180);
        const y1 = 20 + r * Math.sin((startDeg * Math.PI) / 180);
        const x2 = 20 + r * Math.cos((endDeg * Math.PI) / 180);
        const y2 = 20 + r * Math.sin((endDeg * Math.PI) / 180);

        const isTargetQuarter = q < targetTicks;
        const isLit = q < filledQuarter || (progress >= 20 + q * 20);
        let fill = '#3F2E21';
        if (isOver) fill = '#DC2626';
        else if (isLit) fill = '#22C55E';
        else if (isTargetQuarter) fill = '#78350F';

        return (
          <path
            key={q}
            d={`M20,20 L${x1},${y1} A${r},${r} 0 0,1 ${x2},${y2} Z`}
            fill={fill}
            stroke="#1E1510"
            strokeWidth="1.5"
          />
        );
      })}
    </svg>
  );
}

export const BakeStation: React.FC<BakeStationProps> = ({
  orders,
  pizzas,
  selectedOrderId,
  onSelectOrder,
  onPullFromOven,
  onGoToTopping,
}) => {
  const bakingPizzas = Object.values(pizzas).filter((p) => p.stage === 'BAKING');
  const selectedOrder =
    orders.find((o) => o.orderId === selectedOrderId && o.status !== 'SERVED') ||
    orders.find((o) => pizzas[o.orderId]?.stage === 'BAKING') ||
    null;

  const slots = [0, 1, 2, 3];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8">
        <div className="bg-[#7C2D12] arcade-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between border-b-2 border-black/30 pb-4 mb-5">
            <div>
              <div className="text-xs font-extrabold text-[#FACC15]">BRICK OVEN STATION</div>
              <h2 className="font-display text-2xl font-bold text-white">
                4-Hearth Pizza Oven
              </h2>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1E1510] text-[#FACC15] font-mono text-xs font-extrabold tabular-nums border-2 border-[#FACC15]/40">
              <Flame className="w-4 h-4 text-[#FB923C]" />
              <span>800°F HOT</span>
            </div>
          </div>

          {/* 2x2 Classic Papa's Pizzeria Oven Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {slots.map((slotIdx) => {
              const pizza = bakingPizzas.find((p) => p.ovenSlot === slotIdx);
              const order = pizza ? orders.find((o) => o.orderId === pizza.orderId) : undefined;

              if (!pizza || !order) {
                return (
                  <div
                    key={slotIdx}
                    className="rounded-2xl border-2 border-dashed border-amber-200/35 bg-[#431407]/70 p-5 flex flex-col items-center justify-center min-h-[260px] text-center"
                  >
                    <Flame className="w-7 h-7 text-amber-400/50 mb-2" />
                    <div className="font-display text-base font-bold text-amber-100">
                      Oven Spot {slotIdx + 1} Open
                    </div>
                    <p className="text-xs font-semibold text-amber-200/70 mt-1 mb-3">
                      Send a topped pie here to bake!
                    </p>
                    <button
                      onClick={onGoToTopping}
                      className="px-3.5 py-2 rounded-xl bg-[#FFFDF7] text-xs font-extrabold text-[#1E1510] arcade-btn cursor-pointer whitespace-nowrap"
                    >
                      Go to Toppings
                    </button>
                  </div>
                );
              }

              const target = BAKE_TARGETS[order.spec.bakeTarget];
              const progress = Math.min(100, pizza.bakeProgress);
              const isInTarget = progress >= target.min && progress <= target.max;
              const isBurning = progress > target.max;

              return (
                <div
                  key={slotIdx}
                  onClick={() => onSelectOrder(order.orderId)}
                  className={`rounded-2xl border-[2.5px] p-4 flex flex-col justify-between cursor-pointer transition-all ${
                    isBurning
                      ? 'bg-[#450A0A] border-[#EF4444] oven-urgent'
                      : isInTarget
                      ? 'bg-[#14532D] border-[#4ADE80]'
                      : 'bg-[#291309] border-[#F59E0B]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div>
                      <div className="font-mono text-xs font-extrabold text-[#FACC15] tabular-nums">
                        #{order.ticketNumber} · {order.customer.name}
                      </div>
                      <div className="text-xs font-bold text-white/85">
                        Goal: {target.shortLabel}
                      </div>
                    </div>
                    <OvenDial progress={progress} targetTicks={target.ticks} />
                  </div>

                  {/* Baking Pizza */}
                  <div className="relative rounded-xl bg-[#1A0B05] border-2 border-amber-500/35 p-3 flex items-center justify-center my-1">
                    <PizzaVisual
                      sauce={pizza.sauce}
                      cheese={pizza.cheese}
                      toppings={pizza.toppings}
                      bakeProgress={pizza.bakeProgress}
                      cutAngles={[]}
                      size={150}
                    />
                  </div>

                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span
                        className={`flex items-center gap-1 ${
                          isBurning
                            ? 'text-[#FCA5A5]'
                            : isInTarget
                            ? 'text-[#86EFAC]'
                            : 'text-[#FDE68A]'
                        }`}
                      >
                        {isBurning && <AlertTriangle className="w-3.5 h-3.5" />}
                        {isInTarget ? `PULL NOW! (${getBakeLabel(progress)})` : getBakeLabel(progress)}
                      </span>
                      <span className="font-mono tabular-nums text-white">
                        {Math.round(progress)}%
                      </span>
                    </div>

                    <div className="relative h-4 rounded-full bg-black/50 overflow-hidden border border-white/25">
                      <div
                        className="absolute inset-y-0 bg-emerald-400/45 border-x-2 border-emerald-300"
                        style={{
                          left: `${target.min}%`,
                          width: `${target.max - target.min}%`,
                        }}
                      />
                      <div
                        className={`h-full transition-all duration-150 ${
                          isBurning
                            ? 'bg-[#EF4444]'
                            : isInTarget
                            ? 'bg-[#22C55E]'
                            : 'bg-[#FACC15]'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onPullFromOven(order.orderId);
                      }}
                      className={`w-full py-2.5 px-3 rounded-xl text-xs font-extrabold arcade-btn flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        isBurning
                          ? 'bg-[#DC2626] text-white'
                          : isInTarget
                          ? 'bg-[#22C55E] text-[#1E1510]'
                          : 'bg-[#FACC15] text-[#1E1510]'
                      }`}
                    >
                      <span>{isBurning ? 'PULL BEFORE IT BURNS!' : 'Pull from Oven'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="lg:col-span-4">
        <OrderTicketPanel
          order={selectedOrder}
          pizza={selectedOrder ? pizzas[selectedOrder.orderId] : undefined}
        />
      </div>
    </div>
  );
};
