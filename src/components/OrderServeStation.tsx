import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  MessageCircle,
  Star,
  Clock,
  Utensils,
  Zap,
} from 'lucide-react';
import { pizzeriaHeroCounter } from '../assets/images';
import {
  ActiveCustomerOrder,
  OrderEvaluation,
  PizzaInProgress,
  StationId,
} from '../types/game';
import { PizzaVisual } from './PizzaVisual';

interface OrderServeStationProps {
  orders: ActiveCustomerOrder[];
  pizzas: Record<string, PizzaInProgress>;
  selectedOrderId: string | null;
  latestEvaluation: OrderEvaluation | null;
  onSelectOrder: (orderId: string) => void;
  onAnswerOrderChat: (orderId: string, optionIndex: number) => void;
  onConfirmTicketTaken: (orderId: string) => void;
  onAnswerServeChat: (orderId: string, optionIndex: number) => void;
  onDismissEvaluation: () => void;
  onNavigateStation: (station: StationId, orderId?: string) => void;
}

function getMoodLabel(patience: number): { text: string; color: string; bg: string } {
  if (patience >= 65) return { text: 'Happy!', color: 'text-[#15803D]', bg: 'bg-[#DCFCE7]' };
  if (patience >= 35) return { text: 'Waiting...', color: 'text-[#B45309]', bg: 'bg-[#FEF3C7]' };
  return { text: 'Furious!', color: 'text-[#B91C1C]', bg: 'bg-[#FEE2E2]' };
}

