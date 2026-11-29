import React from 'react';
import { Flame, ArrowRight, AlertTriangle, RotateCw, Wind } from 'lucide-react';
import { BAKE_TARGETS } from '../data/pizzeriaData';
import { ActiveCustomerOrder, PizzaInProgress } from '../types/game';
import { PizzaVisual } from './PizzaVisual';
import { OrderTicketPanel } from './TicketRail';

interface BakeStationProps {
  orders: ActiveCustomerOrder[];
  pizzas: Record<string, PizzaInProgress>;
  selectedOrderId: string | null;
  onSelectOrder: (orderId: string) => void;
  onSpinPizza: (orderId: string) => void;
  onCoolOven: (orderId: string) => void;
  onPullFromOven: (orderId: string) => void;
  onGoToTopping: () => void;
}

function getBakeLabel(progress: number, burnDamage: number): string {
  if (burnDamage >= 55 || progress > 90) return 'BURNING!!';
  if (progress < 34) return 'Baking...';
  if (progress <= 48) return 'Light (2/4)';
  if (progress <= 69) return 'Classic (3/4)';
  if (progress <= 89) return 'Crispy (4/4)';
  return 'OVERBAKED!';
}

function OvenDial({ progress, targetTicks, isOver }: { progress: number; targetTicks: number; isOver: boolean }) {
  const filledQuarter = Math.min(4, Math.floor((progress / 85) * 4));

  return (
    <svg viewBox="0 0 40 40" width="38" height="38" className="shrink-0" aria-label="Oven dial">
      <circle cx="20" cy="20" r="18" fill="#1A120B" stroke="#FACC15" strokeWidth="2.5" />
      {[0, 1, 2, 3].map((q) => {
        const startDeg = -90 + q * 90;
        const endDeg = startDeg + 90;
        const r = 14;
        const x1 = 20 + r * Math.cos((startDeg * Math.PI) / 180);
        const y1 = 20 + r * Math.sin((startDeg * Math.PI) / 180);
        const x2 = 20 + r * Math.cos((endDeg * Math.PI) / 180);
        const y2 = 20 + r * Math.sin((endDeg * Math.PI) / 180);

        const isTargetQuarter = q < targetTicks;
        const isLit = q < filledQuarter || progress >= 20 + q * 20;
        let fill = '#3F2E21';
        if (isOver) fill = '#EF4444';
        else if (isLit) fill = '#22C55E';
        else if (isTargetQuarter) fill = '#78350F';

        return (
          <path
            key={q}
            d={`M20,20 L${x1},${y1} A${r},${r} 0 0,1 ${x2},${y2} Z`}
            fill={fill}
            stroke="#1A120B"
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
  onSpinPizza,
  onCoolOven,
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
        <div className="bg-[#9A3412] arcade-card rounded-3xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-black/30 pb-4 mb-5">
            <div>
              <div className="text-xs font-extrabold text-[#FFE169]">
                ANTI-BURN COOKING MINIGAME
              </div>
              <h2 className="font-display text-2xl font-bold text-white">
                Tame the Flames &amp; Spin the Peel!
              </h2>
              <p className="text-xs font-bold text-amber-100/85 mt-0.5">
                When oven heat spikes into red FLARE-UP, spin the pie or dampen flames so the crust does not scorch!
              </p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A120B] text-[#FFE169] font-mono text-xs font-extrabold tabular-nums border-2 border-[#FFE169]/45">
              <Flame className="w-4 h-4 text-[#FB923C]" />
              <span>LIVE HEARTHS</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {slots.map((slotIdx) => {
              const pizza = bakingPizzas.find((p) => p.ovenSlot === slotIdx);
              const order = pizza ? orders.find((o) => o.orderId === pizza.orderId) : undefined;

              if (!pizza || !order) {
                return (
                  <div
                    key={slotIdx}
                    className="rounded-2xl border-2 border-dashed border-amber-200/40 bg-[#431407]/75 p-5 flex flex-col items-center justify-center min-h-[300px] text-center"
                  >
                    <Flame className="w-7 h-7 text-amber-400/50 mb-2" />
                    <div className="font-display text-base font-bold text-amber-100">
                      Hearth {slotIdx + 1} Open
                    </div>
                    <p className="text-xs font-bold text-amber-200/75 mt-1 mb-3">
                      Send a topped pie here to start baking!
                    </p>
                    <button
                      onClick={onGoToTopping}
                      className="px-3.5 py-2 rounded-xl bg-[#FFFDF7] text-xs font-extrabold text-[#1A120B] arcade-btn cursor-pointer whitespace-nowrap"
                    >
                      Go to Toppings
                    </button>
                  </div>
                );
              }

              const target = BAKE_TARGETS[order.spec.bakeTarget];
              const progress = Math.min(100, pizza.bakeProgress);
              const isInTarget = progress >= target.min && progress <= target.max;
              const isFlareUp = pizza.ovenHeat > 76;
              const isBurning = progress > target.max || pizza.burnDamage >= 45;

              return (
                <div
                  key={slotIdx}
                  onClick={() => onSelectOrder(order.orderId)}
                  className={`rounded-2xl border-[3px] border-[#1A120B] p-4 flex flex-col justify-between cursor-pointer transition-all ${
                    isBurning || isFlareUp
                      ? 'bg-[#7F1D1D] oven-urgent'
                      : isInTarget
                      ? 'bg-[#14532D]'
                      : 'bg-[#291309]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div>
                      <div className="font-mono text-xs font-extrabold text-[#FFE169] tabular-nums">
                        #{order.ticketNumber} · {order.customer.name}
                      </div>
                      <div className="text-xs font-extrabold text-white/90">
                        Goal: {target.shortLabel}
                      </div>
                    </div>
                    <OvenDial progress={progress} targetTicks={target.ticks} isOver={isBurning} />
                  </div>

                  {/* Baking Pizza inside Hearth */}
                  <div className="relative rounded-2xl bg-[#1A0B05] border-2 border-amber-500/40 p-2.5 flex items-center justify-center my-1">
                    <PizzaVisual
                      sauce={pizza.sauce}
                      cheese={pizza.cheese}
                      toppings={pizza.toppings}
                      bakeProgress={pizza.bakeProgress}
                      burnDamage={pizza.burnDamage}
                      crustRotation={pizza.crustRotation}
                      cuts={[]}
                      size={136}
                    />
                    {isFlareUp && (
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded-lg bg-[#EF4444] text-white font-mono text-[11px] font-extrabold border border-[#1A120B] flex items-center gap-1">
                        <Flame className="w-3 h-3" />
                        <span>FLARE-UP!</span>
                      </div>
                    )}
                  </div>

                  {/* Dual Meters: Flame Heat + Bake Progress */}
                  <div className="mt-2.5 space-y-2">
                    {/* Flame Heat Bar */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-extrabold text-amber-100 mb-0.5">
                        <span>
                          Flame Heat:{' '}
                          <span className={isFlareUp ? 'text-[#FCA5A5]' : 'text-[#86EFAC]'}>
                            {isFlareUp ? 'TOO HOT!' : 'Sweet Spot'}
                          </span>
                        </span>
                        <span className="font-mono tabular-nums">
                          Scorch {Math.round(pizza.burnDamage)}%
                        </span>
                      </div>
                      <div className="relative h-2.5 rounded-full bg-black/55 overflow-hidden border border-white/25">
                        <div
                          className={`h-full transition-all duration-150 ${
                            isFlareUp ? 'bg-[#EF4444]' : 'bg-[#FB923C]'
                          }`}
                          style={{ width: `${Math.min(100, pizza.ovenHeat)}%` }}
                        />
                      </div>
                    </div>

                    {/* Bake Progress Bar */}
                    <div>
                      <div className="flex items-center justify-between text-xs font-extrabold mb-0.5">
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
                          {isInTarget
                            ? `PULL NOW! (${getBakeLabel(progress, pizza.burnDamage)})`
                            : getBakeLabel(progress, pizza.burnDamage)}
                        </span>
                        <span className="font-mono tabular-nums text-white">
                          {Math.round(progress)}%
                        </span>
                      </div>
                      <div className="relative h-3.5 rounded-full bg-black/55 overflow-hidden border border-white/25">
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
                    </div>

                    {/* Anti-Burn Controls + Pull */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSpinPizza(order.orderId);
                        }}
                        className="py-2 px-2.5 rounded-xl bg-[#FFE169] text-[#1A120B] text-xs font-extrabold arcade-btn flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>Spin Peel</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onCoolOven(order.orderId);
                        }}
                        className="py-2 px-2.5 rounded-xl bg-[#38BDF8] text-[#1A120B] text-xs font-extrabold arcade-btn flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Wind className="w-3.5 h-3.5" />
                        <span>Cool Flame</span>
                      </button>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onPullFromOven(order.orderId);
                      }}
                      className={`w-full py-2.5 px-3 rounded-xl text-xs font-extrabold arcade-btn flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        isBurning
                          ? 'bg-[#EF4444] text-white'
                          : isInTarget
                          ? 'bg-[#22C55E] text-[#1A120B]'
                          : 'bg-white text-[#1A120B]'
                      }`}
                    >
                      <span>{isBurning ? 'PULL BEFORE IT CHARS!' : 'Pull from Oven'}</span>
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
