import React from 'react';
import { Scissors, RotateCcw, PackageCheck } from 'lucide-react';
import { ActiveCustomerOrder, PizzaInProgress } from '../types/game';
import { PizzaVisual } from './PizzaVisual';
import { OrderTicketPanel } from './TicketRail';

interface CutStationProps {
  orders: ActiveCustomerOrder[];
  pizzas: Record<string, PizzaInProgress>;
  selectedOrderId: string | null;
  onSelectOrder: (orderId: string) => void;
  onToggleCutAngle: (orderId: string, angle: number) => void;
  onResetCuts: (orderId: string) => void;
  onBoxPizza: (orderId: string) => void;
  onGoToBake: () => void;
}

export const CutStation: React.FC<CutStationProps> = ({
  orders,
  pizzas,
  selectedOrderId,
  onSelectOrder,
  onToggleCutAngle,
  onResetCuts,
  onBoxPizza,
  onGoToBake,
}) => {
  const cuttableOrders = orders.filter(
    (o) => o.status !== 'SERVED' && pizzas[o.orderId]?.stage === 'READY_TO_CUT'
  );

  const selectedOrder =
    cuttableOrders.find((o) => o.orderId === selectedOrderId) ||
    cuttableOrders[0] ||
    null;

  const activePizza = selectedOrder ? pizzas[selectedOrder.orderId] : undefined;
  const targetSlices = selectedOrder?.spec.slices ?? 6;
  const currentSlices = activePizza ? activePizza.cutAngles.length * 2 : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        {cuttableOrders.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-extrabold text-[#1E1510] whitespace-nowrap">
              Waiting to Slice:
            </span>
            {cuttableOrders.map((o) => (
              <button
                key={o.orderId}
                onClick={() => onSelectOrder(o.orderId)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold arcade-btn cursor-pointer whitespace-nowrap ${
                  selectedOrder?.orderId === o.orderId
                    ? 'bg-[#16A34A] text-white'
                    : 'bg-white text-[#1E1510]'
                }`}
              >
                #{o.ticketNumber} {o.customer.name}
              </button>
            ))}
          </div>
        )}

        {selectedOrder && activePizza ? (
          <div className="bg-[#FFFDF7] arcade-card rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#1E1510]/15 pb-4 mb-5">
              <div>
                <div className="text-xs font-extrabold text-[#16A34A]">CUTTING STATION</div>
                <h2 className="font-display text-xl font-bold text-[#1E1510]">
                  Slice #{selectedOrder.ticketNumber} into {targetSlices} Slices!
                </h2>
              </div>
              <button
                onClick={() => onResetCuts(selectedOrder.orderId)}
                disabled={activePizza.cutAngles.length === 0}
                className="px-3 py-1.5 rounded-lg bg-white text-xs font-bold text-[#1E1510] arcade-btn disabled:opacity-40 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Cuts</span>
              </button>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="flex-1 flex flex-col items-center justify-center bg-[#D99B52] border-[2.5px] border-[#1E1510] rounded-2xl p-6 w-full shadow-inner">
                <PizzaVisual
                  sauce={activePizza.sauce}
                  cheese={activePizza.cheese}
                  toppings={activePizza.toppings}
                  bakeProgress={activePizza.bakeProgress}
                  cutAngles={activePizza.cutAngles}
                  size={300}
                  interactiveMode="cutting"
                  targetSlices={targetSlices}
                  onToggleCutAngle={(angle) =>
                    onToggleCutAngle(selectedOrder.orderId, angle)
                  }
                />
              </div>

              <div className="w-full md:w-64 space-y-4 shrink-0">
                <div className="bg-[#FFF7E6] border-2 border-[#1E1510] rounded-2xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#DC2626]">
                    <Scissors className="w-4 h-4" />
                    <span>Pizza Cutter</span>
                  </div>
                  <div className="font-mono text-2xl font-extrabold text-[#1E1510] tabular-nums">
                    {currentSlices === 0 ? 'Uncut' : `${currentSlices} Slices`}
                  </div>
                  <div className="text-xs font-bold text-[#57493E]">
                    Ticket asks for{' '}
                    <span className="text-[#1E1510] font-extrabold">{targetSlices} slices</span>
                  </div>
                </div>

                <button
                  onClick={() => onBoxPizza(selectedOrder.orderId)}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#16A34A] text-white font-display text-base font-bold arcade-btn flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <PackageCheck className="w-5 h-5" />
                  <span>Box &amp; Serve at Counter!</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[#FFFDF7] arcade-card rounded-2xl p-8 text-center space-y-3">
            <h2 className="font-display text-xl font-bold text-[#1E1510]">
              Cutting Board Is Clear
            </h2>
            <p className="text-sm font-semibold text-[#57493E] max-w-md mx-auto">
              Pull a freshly baked pizza from the Brick Oven to slice and box it!
            </p>
            <button
              onClick={onGoToBake}
              className="px-5 py-2.5 rounded-xl bg-[#EA580C] text-white text-sm font-bold arcade-btn cursor-pointer whitespace-nowrap"
            >
              Check Brick Oven
            </button>
          </div>
        )}
      </div>

      <div className="lg:col-span-4">
        <OrderTicketPanel order={selectedOrder} pizza={activePizza} />
      </div>
    </div>
  );
};