export const OrderServeStation: React.FC<OrderServeStationProps> = ({
  orders,
  pizzas,
  selectedOrderId,
  latestEvaluation,
  onSelectOrder,
  onAnswerOrderChat,
  onConfirmTicketTaken,
  onAnswerServeChat,
  onDismissEvaluation,
  onNavigateStation,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(t);
  }, []);

  const activeOrders = orders.filter((o) => o.status !== 'SERVED');

  const focusedOrder =
    activeOrders.find((o) => o.orderId === selectedOrderId) ||
    activeOrders.find((o) => !o.orderTalkAnswered) ||
    activeOrders.find((o) => pizzas[o.orderId]?.stage === 'READY_TO_SERVE') ||
    activeOrders[0] ||
    null;

  const focusedPizza = focusedOrder ? pizzas[focusedOrder.orderId] : undefined;

  const fastBonusRemainingSec =
    focusedOrder && focusedOrder.orderTalkSelectedIndex === null
      ? Math.max(0, 9 - (nowMs - focusedOrder.orderTalkStartedAt) / 1000)
      : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Cartoon Pizzeria Counter & Waiting Line */}
      <div className="lg:col-span-5 space-y-4">
        <div className="relative rounded-3xl overflow-hidden arcade-card bg-[#1A120B]">
          <img
            src={pizzeriaHeroCounter}
            alt="Tony's Pizzeria cartoon counter"
            referrerPolicy="no-referrer"
            className="w-full h-48 sm:h-52 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-4 text-white">
            <div className="text-xs font-extrabold text-[#FACC15]">FRONT COUNTER</div>
            <h2 className="font-display text-xl font-bold">
              Chat in English Before Every Order &amp; Hand-Off!
            </h2>
          </div>
        </div>

        {/* Customer Queue */}
        <div className="bg-[#FFFDF7] arcade-card rounded-3xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-lg font-bold text-[#1A120B]">
              Counter Line
            </h3>
            <span className="text-xs font-mono font-extrabold text-[#DC2626] tabular-nums">
              {activeOrders.length} active
            </span>
          </div>

          {activeOrders.length === 0 ? (
            <div className="py-6 text-center text-sm font-bold text-[#57493E]">
              Counter clear — next hungry customer is coming through the door!
            </div>
          ) : (
            <div className="space-y-2.5">
              <AnimatePresence>
                {activeOrders.map((order) => {
                  const pizza = pizzas[order.orderId];
                  const isSelected = focusedOrder?.orderId === order.orderId;
                  const needsOrderTalk = !order.orderTalkAnswered;
                  const readyToServe = pizza?.stage === 'READY_TO_SERVE';
                  const patiencePct = Math.max(0, Math.round(order.patience));
                  const mood = getMoodLabel(patiencePct);

                  return (
                    <motion.button
                      key={order.orderId}
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 14 }}
                      transition={{ duration: 0.18 }}
                      onClick={() => onSelectOrder(order.orderId)}
                      className={`w-full flex items-center gap-3 p-2.5 rounded-2xl border-[2.5px] text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#FFE169] border-[#1A120B] shadow-[0_3px_0_#1A120B]'
                          : 'bg-white border-[#1A120B]/25 hover:bg-[#FFF7E6]'
                      }`}
                    >
                      <div className="w-13 h-13 rounded-xl overflow-hidden bg-[#FFE9C7] shrink-0 border-2 border-[#1A120B]">
                        <img
                          src={order.customer.avatarUrl}
                          alt={order.customer.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display font-bold text-base text-[#1A120B] truncate">
                            {order.customer.name}
                          </span>
                          <span className="font-mono text-xs font-extrabold text-[#1A120B] tabular-nums shrink-0">
                            #{order.ticketNumber}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-xs mt-0.5">
                          <span
                            className={`font-extrabold ${
                              needsOrderTalk
                                ? 'text-[#DC2626]'
                                : readyToServe
                                ? 'text-[#16A34A]'
                                : 'text-[#57493E]'
                            }`}
                          >
                            {needsOrderTalk
                              ? 'Talk to take order!'
                              : readyToServe
                              ? 'Ready — Serve now!'
                              : pizza?.stage === 'BAKING'
                              ? 'In Brick Oven'
                              : pizza?.stage === 'READY_TO_CUT'
                              ? 'At Cutting Board'
                              : 'On Prep Board'}
                          </span>
                          <span
                            className={`font-mono font-extrabold tabular-nums px-1.5 py-0.5 rounded border border-[#1A120B]/25 ${mood.bg} ${mood.color} ${
                              patiencePct <= 30 ? 'oven-urgent' : ''
                            }`}
                          >
                            {Math.max(0, Math.ceil((order.patience / 100) * order.maxPatienceSeconds))}s
                          </span>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Active Conversation / Serve Flow / Score Card */}
      <div className="lg:col-span-7 space-y-5">
        {latestEvaluation && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.2 }}
            className={`rounded-3xl p-5 arcade-card ${
              latestEvaluation.walkedOut ? 'bg-[#FEE2E2]' : 'bg-[#FFFDF7]'
            }`}
          >
            <div className="flex items-start justify-between gap-4 border-b-2 border-[#1A120B]/15 pb-4 mb-4">
              <div className="flex items-center gap-3">
                <img
                  src={latestEvaluation.customerAvatar}
                  alt={latestEvaluation.customerName}
                  referrerPolicy="no-referrer"
                  className="w-13 h-13 rounded-2xl object-cover border-2 border-[#1A120B]"
                />
                <div>
                  <div
                    className={`text-xs font-extrabold ${
                      latestEvaluation.walkedOut ? 'text-[#DC2626]' : 'text-[#16A34A]'
                    }`}
                  >
                    {latestEvaluation.walkedOut
                      ? `Order #${latestEvaluation.ticketNumber} Walked Out!`
                      : `Order #${latestEvaluation.ticketNumber} Served!`}
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#1A120B]">
                    {latestEvaluation.customerName}’s Score Card
                  </h3>
                  <p className="text-xs font-bold text-[#57493E]">
                    {latestEvaluation.customerComment}
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="flex items-center justify-end gap-1 text-[#D97706] font-extrabold text-xl tabular-nums">
                  <Star className="w-5 h-5 fill-[#FACC15] text-[#1A120B]" />
                  <span>{latestEvaluation.stars.toFixed(1)}</span>
                </div>
                <div
                  className={`font-mono text-base font-extrabold tabular-nums ${
                    latestEvaluation.walkedOut ? 'text-[#DC2626]' : 'text-[#16A34A]'
                  }`}
                >
                  +${latestEvaluation.totalEarned.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-4">
              {[
                { label: 'English', val: latestEvaluation.conversationScore },
                { label: 'Toppings', val: latestEvaluation.toppingScore },
                { label: 'Bake', val: latestEvaluation.bakeScore },
                { label: 'Cut', val: latestEvaluation.cutScore },
                { label: 'Wait', val: latestEvaluation.patienceScore },
              ].map((m) => (
                <div
                  key={m.label}
                  className="bg-[#FFF7E6] border-2 border-[#1A120B] rounded-xl p-2.5 text-center"
                >
                  <div className="text-xs font-extrabold text-[#57493E]">{m.label}</div>
                  <div className="font-mono text-base font-extrabold text-[#1A120B] tabular-nums mt-0.5">
                    {m.val}%
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-xs font-bold text-[#57493E]">
              <span className="font-mono tabular-nums">
                Pie ${latestEvaluation.basePay.toFixed(2)} + Tip ${latestEvaluation.tipEarned.toFixed(2)}
              </span>
              <button
                onClick={onDismissEvaluation}
                className="px-4 py-2 rounded-xl bg-[#1A120B] text-white font-extrabold arcade-btn cursor-pointer whitespace-nowrap"
              >
                OK, Next!
              </button>
            </div>
          </motion.div>
        )}

        {focusedOrder ? (
          <motion.div
            key={focusedOrder.orderId}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="bg-[#FFFDF7] arcade-card rounded-3xl p-5 sm:p-6"
          >
            {/* Customer Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#1A120B]/15 pb-4 mb-5">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#FFE9C7] border-[3px] border-[#1A120B] shadow-[0_3px_0_#1A120B] shrink-0">
                  <img
                    src={focusedOrder.customer.avatarUrl}
                    alt={focusedOrder.customer.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#57493E]">
                    <span>{focusedOrder.customer.role}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">#{focusedOrder.ticketNumber}</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#1A120B]">
                    {focusedOrder.customer.name}
                  </h3>
                  <div className="text-xs font-extrabold mt-0.5">
                    <span className={getMoodLabel(focusedOrder.patience).color}>
                      Mood: {getMoodLabel(focusedOrder.patience).text}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs font-extrabold text-[#57493E]">Time Left</div>
                <div
                  className={`font-mono text-2xl font-extrabold tabular-nums flex items-center justify-end gap-1 ${
                    focusedOrder.patience <= 30 ? 'text-[#DC2626] oven-urgent' : 'text-[#1A120B]'
                  }`}
                >
                  <Clock className="w-5 h-5" />
                  <span>
                    {Math.max(
                      0,
                      Math.ceil((focusedOrder.patience / 100) * focusedOrder.maxPatienceSeconds)
                    )}
                    s
                  </span>
                </div>
              </div>
            </div>

            {/* CASE 1: Talk first before taking order */}
            {!focusedOrder.orderTalkAnswered && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 font-extrabold text-[#DC2626]">
                    <MessageCircle className="w-4 h-4" />
                    Answer {focusedOrder.customer.name} in English to take order!
                  </span>
                  {fastBonusRemainingSec > 0 ? (
                    <span className="flex items-center gap-1 font-mono font-extrabold text-[#B45309] bg-[#FEF3C7] px-2.5 py-0.5 rounded-lg border border-[#1A120B] tabular-nums">
                      <Zap className="w-3.5 h-3.5" />
                      Speed Tip +$1.50 ({fastBonusRemainingSec.toFixed(0)}s)
                    </span>
                  ) : (
                    <span className="font-extrabold text-[#57493E]">
                      {focusedOrder.orderConversation.category}
                    </span>
                  )}
                </div>

                {/* Comic Speech Bubble with Tail */}
                <div className="relative bg-[#FFE169] border-[3px] border-[#1A120B] rounded-2xl p-4 sm:p-5 shadow-[0_4px_0_#1A120B]">
                  <p className="text-base sm:text-lg font-extrabold text-[#1A120B] leading-snug">
                    “{focusedOrder.orderConversation.customerLine}”
                  </p>
                </div>

                {focusedOrder.orderTalkSelectedIndex === null ? (
                  <div className="space-y-2.5">
                    <div className="text-xs font-extrabold text-[#57493E]">
                      Choose the most natural English reply:
                    </div>
                    {focusedOrder.orderConversation.options.map((opt, idx) => (
                      <button
                        key={idx}
                        onClick={() => onAnswerOrderChat(focusedOrder.orderId, idx)}
                        className="w-full text-left px-4 py-3 rounded-xl bg-white hover:bg-[#FFF7E6] arcade-btn flex items-start gap-3 cursor-pointer"
                      >
                        <span className="font-mono text-xs font-extrabold text-white bg-[#EF4444] border-2 border-[#1A120B] px-2 py-0.5 rounded-lg mt-0.5 shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="text-sm sm:text-base font-extrabold text-[#1A120B] leading-snug">
                          {opt}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div
                      className={`rounded-2xl p-4 border-[2.5px] border-[#1A120B] ${
                        focusedOrder.orderTalkCorrect ? 'bg-[#DCFCE7]' : 'bg-[#FEE2E2]'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-extrabold text-sm mb-1.5">
                        {focusedOrder.orderTalkCorrect ? (
                          <>
                            <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
                            <span className="text-[#15803D]">
                              Awesome reply!
                              {focusedOrder.fastChatBonus ? ' (+$1.50 Speed Tip!)' : ''}
                            </span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-5 h-5 text-[#DC2626]" />
                            <span className="text-[#B91C1C]">Oops — patience dropped!</span>
                          </>
                        )}
                      </div>
                      <p className="text-sm font-extrabold text-[#1A120B] mb-2">
                        “
                        {focusedOrder.orderTalkCorrect
                          ? focusedOrder.orderConversation.correctReaction
                          : focusedOrder.orderConversation.wrongReaction}
                        ”
                      </p>
                      {!focusedOrder.orderTalkCorrect && (
                        <p className="text-xs font-extrabold text-[#1A120B] mb-1">
                          Best reply:{' '}
                          {
                            focusedOrder.orderConversation.options[
                              focusedOrder.orderConversation.correctIndex
                            ]
                          }
                        </p>
                      )}
                      <p className="text-xs font-bold text-[#57493E]">
                        Tip: {focusedOrder.orderConversation.englishTip}
                      </p>
                    </div>

                    <button
                      onClick={() => onConfirmTicketTaken(focusedOrder.orderId)}
                      className="w-full py-3.5 px-5 rounded-2xl bg-[#EF4444] text-white font-display font-bold text-lg arcade-btn flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <span>Print Ticket &amp; Make Pizza!</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* CASE 2: Pizza Ready -> Quick Pickup English Chat before serving */}
            {focusedOrder.orderTalkAnswered && focusedPizza?.stage === 'READY_TO_SERVE' && (
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#16A34A]">
                  <Utensils className="w-4 h-4" />
                  <span>Final Hand-off · Answer {focusedOrder.customer.name} to serve food!</span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-5 bg-[#FFE169] border-[3px] border-[#1A120B] rounded-2xl p-4 shadow-[0_4px_0_#1A120B]">
                  <div className="shrink-0">
                    <PizzaVisual
                      sauce={focusedPizza.sauce}
                      cheese={focusedPizza.cheese}
                      toppings={focusedPizza.toppings}
                      bakeProgress={focusedPizza.bakeProgress}
                      burnDamage={focusedPizza.burnDamage}
                      cuts={focusedPizza.cuts}
                      size={130}
                    />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-[#57493E] mb-1">
                      {focusedOrder.customer.name} asks before grabbing the box:
                    </div>
                    <p className="text-base font-extrabold text-[#1A120B] leading-snug">
                      “{focusedOrder.serveConversation.customerLine}”
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {focusedOrder.serveConversation.options.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={() => onAnswerServeChat(focusedOrder.orderId, idx)}
                      className="w-full text-left px-4 py-3 rounded-xl bg-white hover:bg-[#DCFCE7] arcade-btn flex items-start gap-3 cursor-pointer"
                    >
                      <span className="font-mono text-xs font-extrabold text-white bg-[#16A34A] border-2 border-[#1A120B] px-2 py-0.5 rounded-lg mt-0.5 shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="text-sm font-extrabold text-[#1A120B]">{opt}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* CASE 3: Waiting for pizza in kitchen */}
            {focusedOrder.orderTalkAnswered && focusedPizza?.stage !== 'READY_TO_SERVE' && (
              <div className="space-y-4">
                <div className="bg-[#FFF7E6] border-2 border-[#1A120B]/25 rounded-2xl p-4">
                  <div className="text-xs font-extrabold text-[#16A34A] mb-1">
                    Ticket #{focusedOrder.ticketNumber} Active
                  </div>
                  <p className="text-sm font-extrabold text-[#1A120B]">
                    {focusedOrder.customer.name} is waiting for their{' '}
                    {focusedOrder.spec.pizzaName}!
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  {(!focusedPizza || focusedPizza.stage === 'BUILDING') && (
                    <button
                      onClick={() => onNavigateStation('TOPPING', focusedOrder.orderId)}
                      className="px-4 py-2.5 rounded-xl bg-[#0EA5E9] text-white text-sm font-extrabold arcade-btn flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <span>Go to Prep &amp; Toppings</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                  {focusedPizza?.stage === 'BAKING' && (
                    <button
                      onClick={() => onNavigateStation('BAKE', focusedOrder.orderId)}
                      className="px-4 py-2.5 rounded-xl bg-[#F97316] text-white text-sm font-extrabold arcade-btn flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <span>Watch Brick Oven!</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                  {focusedPizza?.stage === 'READY_TO_CUT' && (
                    <button
                      onClick={() => onNavigateStation('CUT', focusedOrder.orderId)}
                      className="px-4 py-2.5 rounded-xl bg-[#22C55E] text-[#1A120B] text-sm font-extrabold arcade-btn flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <span>Drag-Slice at Cut Board!</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <div className="bg-[#FFFDF7] arcade-card rounded-3xl p-8 text-center">
            <h3 className="font-display text-xl font-bold text-[#1A120B] mb-2">
              Counter Clear!
            </h3>
            <p className="text-sm font-bold text-[#57493E]">
              Check the kitchen stations or get ready for the next customer!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
