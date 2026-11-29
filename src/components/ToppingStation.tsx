import React, { useState } from 'react';
import { Undo2, Trash2, Flame, Eye, EyeOff, Hand, Sparkles, ArrowRight } from 'lucide-react';
import { SAUCES, TOPPINGS } from '../data/pizzeriaData';
import {
  ActiveCustomerOrder,
  PizzaInProgress,
  PrepStep,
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
  onSetPrepStep: (orderId: string, step: PrepStep) => void;
  onStretchDough: (orderId: string) => void;
  onSelectSauceType: (orderId: string, sauce: SauceId) => void;
  onPaintSauce: (orderId: string, x: number, y: number) => void;
  onSprinkleCheese: (orderId: string, x: number, y: number) => void;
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
  onSetPrepStep,
  onStretchDough,
  onSelectSauceType,
  onPaintSauce,
  onSprinkleCheese,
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

  const interactiveMode =
    activePizza?.prepStep === 'DOUGH'
      ? 'dough'
      : activePizza?.prepStep === 'SAUCE'
      ? 'sauce'
      : activePizza?.prepStep === 'CHEESE'
      ? 'cheese'
      : 'topping';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        {buildableOrders.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-extrabold text-[#1A120B] whitespace-nowrap">
              Prep Queue:
            </span>
            {buildableOrders.map((o) => (
              <button
                key={o.orderId}
                onClick={() => onSelectOrder(o.orderId)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold arcade-btn cursor-pointer whitespace-nowrap ${
                  selectedOrder?.orderId === o.orderId
                    ? 'bg-[#0EA5E9] text-white'
                    : 'bg-white text-[#1A120B]'
                }`}
              >
                #{o.ticketNumber} {o.customer.name}
              </button>
            ))}
          </div>
        )}

        {isBuildable && selectedOrder && activePizza ? (
          <div className="bg-[#FFFDF7] arcade-card rounded-3xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#1A120B]/15 pb-4 mb-4">
              <div>
                <div className="text-xs font-extrabold text-[#0284C7]">PREP &amp; TOPPING STATION</div>
                <h2 className="font-display text-xl font-bold text-[#1A120B]">
                  Craft #{selectedOrder.ticketNumber} · {selectedOrder.customer.name}
                </h2>
              </div>

              {/* 4-Minigame Step Switcher */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { id: 'DOUGH', label: '1. Dough' },
                    { id: 'SAUCE', label: '2. Swirl Sauce' },
                    { id: 'CHEESE', label: '3. Cheese' },
                    { id: 'TOPPINGS', label: '4. Toppings' },
                  ] as { id: PrepStep; label: string }[]
                ).map((step) => {
                  const active = activePizza.prepStep === step.id;
                  return (
                    <button
                      key={step.id}
                      onClick={() => onSetPrepStep(selectedOrder.orderId, step.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold arcade-btn cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#FFE169] text-[#1A120B]'
                          : 'bg-white text-[#57493E]'
                      }`}
                    >
                      {step.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Cartoon Wooden Prep Peel */}
              <div className="md:col-span-6 flex flex-col items-center justify-center bg-[#D99B52] border-[3px] border-[#1A120B] rounded-3xl p-5 shadow-inner">
                <PizzaVisual
                  doughStretched={activePizza.doughStretched}
                  sauce={activePizza.sauce}
                  saucePoints={activePizza.saucePoints}
                  sauceCoverage={activePizza.sauceCoverage}
                  cheese={activePizza.cheese}
                  cheeseSprinkles={activePizza.cheeseSprinkles}
                  cheeseCoverage={activePizza.cheeseCoverage}
                  toppings={activePizza.toppings}
                  bakeProgress={0}
                  cuts={[]}
                  size={300}
                  interactiveMode={interactiveMode}
                  showGuides={showGuides && activePizza.prepStep === 'TOPPINGS'}
                  onStretchDough={() => onStretchDough(selectedOrder.orderId)}
                  onPaintSauce={(x, y) => onPaintSauce(selectedOrder.orderId, x, y)}
                  onSprinkleCheese={(x, y) => onSprinkleCheese(selectedOrder.orderId, x, y)}
                  onPlaceTopping={(x, y) =>
                    onAddTopping(selectedOrder.orderId, activeTopping, x, y)
                  }
                />

                <div className="mt-3 px-3.5 py-1.5 rounded-xl bg-[#FFFDF7] border-2 border-[#1A120B] text-xs font-extrabold text-[#1A120B] text-center">
                  {activePizza.prepStep === 'DOUGH' &&
                    `Tap the dough ball fast to stretch it! (${activePizza.doughStretched}%)`}
                  {activePizza.prepStep === 'SAUCE' &&
                    (!activePizza.sauce
                      ? 'Pick Marinara or Garlic White on the right first!'
                      : `Drag your ladle in circles to swirl sauce! (${activePizza.sauceCoverage}%)`)}
                  {activePizza.prepStep === 'CHEESE' &&
                    `Drag across the pie to shake mozzarella! (${activePizza.cheeseCoverage}%)`}
                  {activePizza.prepStep === 'TOPPINGS' && (
                    <span>
                      Click quadrant to drop:{' '}
                      <span className="text-[#DC2626]">
                        {TOPPINGS.find((t) => t.id === activeTopping)?.name}
                      </span>
                    </span>
                  )}
                </div>
              </div>

              {/* Right-hand Active Minigame Controls */}
              <div className="md:col-span-6 space-y-4">
                {activePizza.prepStep === 'DOUGH' && (
                  <div className="bg-[#FFF7E6] border-[2.5px] border-[#1A120B] rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-[#1A120B]">
                      <Hand className="w-5 h-5 text-[#EA580C]" />
                      <span>Minigame 1: Stretch the Dough!</span>
                    </div>
                    <p className="text-xs font-bold text-[#57493E]">
                      Tap the dough ball on the wooden peel (or mash the Stretch button) until it reaches 100% crust size!
                    </p>
                    <div className="h-4 rounded-full bg-white border-2 border-[#1A120B] overflow-hidden">
                      <div
                        className="h-full bg-[#22C55E] transition-all duration-100"
                        style={{ width: `${activePizza.doughStretched}%` }}
                      />
                    </div>
                    <div className="flex gap-2.5">
                      <button
                        onClick={() => onStretchDough(selectedOrder.orderId)}
                        className="flex-1 py-3 px-4 rounded-xl bg-[#FFE169] text-[#1A120B] font-display font-bold text-base arcade-btn cursor-pointer whitespace-nowrap"
                      >
                        Tap to Stretch! ({activePizza.doughStretched}%)
                      </button>
                      {activePizza.doughStretched >= 100 && (
                        <button
                          onClick={() => onSetPrepStep(selectedOrder.orderId, 'SAUCE')}
                          className="py-3 px-4 rounded-xl bg-[#22C55E] text-[#1A120B] font-extrabold text-sm arcade-btn flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <span>Next</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {activePizza.prepStep === 'SAUCE' && (
                  <div className="bg-[#FFF7E6] border-[2.5px] border-[#1A120B] rounded-2xl p-5 space-y-4">
                    <div className="text-sm font-extrabold text-[#1A120B]">
                      Minigame 2: Pick &amp; Swirl Sauce!
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {(['marinara', 'garlic'] as SauceId[]).map((sId) => {
                        const s = SAUCES[sId];
                        const active = activePizza.sauce === sId;
                        return (
                          <button
                            key={sId}
                            onClick={() => onSelectSauceType(selectedOrder.orderId, sId)}
                            className={`px-3 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 arcade-btn cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#1A120B] text-white'
                                : 'bg-white text-[#1A120B]'
                            }`}
                          >
                            <span
                              className="w-4 h-4 rounded-full border-2 border-[#1A120B] shrink-0"
                              style={{ backgroundColor: s.color }}
                            />
                            <span className="truncate">{s.shortName}</span>
                          </button>
                        );
                      })}
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-extrabold mb-1">
                        <span>Sauce Coverage</span>
                        <span className="font-mono tabular-nums">{activePizza.sauceCoverage}%</span>
                      </div>
                      <div className="h-4 rounded-full bg-white border-2 border-[#1A120B] overflow-hidden">
                        <div
                          className="h-full bg-[#EF4444] transition-all duration-100"
                          style={{ width: `${activePizza.sauceCoverage}%` }}
                        />
                      </div>
                    </div>
                    <p className="text-xs font-bold text-[#57493E]">
                      Hold &amp; drag across the dough to paint an even coat of sauce (85%+ for full coat!).
                    </p>
                    {activePizza.sauceCoverage >= 65 && (
                      <button
                        onClick={() => onSetPrepStep(selectedOrder.orderId, 'CHEESE')}
                        className="w-full py-3 px-4 rounded-xl bg-[#22C55E] text-[#1A120B] font-display font-bold text-base arcade-btn flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                      >
                        <span>Next: Sprinkle Cheese</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}

                {activePizza.prepStep === 'CHEESE' && (
                  <div className="bg-[#FFF7E6] border-[2.5px] border-[#1A120B] rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-[#1A120B]">
                      <Sparkles className="w-5 h-5 text-[#CA8A04]" />
                      <span>Minigame 3: Shake Mozzarella!</span>
                    </div>
                    <p className="text-xs font-bold text-[#57493E]">
                      Drag your pointer back and forth across the sauced pie to scatter melted mozzarella shreds!
                    </p>
                    <div>
                      <div className="flex justify-between text-xs font-extrabold mb-1">
                        <span>Cheese Coverage</span>
                        <span className="font-mono tabular-nums">{activePizza.cheeseCoverage}%</span>
                      </div>
                      <div className="h-4 rounded-full bg-white border-2 border-[#1A120B] overflow-hidden">
                        <div
                          className="h-full bg-[#FACC15] transition-all duration-100"
                          style={{ width: `${activePizza.cheeseCoverage}%` }}
                        />
                      </div>
                    </div>
                    {activePizza.cheeseCoverage >= 65 && (
                      <button
                        onClick={() => onSetPrepStep(selectedOrder.orderId, 'TOPPINGS')}
                        className="w-full py-3 px-4 rounded-xl bg-[#22C55E] text-[#1A120B] font-display font-bold text-base arcade-btn flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                      >
                        <span>Next: Add Toppings!</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}

                {activePizza.prepStep === 'TOPPINGS' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#57493E]">
                        Minigame 4: Quadrant Toppings
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setShowGuides((v) => !v)}
                          className="px-2.5 py-1 rounded-lg bg-white text-xs font-extrabold text-[#1A120B] arcade-btn flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          {showGuides ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          <span>{showGuides ? 'Hide' : 'Guides'}</span>
                        </button>
                        <button
                          onClick={() => onUndoTopping(selectedOrder.orderId)}
                          disabled={activePizza.toppings.length === 0}
                          className="px-2.5 py-1 rounded-lg bg-white text-xs font-extrabold text-[#1A120B] arcade-btn disabled:opacity-40 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Undo2 className="w-3.5 h-3.5" />
                          <span>Undo</span>
                        </button>
                        <button
                          onClick={() => onClearToppings(selectedOrder.orderId)}
                          disabled={activePizza.toppings.length === 0}
                          className="px-2.5 py-1 rounded-lg bg-[#FEE2E2] text-xs font-extrabold text-[#DC2626] arcade-btn disabled:opacity-40 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Clear</span>
                        </button>
                      </div>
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
                              isSelected ? 'bg-[#FFE169]' : 'bg-white'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <ToppingIconBadge toppingId={t.id} />
                              <span className="text-xs font-extrabold text-[#1A120B] truncate">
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

                    <button
                      onClick={() => onSendToOven(selectedOrder.orderId)}
                      disabled={availableOvenSlots === 0}
                      className="w-full py-3.5 px-4 rounded-2xl bg-[#F97316] text-white font-display text-lg font-bold arcade-btn disabled:opacity-45 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <Flame className="w-5 h-5" />
                      <span>
                        {availableOvenSlots === 0
                          ? 'All 4 Oven Slots Full!'
                          : 'Slide Into Brick Oven!'}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[#FFFDF7] arcade-card rounded-3xl p-8 text-center space-y-3">
            <h2 className="font-display text-xl font-bold text-[#1A120B]">
              Prep Board Ready!
            </h2>
            <p className="text-sm font-bold text-[#57493E] max-w-md mx-auto">
              {selectedOrder && !selectedOrder.orderTalkAnswered
                ? `Answer ${selectedOrder.customer.name} at the Order Counter first!`
                : 'Greet a customer at the counter or check your pizzas in the Brick Oven.'}
            </p>
            <button
              onClick={() => onGoToOrderStation(selectedOrder?.orderId)}
              className="px-5 py-2.5 rounded-xl bg-[#EF4444] text-white text-sm font-extrabold arcade-btn cursor-pointer whitespace-nowrap"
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
