import React, { useState } from 'react';
import { Undo2, Trash2, Flame, Eye, EyeOff } from 'lucide-react';
import { SAUCES, TOPPINGS } from '../data/pizzeriaData';
import {
  ActiveCustomerOrder,
  PizzaInProgress,
  SauceId,
  ToppingId,
} from '../types/game';
import { PizzaVisual, ToppingIconBadge } from './PizzaVisual';
import { OrderTicketPanel } from './TicketRail';

interface ToppingStationProps {
  orders: ActiveCustomerOrder[];
  pizzas: Record<string, PizzaInProgress>;
  selectedOrderId: string | null;
  availableOvenSlots: number;
  onSelectOrder: (orderId: string) => void;
  onSetSauce: (orderId: string, sauce: SauceId) => void;
  onToggleCheese: (orderId: string) => void;
  onAddTopping: (orderId: string, toppingId: ToppingId, x: number, y: number) => void;
  onUndoTopping: (orderId: string) => void;
  onClearToppings: (orderId: string) => void;
  onSendToOven: (orderId: string) => void;
  onGoToOrderStation: (orderId?: string) => void;
}

export const ToppingStation: React.FC<ToppingStationProps> = ({
  orders,
  pizzas,
  selectedOrderId,
  availableOvenSlots,
  onSelectOrder,
  onSetSauce,
  onToggleCheese,
  onAddTopping,
  onUndoTopping,
  onClearToppings,
  onSendToOven,
  onGoToOrderStation,
}) => {
  const [activeTopping, setActiveTopping] = useState<ToppingId>('pepperoni');
  const [showGuides, setShowGuides] = useState<boolean>(true);

  const buildableOrders = orders.filter(
    (o) =>
      o.status !== 'SERVED' &&
      o.orderTalkAnswered &&
      pizzas[o.orderId]?.stage === 'BUILDING'
  );

  const selectedOrder =
    orders.find((o) => o.orderId === selectedOrderId && o.status !== 'SERVED') ||
    buildableOrders[0] ||
    null;

  const activePizza = selectedOrder ? pizzas[selectedOrder.orderId] : undefined;
  const isBuildable = Boolean(selectedOrder?.orderTalkAnswered && activePizza?.stage === 'BUILDING');

  const placedCounts: Partial<Record<ToppingId, number>> = {};
  if (activePizza) {
    for (const t of activePizza.toppings) {
      placedCounts[t.toppingId] = (placedCounts[t.toppingId] || 0) + 1;
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        {buildableOrders.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-extrabold text-[#1E1510] whitespace-nowrap">
              Prep Queue:
            </span>
            {buildableOrders.map((o) => (
              <button
                key={o.orderId}
                onClick={() => onSelectOrder(o.orderId)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold arcade-btn cursor-pointer whitespace-nowrap ${
                  selectedOrder?.orderId === o.orderId
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-white text-[#1E1510]'
                }`}
              >
                #{o.ticketNumber} {o.customer.name}
              </button>
            ))}
          </div>
        )}

        {isBuildable && selectedOrder && activePizza ? (
          <div className="bg-[#FFFDF7] arcade-card rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#1E1510]/15 pb-4 mb-5">
              <div>
                <div className="text-xs font-extrabold text-[#0284C7]">TOPPING STATION</div>
                <h2 className="font-display text-xl font-bold text-[#1E1510]">
                  Build #{selectedOrder.ticketNumber} · {selectedOrder.customer.name}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowGuides((v) => !v)}
                  className="px-3 py-1.5 rounded-lg bg-white text-xs font-bold text-[#1E1510] arcade-btn flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {showGuides ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showGuides ? 'Hide Quadrants' : 'Show Quadrants'}</span>
                </button>
                <button
                  onClick={() => onUndoTopping(selectedOrder.orderId)}
                  disabled={activePizza.toppings.length === 0}
                  className="px-3 py-1.5 rounded-lg bg-white text-xs font-bold text-[#1E1510] arcade-btn disabled:opacity-40 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>Undo</span>
                </button>
                <button
                  onClick={() => onClearToppings(selectedOrder.orderId)}
                  disabled={activePizza.toppings.length === 0}
                  className="px-3 py-1.5 rounded-lg bg-[#FEE2E2] text-xs font-bold text-[#DC2626] arcade-btn disabled:opacity-40 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Wooden Pizza Prep Peel */}
              <div className="md:col-span-6 flex flex-col items-center justify-center bg-[#D99B52] border-[2.5px] border-[#1E1510] rounded-2xl p-5 shadow-inner">
                <PizzaVisual
                  sauce={activePizza.sauce}
                  cheese={activePizza.cheese}
                  toppings={activePizza.toppings}
                  bakeProgress={0}
                  cutAngles={[]}
                  size={300}
                  interactiveMode="topping"
                  showGuides={showGuides}
                  onPlaceTopping={(x, y) =>
                    onAddTopping(selectedOrder.orderId, activeTopping, x, y)
                  }
                />
                <div className="mt-3 px-3 py-1 rounded-lg bg-[#FFFDF7] border-2 border-[#1E1510] text-xs font-extrabold text-[#1E1510]">
                  Click quadrant to drop:{' '}
                  <span className="text-[#DC2626]">
                    {TOPPINGS.find((t) => t.id === activeTopping)?.name}
                  </span>
                </div>
              </div>

              {/* Ingredient Bins */}
              <div className="md:col-span-6 space-y-4">
                <div>
                  <div className="text-xs font-extrabold text-[#57493E] mb-2">
                    1. Sauce Ladle
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['marinara', 'garlic'] as SauceId[]).map((sId) => {
                      const s = SAUCES[sId];
                      const active = activePizza.sauce === sId;
                      return (
                        <button
                          key={sId}
                          onClick={() => onSetSauce(selectedOrder.orderId, sId)}
                          className={`px-3 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 arcade-btn cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#1E1510] text-white'
                              : 'bg-[#FFF7E6] text-[#1E1510]'
                          }`}
                        >
                          <span
                            className="w-4 h-4 rounded-full border-2 border-[#1E1510] shrink-0"
                            style={{ backgroundColor: s.color }}
                          />
                          <span className="truncate">{s.shortName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-extrabold text-[#57493E] mb-2">
                    2. Mozzarella Shaker
                  </div>
                  <button
                    onClick={() => onToggleCheese(selectedOrder.orderId)}
                    className={`w-full px-4 py-2.5 rounded-xl text-xs font-extrabold arcade-btn cursor-pointer flex items-center justify-between ${
                      activePizza.cheese
                        ? 'bg-[#FACC15] text-[#1E1510]'
                        : 'bg-white text-[#1E1510]'
                    }`}
                  >
                    <span>
                      {activePizza.cheese ? 'Mozzarella Cheese Added!' : 'Sprinkle Mozzarella Cheese'}
                    </span>
                    <span className="font-mono">{activePizza.cheese ? 'DONE' : 'TAP'}</span>
                  </button>
                </div>

                <div>
                  <div className="text-xs font-extrabold text-[#57493E] mb-2">
                    3. Topping Bins (Click Pizza Quadrants)
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {TOPPINGS.map((t) => {
                      const isSelected = activeTopping === t.id;
                      const count = placedCounts[t.id] || 0;
                      return (
                        <button
                          key={t.id}
                          onClick={() => setActiveTopping(t.id)}
                          className={`px-2.5 py-2 rounded-xl text-left flex items-center justify-between gap-2 arcade-btn cursor-pointer ${
                            isSelected ? 'bg-[#FFF3C4]' : 'bg-white'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <ToppingIconBadge toppingId={t.id} />
                            <span className="text-xs font-extrabold text-[#1E1510] truncate">
                              {t.name}
                            </span>
                          </div>
                          {count > 0 && (
                            <span className="font-mono text-xs font-extrabold text-[#DC2626] tabular-nums shrink-0">
                              ×{count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  onClick={() => onSendToOven(selectedOrder.orderId)}
                  disabled={!activePizza.sauce || availableOvenSlots === 0}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#EA580C] text-white font-display text-base font-bold arcade-btn disabled:opacity-45 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Flame className="w-5 h-5" />
                  <span>
                    {!activePizza.sauce
                      ? 'Spread Sauce First!'
                      : availableOvenSlots === 0
                      ? 'All 4 Oven Slots Full!'
                      : 'Slide Into Brick Oven!'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[#FFFDF7] arcade-card rounded-2xl p-8 text-center space-y-3">
            <h2 className="font-display text-xl font-bold text-[#1E1510]">
              Prep Board Ready
            </h2>
            <p className="text-sm font-semibold text-[#57493E] max-w-md mx-auto">
              {selectedOrder && !selectedOrder.orderTalkAnswered
                ? `Answer ${selectedOrder.customer.name} at the Order Counter first before building their pizza!`
                : 'Greet the next customer at the Order Counter or check your baking pies.'}
            </p>
            <button
              onClick={() => onGoToOrderStation(selectedOrder?.orderId)}
              className="px-5 py-2.5 rounded-xl bg-[#DC2626] text-white text-sm font-bold arcade-btn cursor-pointer whitespace-nowrap"
            >
              Go to Order Counter
            </button>
          </div>
        )}
      </div>

      <div className="lg:col-span-4">
        <OrderTicketPanel
          order={selectedOrder}
          pizza={activePizza}
          onGoToTalk={() => onGoToOrderStation(selectedOrder?.orderId)}
        />
      </div>
    </div>
  );
};
