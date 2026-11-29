import React from 'react';
import { Clock, MessageCircle, Flame, Scissors, Utensils, CheckCircle2 } from 'lucide-react';
import {
  BAKE_TARGETS,
  SAUCES,
  TOPPING_MAP,
  formatQuadrantsLabel,
} from '../data/pizzeriaData';
import { ActiveCustomerOrder, PizzaInProgress, QuadrantId } from '../types/game';
import { ToppingIconBadge } from './PizzaVisual';

interface TicketRailProps {
  orders: ActiveCustomerOrder[];
  pizzas: Record<string, PizzaInProgress>;
  selectedOrderId: string | null;
  onSelectOrder: (orderId: string) => void;
}

function getStageLabel(order: ActiveCustomerOrder, pizza?: PizzaInProgress): string {
  if (!order.orderTalkAnswered) return 'Talk Now!';
  if (!pizza || pizza.stage === 'BUILDING') return 'Toppings';
  if (pizza.stage === 'BAKING') return `Oven ${Math.min(100, Math.round(pizza.bakeProgress))}%`;
  if (pizza.stage === 'READY_TO_CUT') return 'Slice!';
  if (pizza.stage === 'READY_TO_SERVE') return 'Serve!';
  return 'Done';
}

export const TicketRail: React.FC<TicketRailProps> = ({
  orders,
  pizzas,
  selectedOrderId,
  onSelectOrder,
}) => {
  const activeOrders = orders.filter((o) => o.status !== 'SERVED');

  return (
    <div className="bg-[#52525B] border-b-[3px] border-[#1E1510] px-4 sm:px-6 py-2 overflow-x-auto shadow-inner">
      <div className="flex items-center gap-3 max-w-7xl mx-auto">
        <span className="font-display text-xs font-bold text-[#FACC15] tracking-wide whitespace-nowrap shrink-0">
          ORDER LINE
        </span>

        {activeOrders.length === 0 ? (
          <span className="text-xs font-semibold text-white/80">
            Rail is clear — waiting for the next hungry guest!
          </span>
        ) : (
          activeOrders.map((order) => {
            const pizza = pizzas[order.orderId];
            const isSelected = order.orderId === selectedOrderId;
            const stageLabel = getStageLabel(order, pizza);
            const patiencePct = Math.max(0, Math.round(order.patience));
            const remainingSec = Math.max(
              0,
              Math.ceil((order.patience / 100) * order.maxPatienceSeconds)
            );
            const isUrgent = patiencePct <= 30;
            const bakeTarget = BAKE_TARGETS[order.spec.bakeTarget];
            const ovenReady =
              pizza?.stage === 'BAKING' &&
              pizza.bakeProgress >= bakeTarget.min &&
              pizza.bakeProgress <= bakeTarget.max &&
              pizza.burnDamage < 40;
            const ovenBurning =
              pizza?.stage === 'BAKING' &&
              (pizza.bakeProgress > bakeTarget.max || pizza.ovenHeat > 76 || pizza.burnDamage >= 40);

            return (
              <button
                key={order.orderId}
                onClick={() => onSelectOrder(order.orderId)}
                className={`relative flex flex-col gap-1 px-3 py-1.5 rounded-lg border-2 text-left transition-transform shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFFDF7] border-[#FACC15] -translate-y-0.5 shadow-[0_3px_0_#1E1510]'
                    : isUrgent
                    ? 'bg-[#FEE2E2] border-[#DC2626]'
                    : 'bg-[#FFF7E6] border-[#1E1510] hover:bg-white'
                } ${ovenBurning || isUrgent ? 'ring-2 ring-[#DC2626] oven-urgent' : ''}`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#1E1510] tabular-nums">
                    #{order.ticketNumber}
                  </span>
                  <span className="text-xs font-extrabold text-[#1E1510] whitespace-nowrap">
                    {order.customer.name}
                  </span>
                  <span
                    className={`text-xs font-bold whitespace-nowrap ${
                      isUrgent
                        ? 'text-[#DC2626]'
                        : ovenBurning
                        ? 'text-[#DC2626]'
                        : ovenReady
                        ? 'text-[#16A34A]'
                        : !order.orderTalkAnswered
                        ? 'text-[#DC2626]'
                        : pizza?.stage === 'READY_TO_SERVE'
                        ? 'text-[#16A34A]'
                        : 'text-[#6B5B4E]'
                    }`}
                  >
                    {isUrgent
                      ? 'ANGRY!'
                      : ovenBurning
                      ? 'BURNING!'
                      : ovenReady
                      ? 'PULL OVEN!'
                      : stageLabel}
                  </span>
                </div>

                {/* Patience Bar + Seconds */}
                <div className="flex items-center gap-1.5">
                  <div className="w-20 h-2 rounded-full bg-[#1E1510]/15 overflow-hidden border border-[#1E1510]/30">
                    <div
                      className={`h-full transition-all duration-150 ${
                        patiencePct > 55
                          ? 'bg-[#16A34A]'
                          : patiencePct > 30
                          ? 'bg-[#F59E0B]'
                          : 'bg-[#DC2626]'
                      }`}
                      style={{ width: `${patiencePct}%` }}
                    />
                  </div>
                  <span
                    className={`font-mono text-[11px] font-bold tabular-nums flex items-center gap-0.5 ${
                      isUrgent ? 'text-[#DC2626]' : 'text-[#1E1510]'
                    }`}
                  >
                    <Clock className="w-2.5 h-2.5" />
                    {remainingSec}s
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

function QuadrantDiagram({ quadrants }: { quadrants: QuadrantId[] }) {
  const set = new Set(quadrants);
  return (
    <svg viewBox="0 0 28 28" width="26" height="26" className="shrink-0" aria-label={formatQuadrantsLabel(quadrants)}>
      <circle cx="14" cy="14" r="12" fill="#FFFDF7" stroke="#1E1510" strokeWidth="1.8" />
      {/* TL */}
      <path
        d="M14,14 L14,4 A10,10 0 0,0 4,14 Z"
        fill={set.has('tl') ? '#DC2626' : '#F3E8D2'}
      />
      {/* TR */}
      <path
        d="M14,14 L24,14 A10,10 0 0,0 14,4 Z"
        fill={set.has('tr') ? '#DC2626' : '#F3E8D2'}
      />
      {/* BL */}
      <path
        d="M14,14 L4,14 A10,10 0 0,0 14,24 Z"
        fill={set.has('bl') ? '#DC2626' : '#F3E8D2'}
      />
      {/* BR */}
      <path
        d="M14,14 L14,24 A10,10 0 0,0 24,14 Z"
        fill={set.has('br') ? '#DC2626' : '#F3E8D2'}
      />
      <line x1="14" y1="2.5" x2="14" y2="25.5" stroke="#1E1510" strokeWidth="1.1" />
      <line x1="2.5" y1="14" x2="25.5" y2="14" stroke="#1E1510" strokeWidth="1.1" />
    </svg>
  );
}

interface OrderTicketPanelProps {
  order: ActiveCustomerOrder | null;
  pizza?: PizzaInProgress;
  onGoToTalk?: () => void;
}

export const OrderTicketPanel: React.FC<OrderTicketPanelProps> = ({
  order,
  pizza,
  onGoToTalk,
}) => {
  if (!order) {
    return (
      <aside className="bg-[#FFFDF7] arcade-card rounded-2xl p-5 text-sm text-[#57493E]">
        <h3 className="font-display text-lg font-bold text-[#1E1510] mb-1">
          Order Ticket Stand
        </h3>
        <p>Click any hanging ticket on the Order Line above to pin it here.</p>
      </aside>
    );
  }

  if (!order.orderTalkAnswered) {
    return (
      <aside className="bg-[#FFFDF7] arcade-card rounded-2xl p-5">
        <div className="flex items-center justify-between border-b-2 border-[#1E1510]/15 pb-3 mb-4">
          <div>
            <p className="text-xs font-mono font-bold text-[#DC2626] tabular-nums">
              Ticket #{order.ticketNumber}
            </p>
            <h3 className="font-display text-xl font-bold text-[#1E1510]">
              {order.customer.name}
            </h3>
          </div>
          <MessageCircle className="w-6 h-6 text-[#DC2626]" />
        </div>
        <p className="text-sm font-semibold text-[#57493E] leading-relaxed mb-4">
          {order.customer.name} is waiting at the front counter! Talk with them in English first before their ticket prints.
        </p>
        {onGoToTalk && (
          <button
            onClick={onGoToTalk}
            className="w-full py-2.5 px-4 rounded-xl bg-[#DC2626] text-white text-sm font-bold arcade-btn cursor-pointer whitespace-nowrap"
          >
            Answer Customer Now
          </button>
        )}
      </aside>
    );
  }

  const bakeMeta = BAKE_TARGETS[order.spec.bakeTarget];

  return (
    <aside className="bg-[#FFFDF7] arcade-card rounded-2xl overflow-hidden">
      {/* Paper Ticket Top Header */}
      <div className="bg-[#FACC15] border-b-[2.5px] border-[#1E1510] px-5 py-3 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#1E1510] tabular-nums">
            <span>#{order.ticketNumber}</span>
            <span aria-hidden="true">·</span>
            <span>{order.customer.name}</span>
          </div>
          <h3 className="font-display text-xl font-bold text-[#1E1510]">
            {order.spec.pizzaName}
          </h3>
        </div>
        <span className="font-mono text-base font-extrabold text-[#16A34A] bg-white px-2.5 py-1 rounded-lg border-2 border-[#1E1510] tabular-nums">
          ${order.spec.basePrice.toFixed(2)}
        </span>
      </div>

      <div className="p-4 space-y-4">
        {/* Sauce & Cheese */}
        <div className="bg-[#FFF7E6] border-2 border-[#1E1510]/15 rounded-xl p-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#1E1510]">Sauce: {SAUCES[order.spec.sauce].name}</span>
            {pizza?.sauce === order.spec.sauce && pizza.sauceCoverage >= 65 && (
              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
            )}
          </div>
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#1E1510]">Cheese: Mozzarella</span>
            {pizza?.cheese && pizza.cheeseCoverage >= 65 && (
              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
            )}
          </div>
        </div>

        {/* 4-Quadrant Toppings */}
        <div>
          <div className="text-xs font-extrabold text-[#57493E] mb-2">
            Toppings &amp; Quadrants
          </div>
          <div className="space-y-2">
            {order.spec.toppings.map((req, idx) => {
              const meta = TOPPING_MAP[req.toppingId];
              return (
                <div
                  key={`${req.toppingId}-${idx}`}
                  className="flex items-center justify-between py-2 px-3 rounded-xl bg-white border-2 border-[#1E1510]/20"
                >
                  <div className="flex items-center gap-2.5">
                    <ToppingIconBadge toppingId={req.toppingId} />
                    <div>
                      <div className="text-sm font-extrabold text-[#1E1510]">{meta.name}</div>
                      <div className="text-xs font-semibold text-[#57493E]">
                        {formatQuadrantsLabel(req.quadrants)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-sm font-extrabold text-[#1E1510] tabular-nums">
                      ×{req.count}
                    </span>
                    <QuadrantDiagram quadrants={req.quadrants} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bake & Slices */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-[#FFF7E6] border-2 border-[#1E1510]/20 rounded-xl p-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#EA580C] mb-0.5">
              <Flame className="w-3.5 h-3.5" />
              <span>Oven Timer</span>
            </div>
            <div className="text-sm font-extrabold text-[#1E1510]">{bakeMeta.shortLabel}</div>
          </div>
          <div className="bg-[#FFF7E6] border-2 border-[#1E1510]/20 rounded-xl p-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#DC2626] mb-0.5">
              <Scissors className="w-3.5 h-3.5" />
              <span>Slice Count</span>
            </div>
            <div className="text-sm font-extrabold text-[#1E1510] tabular-nums">
              {order.spec.slices} Slices
            </div>
          </div>
        </div>

        {pizza && (
          <div className="flex items-center gap-2 pt-2 border-t-2 border-[#1E1510]/10 text-xs font-bold text-[#57493E]">
            <Utensils className="w-3.5 h-3.5" />
            <span>
              {pizza.stage === 'BUILDING' && 'On Topping Prep Board'}
              {pizza.stage === 'BAKING' && 'Baking in Brick Oven'}
              {pizza.stage === 'READY_TO_CUT' && 'Waiting at Cutting Board'}
              {pizza.stage === 'READY_TO_SERVE' && 'Boxed — Ready at Counter!'}
            </span>
          </div>
        )}
      </div>
    </aside>
  );
};
