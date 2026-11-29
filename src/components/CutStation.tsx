import React, { useState } from 'react';
import { Scissors, RotateCcw, Undo2, PackageCheck, Eye, EyeOff, Stamp } from 'lucide-react';
import { ActiveCustomerOrder, PizzaCutLine, PizzaInProgress } from '../types/game';
import { PizzaVisual } from './PizzaVisual';
import { OrderTicketPanel } from './TicketRail';

interface CutStationProps {
  orders: ActiveCustomerOrder[];
  pizzas: Record<string, PizzaInProgress>;
  selectedOrderId: string | null;
  onSelectOrder: (orderId: string) => void;
  onCommitCut: (orderId: string, cut: PizzaCutLine) => void;
  onUndoCut: (orderId: string) => void;
  onResetCuts: (orderId: string) => void;
  onStampBox: (orderId: string) => void;
  onBoxPizza: (orderId: string) => void;
  onGoToBake: () => void;
}

export const CutStation: React.FC<CutStationProps> = ({
  orders,
  pizzas,
  selectedOrderId,
  onSelectOrder,
  onCommitCut,
  onUndoCut,
  onResetCuts,
  onStampBox,
  onBoxPizza,
  onGoToBake,
}) => {
  const [showCutGuides, setShowCutGuides] = useState(true);

  const cuttableOrders = orders.filter(
    (o) => o.status !== 'SERVED' && pizzas[o.orderId]?.stage === 'READY_TO_CUT'
  );

  const selectedOrder =
    cuttableOrders.find((o) => o.orderId === selectedOrderId) ||
    cuttableOrders[0] ||
    null;

  const activePizza = selectedOrder ? pizzas[selectedOrder.orderId] : undefined;
  const targetSlices = selectedOrder?.spec.slices ?? 6;
  const currentSlices = activePizza ? activePizza.cuts.length * 2 : 0;

  const avgCenterPrecision =
    activePizza && activePizza.cuts.length > 0
      ? Math.round(
          (1 -
            activePizza.cuts.reduce((sum, c) => sum + c.centerOffset, 0) /
              activePizza.cuts.length) *
            100
        )
      : 100;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        {cuttableOrders.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-extrabold text-[#1A120B] whitespace-nowrap">
              Waiting to Slice:
            </span>
            {cuttableOrders.map((o) => (
              <button
                key={o.orderId}
                onClick={() => onSelectOrder(o.orderId)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold arcade-btn cursor-pointer whitespace-nowrap ${
                  selectedOrder?.orderId === o.orderId
                    ? 'bg-[#22C55E] text-[#1A120B]'
                    : 'bg-white text-[#1A120B]'
                }`}
              >
                #{o.ticketNumber} {o.customer.name}
              </button>
            ))}
          </div>
        )}

        {selectedOrder && activePizza ? (
          <div className="bg-[#FFFDF7] arcade-card rounded-3xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#1A120B]/15 pb-4 mb-5">
              <div>
                <div className="text-xs font-extrabold text-[#16A34A]">
                  DRAG-TO-SLICE MINIGAME
                </div>
                <h2 className="font-display text-xl font-bold text-[#1A120B]">
                  Drag Cutter Across Pie for {targetSlices} Slices!
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowCutGuides((v) => !v)}
                  className="px-3 py-1.5 rounded-xl bg-white text-xs font-extrabold text-[#1A120B] arcade-btn flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {showCutGuides ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showCutGuides ? 'Hide Guides' : 'Show Guides'}</span>
                </button>
                <button
                  onClick={() => onUndoCut(selectedOrder.orderId)}
                  disabled={activePizza.cuts.length === 0}
                  className="px-3 py-1.5 rounded-xl bg-white text-xs font-extrabold text-[#1A120B] arcade-btn disabled:opacity-40 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>Undo</span>
                </button>
                <button
                  onClick={() => onResetCuts(selectedOrder.orderId)}
                  disabled={activePizza.cuts.length === 0}
                  className="px-3 py-1.5 rounded-xl bg-[#FEE2E2] text-xs font-extrabold text-[#DC2626] arcade-btn disabled:opacity-40 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-7">
              <div className="flex-1 flex flex-col items-center justify-center bg-[#D99B52] border-[3px] border-[#1A120B] rounded-3xl p-5 w-full shadow-inner">
                <PizzaVisual
                  sauce={activePizza.sauce}
                  cheese={activePizza.cheese}
                  toppings={activePizza.toppings}
                  bakeProgress={activePizza.bakeProgress}
                  burnDamage={activePizza.burnDamage}
                  crustRotation={activePizza.crustRotation}
                  cuts={activePizza.cuts}
                  size={300}
                  interactiveMode="cutting"
                  showCutGuides={showCutGuides}
                  targetSlices={targetSlices}
                  onCommitCut={(cut) => onCommitCut(selectedOrder.orderId, cut)}
                />
                <div className="mt-3 px-3.5 py-1 rounded-xl bg-[#FFFDF7] border-2 border-[#1A120B] text-xs font-extrabold text-[#1A120B]">
                  Press on one edge and drag straight across to slice!
                </div>
              </div>

              <div className="w-full md:w-64 space-y-4 shrink-0">
                <div className="bg-[#FFF7E6] border-[2.5px] border-[#1A120B] rounded-2xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#DC2626]">
                    <Scissors className="w-4 h-4" />
                    <span>Pizza Cutter</span>
                  </div>
                  <div className="font-mono text-2xl font-extrabold text-[#1A120B] tabular-nums">
                    {currentSlices === 0 ? 'Uncut' : `${currentSlices} Slices`}
                  </div>
                  <div className="text-xs font-bold text-[#57493E]">
                    Goal:{' '}
                    <span className="text-[#1A120B] font-extrabold">
                      {targetSlices} slices ({targetSlices / 2} drag cuts)
                    </span>
                  </div>
                  {activePizza.cuts.length > 0 && (
                    <div className="text-xs font-extrabold text-[#15803D] pt-1 border-t border-[#1A120B]/15">
                      Center Accuracy: {avgCenterPrecision}%
                    </div>
                  )}
                </div>

                {!activePizza.boxStamped ? (
                  <button
                    onClick={() => onStampBox(selectedOrder.orderId)}
                    className="w-full py-3.5 px-4 rounded-2xl bg-[#FFE169] text-[#1A120B] font-display text-base font-bold arcade-btn flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Stamp className="w-5 h-5" />
                    <span>Fold &amp; Stamp Box!</span>
                  </button>
                ) : (
                  <button
                    onClick={() => onBoxPizza(selectedOrder.orderId)}
                    className="w-full py-3.5 px-4 rounded-2xl bg-[#22C55E] text-[#1A120B] font-display text-base font-bold arcade-btn flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <PackageCheck className="w-5 h-5" />
                    <span>Bring Box to Counter!</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[#FFFDF7] arcade-card rounded-3xl p-8 text-center space-y-3">
            <h2 className="font-display text-xl font-bold text-[#1A120B]">
              Cutting Board Is Clear
            </h2>
            <p className="text-sm font-bold text-[#57493E] max-w-md mx-auto">
              Pull a baked pizza from the Brick Oven to slice it with the rolling cutter!
            </p>
            <button
              onClick={onGoToBake}
              className="px-5 py-2.5 rounded-xl bg-[#F97316] text-white text-sm font-extrabold arcade-btn cursor-pointer whitespace-nowrap"
            >
              Check Brick Oven
            </button>
          </div>
        )}
      </div>

      <div className="lg:col-span-4">
        <OrderTicketPanel
          order={selectedOrder}
          pizza={activePizza}
        />
      </div>
    </div>
  );
};
