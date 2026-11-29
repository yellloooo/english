import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MessageCircle,
  Pizza,
  Flame,
  Scissors,
  Volume2,
  VolumeX,
  LogOut,
  AlertTriangle,
} from 'lucide-react';
import { ORDER_CONVERSATIONS, SERVE_CONVERSATIONS } from './data/conversations';
import {
  CUSTOMERS,
  DIFFICULTY_CONFIG,
  BAKE_TARGETS,
  generatePizzaOrderSpec,
} from './data/pizzeriaData';
import {
  ActiveCustomerOrder,
  CareerStats,
  DifficultyId,
  GamePhase,
  OrderConversationPrompt,
  OrderEvaluation,
  PizzaCutLine,
  PizzaInProgress,
  PrepStep,
  SauceId,
  ServeConversationPrompt,
  StationId,
  TopicFocus,
  ToppingId,
} from './types/game';
import { evaluateOrder, evaluateWalkout } from './utils/scoring';
import { sound } from './utils/sound';
import { TitleScreen } from './components/TitleScreen';
import { TicketRail } from './components/TicketRail';
import { OrderServeStation } from './components/OrderServeStation';
import { ToppingStation } from './components/ToppingStation';
import { BakeStation } from './components/BakeStation';
import { CutStation } from './components/CutStation';
import { DaySummaryModal } from './components/DaySummaryModal';

const STORAGE_KEY = 'tonys_pizzeria_career_v2';

const DEFAULT_CAREER: CareerStats = {
  day: 1,
  totalCash: 0,
  ordersCompleted: 0,
  englishCorrectCount: 0,
  englishTotalCount: 0,
  bestDayScore: 0,
};

function loadCareer(): CareerStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CAREER;
    const parsed = JSON.parse(raw) as Partial<CareerStats>;
    return { ...DEFAULT_CAREER, ...parsed };
  } catch {
    return DEFAULT_CAREER;
  }
}

function shuffleOrderPrompt(prompt: OrderConversationPrompt): OrderConversationPrompt {
  const indexed = prompt.options.map((text, idx) => ({
    text,
    isCorrect: idx === prompt.correctIndex,
  }));
  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }
  return {
    ...prompt,
    options: indexed.map((item) => item.text),
    correctIndex: indexed.findIndex((item) => item.isCorrect),
  };
}

function shuffleServePrompt(prompt: ServeConversationPrompt): ServeConversationPrompt {
  const indexed = prompt.options.map((text, idx) => ({
    text,
    isCorrect: idx === prompt.correctIndex,
  }));
  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }
  return {
    ...prompt,
    options: indexed.map((item) => item.text),
    correctIndex: indexed.findIndex((item) => item.isCorrect),
  };
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [station, setStation] = useState<StationId>('ORDER');
  const [difficulty, setDifficulty] = useState<DifficultyId>('standard');
  const [topicFocus, setTopicFocus] = useState<TopicFocus>('mixed');
  const [career, setCareer] = useState<CareerStats>(() => loadCareer());
  const [muted, setMuted] = useState(false);

  const [orders, setOrders] = useState<ActiveCustomerOrder[]>([]);
  const [pizzas, setPizzas] = useState<Record<string, PizzaInProgress>>({});
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [evaluations, setEvaluations] = useState<OrderEvaluation[]>([]);
  const [latestEvaluation, setLatestEvaluation] = useState<OrderEvaluation | null>(null);
  const [dayEnglishCorrect, setDayEnglishCorrect] = useState(0);
  const [dayEnglishTotal, setDayEnglishTotal] = useState(0);
  const [dayTargetOrders, setDayTargetOrders] = useState(4);
  const [spawnedCount, setSpawnedCount] = useState(0);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  const ticketCounterRef = useRef(101);
  const usedOrderChatIdsRef = useRef<Set<string>>(new Set());
  const usedServeChatIdsRef = useRef<Set<string>>(new Set());
  const ovenDingedRef = useRef<Set<string>>(new Set());
  const ovenWarnedRef = useRef<Set<string>>(new Set());
  const angryAlarmAtRef = useRef<Map<string, number>>(new Map());
  const lastSpawnAtRef = useRef<number>(Date.now());
  const ordersRef = useRef<ActiveCustomerOrder[]>([]);
  const pizzasRef = useRef<Record<string, PizzaInProgress>>({});

  ordersRef.current = orders;
  pizzasRef.current = pizzas;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(career));
    } catch {
      // Ignore storage errors
    }
  }, [career]);

  const showAlert = useCallback((msg: string) => {
    setAlertMessage(msg);
  }, []);

  useEffect(() => {
    if (!alertMessage) return;
    const t = window.setTimeout(() => setAlertMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [alertMessage]);

  const pickOrderConversation = useCallback(
    (day: number, focus: TopicFocus): OrderConversationPrompt => {
      const allowed = ORDER_CONVERSATIONS.filter((c) => {
        if (focus === 'parts_of_speech' && c.category !== 'Parts of Speech') {
          return false;
        }
        if (day === 1) return c.difficulty !== 'hard';
        return true;
      });
      let pool = allowed.filter((c) => !usedOrderChatIdsRef.current.has(c.id));
      if (pool.length === 0) {
        usedOrderChatIdsRef.current.clear();
        pool = allowed;
      }
      const picked = pool[Math.floor(Math.random() * pool.length)];
      usedOrderChatIdsRef.current.add(picked.id);
      return shuffleOrderPrompt(picked);
    },
    []
  );

  const pickServeConversation = useCallback((): ServeConversationPrompt => {
    let pool = SERVE_CONVERSATIONS.filter((c) => !usedServeChatIdsRef.current.has(c.id));
    if (pool.length === 0) {
      usedServeChatIdsRef.current.clear();
      pool = SERVE_CONVERSATIONS;
    }
    const picked = pool[Math.floor(Math.random() * pool.length)];
    usedServeChatIdsRef.current.add(picked.id);
    return shuffleServePrompt(picked);
  }, []);

  const createCustomerOrder = useCallback(
    (day: number, diff: DifficultyId): ActiveCustomerOrder => {
      const customer = CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)];
      const ticketNumber = ticketCounterRef.current++;
      const orderId = `order-${ticketNumber}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const spec = generatePizzaOrderSpec(day, customer.favoriteTopping);
      const orderConversation = pickOrderConversation(day, topicFocus);
      const serveConversation = pickServeConversation();
      const cfg = DIFFICULTY_CONFIG[diff];

      return {
        orderId,
        ticketNumber,
        customer,
        status: 'WAITING_TO_ORDER',
        spec,
        orderConversation,
        serveConversation,
        orderTalkAnswered: false,
        orderTalkCorrect: null,
        orderTalkSelectedIndex: null,
        orderTalkStartedAt: Date.now(),
        fastChatBonus: false,
        serveTalkAnswered: false,
        serveTalkCorrect: null,
        serveTalkSelectedIndex: null,
        patience: 100,
        maxPatienceSeconds: cfg.patienceSeconds,
        arrivedAt: Date.now(),
      };
    },
    [pickOrderConversation, pickServeConversation, topicFocus]
  );

  const startDayShift = useCallback(
    (dayNumber: number) => {
      const totalForDay = Math.min(7, 3 + dayNumber);
      setOrders([]);
      setPizzas({});
      setEvaluations([]);
      setLatestEvaluation(null);
      setDayEnglishCorrect(0);
      setDayEnglishTotal(0);
      setDayTargetOrders(totalForDay);
      setSpawnedCount(1);
      setSelectedOrderId(null);
      setStation('ORDER');
      setAlertMessage(null);
      ovenDingedRef.current.clear();
      ovenWarnedRef.current.clear();
      angryAlarmAtRef.current.clear();
      ticketCounterRef.current = 100 + dayNumber * 10 + 1;
      setPhase('PLAYING');

      const firstOrder = createCustomerOrder(dayNumber, difficulty);
      setOrders([firstOrder]);
      setSelectedOrderId(firstOrder.orderId);
      lastSpawnAtRef.current = Date.now();
      sound.playDoorbell();
    },
    [difficulty, createCustomerOrder]
  );

  // Real-time game loop: oven baking, flare-ups, burn damage, patience drain, and spawning
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const TICK_MS = 150;
    const cfg = DIFFICULTY_CONFIG[difficulty];

    const interval = window.setInterval(() => {
      const dtSec = TICK_MS / 1000;
      const currentOrders = ordersRef.current;
      const currentPizzas = pizzasRef.current;

      let pizzaChanged = false;
      const nextPizzas: Record<string, PizzaInProgress> = { ...currentPizzas };
      for (const [id, pizza] of Object.entries(currentPizzas)) {
        if (pizza.stage === 'BAKING') {
          pizzaChanged = true;

          // Random brick-oven flare-ups keep players spinning/cooling the hearth!
          const flareChance = 0.045 * cfg.ovenSpeedMultiplier;
          const flareJump = Math.random() < flareChance ? 14 + Math.random() * 14 : 0;
          const steadyHeatDrift = dtSec * 3.8 * cfg.ovenSpeedMultiplier;
          const nextHeat = Math.min(100, Math.max(35, pizza.ovenHeat + steadyHeatDrift + flareJump));

          const heatFactor = nextHeat > 76 ? 1.25 : 1.0;
          const nextProgress = Math.min(
            100,
            pizza.bakeProgress + dtSec * 4.8 * cfg.ovenSpeedMultiplier * heatFactor
          );

          const matchingOrder = currentOrders.find((o) => o.orderId === id);
          const target = matchingOrder ? BAKE_TARGETS[matchingOrder.spec.bakeTarget] : null;
          const overTarget = target ? nextProgress > target.max : false;

          let burnIncrease = 0;
          if (nextHeat > 76) {
            burnIncrease += dtSec * ((nextHeat - 74) * 0.48);
          }
          if (overTarget) {
            burnIncrease += dtSec * 12;
          }
          const nextBurn = Math.min(100, pizza.burnDamage + burnIncrease);

          nextPizzas[id] = {
            ...pizza,
            bakeProgress: nextProgress,
            ovenHeat: nextHeat,
            burnDamage: nextBurn,
          };

          if (matchingOrder && target) {
            if (nextProgress >= target.min && !ovenDingedRef.current.has(id)) {
              ovenDingedRef.current.add(id);
              sound.playOvenDing();
              showAlert(`#${matchingOrder.ticketNumber} is in the Bake Sweet Spot!`);
            }
            if ((overTarget || nextHeat > 82) && !ovenWarnedRef.current.has(id)) {
              ovenWarnedRef.current.add(id);
              sound.playOvenWarning();
              showAlert(`FLARE-UP on #${matchingOrder.ticketNumber}! Cool or pull from oven!`);
            }
          }
        }
      }

      // Drain customer patience & handle angry alarms + walkouts
      const nowMs = Date.now();
      const walkoutOrders: ActiveCustomerOrder[] = [];
      let hasAngryAlarm = false;
      let angryCustomerName = '';
      let angryRemainingSec = 0;

      const nextOrders = currentOrders.map((order) => {
        if (order.status === 'SERVED') return order;
        const isActivelyTalking =
          station === 'ORDER' &&
          selectedOrderId === order.orderId &&
          (!order.orderTalkAnswered || nextPizzas[order.orderId]?.stage === 'READY_TO_SERVE');
        const speedFactor = isActivelyTalking ? 0.35 : 1.0;
        const drain = (100 / order.maxPatienceSeconds) * dtSec * speedFactor;
        const nextPatience = Math.max(0, order.patience - drain);

        if (nextPatience <= 0) {
          walkoutOrders.push(order);
          angryAlarmAtRef.current.delete(order.orderId);
          return { ...order, patience: 0, status: 'SERVED' as const };
        }

        if (nextPatience <= 30) {
          const lastAlarm = angryAlarmAtRef.current.get(order.orderId) ?? 0;
          if (nowMs - lastAlarm >= 4500) {
            angryAlarmAtRef.current.set(order.orderId, nowMs);
            if (!hasAngryAlarm) {
              hasAngryAlarm = true;
              angryCustomerName = order.customer.name;
              angryRemainingSec = Math.max(
                1,
                Math.ceil((nextPatience / 100) * order.maxPatienceSeconds)
              );
            }
          }
        }

        return { ...order, patience: nextPatience };
      });

      if (hasAngryAlarm && walkoutOrders.length === 0) {
        sound.playAngryAlarm();
        showAlert(
          `ALARM! ${angryCustomerName} is getting angry! (${angryRemainingSec}s left)`
        );
      }

      if (walkoutOrders.length > 0) {
        sound.playAngryWalkout();
        const walkoutEvals = walkoutOrders.map((o) => evaluateWalkout(o));
        for (const wo of walkoutOrders) {
          if (nextPizzas[wo.orderId]) {
            pizzaChanged = true;
            nextPizzas[wo.orderId] = {
              ...nextPizzas[wo.orderId],
              stage: 'SERVED',
              ovenSlot: null,
            };
          }
        }
        setEvaluations((prev) => [...prev, ...walkoutEvals]);
        setLatestEvaluation(walkoutEvals[walkoutEvals.length - 1]);
        showAlert(`${walkoutOrders[0].customer.name} stormed out angry!`);
      }

      if (pizzaChanged) {
        setPizzas(nextPizzas);
      }
      setOrders(nextOrders);

      // Spawn new wave customers
      const activeCount = nextOrders.filter((o) => o.status !== 'SERVED').length;
      const elapsedSinceLast = Date.now() - lastSpawnAtRef.current;
      if (spawnedCount < dayTargetOrders && activeCount < cfg.maxConcurrent) {
        const shouldSpawn =
          activeCount === 0 && elapsedSinceLast > 1800
            ? true
            : elapsedSinceLast >= cfg.spawnIntervalMs;
        if (shouldSpawn) {
          const fresh = createCustomerOrder(career.day, difficulty);
          setSpawnedCount((c) => c + 1);
          setOrders((prev) => [...prev, fresh]);
          setSelectedOrderId((prev) => prev || fresh.orderId);
          lastSpawnAtRef.current = Date.now();
          sound.playDoorbell();
          if (station !== 'ORDER') {
            showAlert(`New customer at Order Counter: ${fresh.customer.name}!`);
          }
        }
      }
    }, TICK_MS);

    return () => window.clearInterval(interval);
  }, [
    phase,
    difficulty,
    station,
    selectedOrderId,
    spawnedCount,
    dayTargetOrders,
    career.day,
    createCustomerOrder,
    showAlert,
  ]);

  // Day completion check
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    if (
      evaluations.length >= dayTargetOrders &&
      orders.length > 0 &&
      orders.every((o) => o.status === 'SERVED')
    ) {
      const avgDayScore = Math.round(
        evaluations.reduce((s, e) => s + e.overallScore, 0) / evaluations.length
      );
      setCareer((prev) => ({
        ...prev,
        bestDayScore: Math.max(prev.bestDayScore, avgDayScore),
      }));
      const timer = window.setTimeout(() => {
        setPhase('DAY_SUMMARY');
      }, 950);
      return () => window.clearTimeout(timer);
    }
  }, [phase, evaluations, dayTargetOrders, orders]);

  const handleToggleMute = () => {
    const next = !muted;
    sound.muted = next;
    setMuted(next);
  };

  const handleAnswerOrderChat = (orderId: string, optionIndex: number) => {
    const targetOrder = orders.find((o) => o.orderId === orderId);
    if (!targetOrder || targetOrder.orderTalkSelectedIndex !== null) return;

    const isCorrect = optionIndex === targetOrder.orderConversation.correctIndex;
    const elapsedSec = (Date.now() - targetOrder.orderTalkStartedAt) / 1000;
    const fastChatBonus = isCorrect && elapsedSec <= 9;

    if (isCorrect) sound.playCorrect();
    else sound.playWrong();

    setDayEnglishTotal((n) => n + 1);
    if (isCorrect) setDayEnglishCorrect((n) => n + 1);

    setCareer((prev) => ({
      ...prev,
      englishTotalCount: prev.englishTotalCount + 1,
      englishCorrectCount: prev.englishCorrectCount + (isCorrect ? 1 : 0),
    }));

    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId
          ? {
              ...o,
              status: 'TALK_FEEDBACK',
              orderTalkSelectedIndex: optionIndex,
              orderTalkCorrect: isCorrect,
              fastChatBonus,
              patience: isCorrect ? Math.min(100, o.patience + 8) : Math.max(5, o.patience - 14),
            }
          : o
      )
    );
  };

  const handleConfirmTicketTaken = (orderId: string) => {
    sound.playTicketPrint();
    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId
          ? { ...o, orderTalkAnswered: true, status: 'WAITING_FOR_PIZZA' }
          : o
      )
    );
    setPizzas((prev) => {
      if (prev[orderId]) return prev;
      return {
        ...prev,
        [orderId]: {
          orderId,
          prepStep: 'DOUGH',
          doughStretched: 20,
          sauce: null,
          saucePoints: [],
          sauceCoverage: 0,
          cheese: false,
          cheeseSprinkles: [],
          cheeseCoverage: 0,
          toppings: [],
          bakeProgress: 0,
          ovenHeat: 52,
          burnDamage: 0,
          crustRotation: 0,
          ovenSlot: null,
          cuts: [],
          boxStamped: false,
          stage: 'BUILDING',
        },
      };
    });
    setSelectedOrderId(orderId);
    setStation('TOPPING');
  };

  // Minigame handlers: Dough, Sauce Swirl, Cheese Shake, Toppings
  const handleSetPrepStep = (orderId: string, step: PrepStep) => {
    sound.playPop();
    setPizzas((prev) => {
      const p = prev[orderId];
      if (!p) return prev;
      return { ...prev, [orderId]: { ...p, prepStep: step } };
    });
  };

  const handleStretchDough = (orderId: string) => {
    sound.playPop();
    setPizzas((prev) => {
      const p = prev[orderId];
      if (!p) return prev;
      const nextStretch = Math.min(100, p.doughStretched + 20);
      return {
        ...prev,
        [orderId]: {
          ...p,
          doughStretched: nextStretch,
          prepStep: nextStretch >= 100 && p.prepStep === 'DOUGH' ? 'SAUCE' : p.prepStep,
        },
      };
    });
  };

  const handleSelectSauceType = (orderId: string, sauce: SauceId) => {
    sound.playPop();
    setPizzas((prev) => {
      const p = prev[orderId];
      if (!p) return prev;
      return { ...prev, [orderId]: { ...p, sauce } };
    });
  };

  const handlePaintSauce = (orderId: string, x: number, y: number) => {
    sound.playSquish();
    setPizzas((prev) => {
      const p = prev[orderId];
      if (!p || !p.sauce) return prev;
      // Avoid stacking redundant identical points
      const tooClose = p.saucePoints.some((pt) => Math.hypot(pt.x - x, pt.y - y) < 0.16);
      if (tooClose) return prev;
      const nextPoints = [...p.saucePoints, { x, y }];
      const nextCoverage = Math.min(100, Math.round((nextPoints.length / 18) * 100));
      return {
        ...prev,
        [orderId]: {
          ...p,
          saucePoints: nextPoints,
          sauceCoverage: nextCoverage,
        },
      };
    });
  };

  const handleSprinkleCheese = (orderId: string, x: number, y: number) => {
    sound.playShake();
    setPizzas((prev) => {
      const p = prev[orderId];
      if (!p) return prev;
      const tooClose = p.cheeseSprinkles.some((c) => Math.hypot(c.x - x, c.y - y) < 0.15);
      if (tooClose) return prev;
      const nextSprinkles = [
        ...p.cheeseSprinkles,
        { x, y, rotation: Math.round((Math.random() - 0.5) * 180) },
      ];
      const nextCoverage = Math.min(100, Math.round((nextSprinkles.length / 18) * 100));
      return {
        ...prev,
        [orderId]: {
          ...p,
          cheese: true,
          cheeseSprinkles: nextSprinkles,
          cheeseCoverage: nextCoverage,
        },
      };
    });
  };

  const handleAddTopping = (
    orderId: string,
    toppingId: ToppingId,
    x: number,
    y: number
  ) => {
    sound.playPop();
    setPizzas((prev) => {
      const p = prev[orderId];
      if (!p) return prev;
      const newTopping = {
        id: `top-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        toppingId,
        x,
        y,
        rotation: Math.round((Math.random() - 0.5) * 50),
      };
      return {
        ...prev,
        [orderId]: { ...p, toppings: [...p.toppings, newTopping] },
      };
    });
  };

  const handleUndoTopping = (orderId: string) => {
    sound.playPop();
    setPizzas((prev) => {
      const p = prev[orderId];
      if (!p || p.toppings.length === 0) return prev;
      return {
        ...prev,
        [orderId]: { ...p, toppings: p.toppings.slice(0, -1) },
      };
    });
  };

  const handleClearToppings = (orderId: string) => {
    sound.playPop();
    setPizzas((prev) => {
      const p = prev[orderId];
      if (!p) return prev;
      return { ...prev, [orderId]: { ...p, toppings: [] } };
    });
  };

  const handleSendToOven = (orderId: string) => {
    const usedSlots = new Set(
      Object.values(pizzas)
        .filter((p) => p.stage === 'BAKING' && p.ovenSlot !== null)
        .map((p) => p.ovenSlot as number)
    );
    const freeSlot = [0, 1, 2, 3].find((s) => !usedSlots.has(s));
    if (freeSlot === undefined) return;

    sound.playPop();
    setPizzas((prev) => {
      const p = prev[orderId];
      if (!p) return prev;
      return {
        ...prev,
        [orderId]: {
          ...p,
          stage: 'BAKING',
          ovenSlot: freeSlot,
          ovenHeat: 54,
        },
      };
    });
    setStation('BAKE');
  };

  // Anti-Burn Oven Minigame handlers
  const handleSpinPizza = (orderId: string) => {
    sound.playWhoosh();
    setPizzas((prev) => {
      const p = prev[orderId];
      if (!p) return prev;
      ovenWarnedRef.current.delete(orderId);
      return {
        ...prev,
        [orderId]: {
          ...p,
          crustRotation: (p.crustRotation + 90) % 360,
          ovenHeat: Math.max(42, p.ovenHeat - 16),
        },
      };
    });
  };

  const handleCoolOven = (orderId: string) => {
    sound.playWhoosh();
    setPizzas((prev) => {
      const p = prev[orderId];
      if (!p) return prev;
      ovenWarnedRef.current.delete(orderId);
      return {
        ...prev,
        [orderId]: {
          ...p,
          ovenHeat: Math.max(38, p.ovenHeat - 26),
        },
      };
    });
  };

  const handlePullFromOven = (orderId: string) => {
    sound.playPop();
    setPizzas((prev) => {
      const p = prev[orderId];
      if (!p) return prev;
      return {
        ...prev,
        [orderId]: { ...p, stage: 'READY_TO_CUT', ovenSlot: null },
      };
    });
    setSelectedOrderId(orderId);
    setStation('CUT');
  };

  // Drag-to-Cut Minigame handlers
  const handleCommitCut = (orderId: string, cut: PizzaCutLine) => {
    sound.playSlice();
    setPizzas((prev) => {
      const p = prev[orderId];
      if (!p) return prev;
      return { ...prev, [orderId]: { ...p, cuts: [...p.cuts, cut] } };
    });
  };

  const handleUndoCut = (orderId: string) => {
    sound.playPop();
    setPizzas((prev) => {
      const p = prev[orderId];
      if (!p || p.cuts.length === 0) return prev;
      return { ...prev, [orderId]: { ...p, cuts: p.cuts.slice(0, -1) } };
    });
  };

  const handleResetCuts = (orderId: string) => {
    sound.playPop();
    setPizzas((prev) => {
      const p = prev[orderId];
      if (!p) return prev;
      return { ...prev, [orderId]: { ...p, cuts: [] } };
    });
  };

  const handleStampBox = (orderId: string) => {
    sound.playStamp();
    setPizzas((prev) => {
      const p = prev[orderId];
      if (!p) return prev;
      return { ...prev, [orderId]: { ...p, boxStamped: true } };
    });
  };

  const handleBoxPizza = (orderId: string) => {
    sound.playPop();
    setPizzas((prev) => {
      const p = prev[orderId];
      if (!p) return prev;
      return { ...prev, [orderId]: { ...p, stage: 'READY_TO_SERVE' } };
    });
    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId ? { ...o, status: 'READY_TO_PICKUP' } : o
      )
    );
    setSelectedOrderId(orderId);
    setStation('ORDER');
  };

  const handleAnswerServeChat = (orderId: string, optionIndex: number) => {
    const order = orders.find((o) => o.orderId === orderId);
    const pizza = pizzas[orderId];
    if (!order || !pizza) return;

    const isCorrect = optionIndex === order.serveConversation.correctIndex;
    if (isCorrect) sound.playCashRegister();
    else sound.playWrong();

    setDayEnglishTotal((n) => n + 1);
    if (isCorrect) setDayEnglishCorrect((n) => n + 1);

    const updatedOrder: ActiveCustomerOrder = {
      ...order,
      status: 'SERVED',
      serveTalkAnswered: true,
      serveTalkSelectedIndex: optionIndex,
      serveTalkCorrect: isCorrect,
    };

    const evaluation = evaluateOrder(updatedOrder, pizza);

    setOrders((prev) => prev.map((o) => (o.orderId === orderId ? updatedOrder : o)));
    setPizzas((prev) => ({
      ...prev,
      [orderId]: { ...pizza, stage: 'SERVED' },
    }));
    setEvaluations((prev) => [...prev, evaluation]);
    setLatestEvaluation(evaluation);

    setCareer((prev) => ({
      ...prev,
      totalCash: Number((prev.totalCash + evaluation.totalEarned).toFixed(2)),
      ordersCompleted: prev.ordersCompleted + 1,
      englishTotalCount: prev.englishTotalCount + 1,
      englishCorrectCount: prev.englishCorrectCount + (isCorrect ? 1 : 0),
    }));

    angryAlarmAtRef.current.delete(orderId);
    const remaining = orders.filter((o) => o.orderId !== orderId && o.status !== 'SERVED');
    setSelectedOrderId(remaining[0]?.orderId || null);
  };

  const stationCounts = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'SERVED');
    const needCounter = activeOrders.filter(
      (o) => !o.orderTalkAnswered || pizzas[o.orderId]?.stage === 'READY_TO_SERVE'
    ).length;
    const building = activeOrders.filter(
      (o) => o.orderTalkAnswered && pizzas[o.orderId]?.stage === 'BUILDING'
    ).length;
    const baking = activeOrders.filter(
      (o) => pizzas[o.orderId]?.stage === 'BAKING'
    ).length;
    const ovenUrgent = activeOrders.some((o) => {
      const p = pizzas[o.orderId];
      if (!p || p.stage !== 'BAKING') return false;
      return p.bakeProgress >= BAKE_TARGETS[o.spec.bakeTarget].min;
    });
    const ovenBurning = activeOrders.some((o) => {
      const p = pizzas[o.orderId];
      if (!p || p.stage !== 'BAKING') return false;
      return p.bakeProgress > BAKE_TARGETS[o.spec.bakeTarget].max || p.ovenHeat > 76;
    });
    const cutting = activeOrders.filter(
      (o) => pizzas[o.orderId]?.stage === 'READY_TO_CUT'
    ).length;
    const customerAngry = activeOrders.some((o) => o.patience <= 30);
    return { needCounter, building, baking, cutting, ovenUrgent, ovenBurning, customerAngry };
  }, [orders, pizzas]);

  const availableOvenSlots = 4 - stationCounts.baking;

  if (phase === 'TITLE_MENU') {
    return (
      <TitleScreen
        difficulty={difficulty}
        topicFocus={topicFocus}
        career={career}
        onSelectDifficulty={setDifficulty}
        onSelectTopicFocus={setTopicFocus}
        onStartDay={() => startDayShift(career.day)}
        onResetCareer={() => setCareer(DEFAULT_CAREER)}
      />
    );
  }

  if (phase === 'DAY_SUMMARY') {
    return (
      <DaySummaryModal
        day={career.day}
        evaluations={evaluations}
        dayEnglishCorrect={dayEnglishCorrect}
        dayEnglishTotal={dayEnglishTotal}
        onNextDay={() => {
          const nextDay = career.day + 1;
          setCareer((prev) => ({ ...prev, day: nextDay }));
          startDayShift(nextDay);
        }}
        onBackToTitle={() => {
          setCareer((prev) => ({ ...prev, day: prev.day + 1 }));
          setPhase('TITLE_MENU');
        }}
      />
    );
  }

  const dayRevenue = evaluations.reduce((sum, e) => sum + e.totalEarned, 0);

  return (
    <div className="min-h-screen kitchen-tile-bg text-[#1A120B] flex flex-col">
      {/* Checkered Awning + Arcade HUD */}
      <div className="h-2.5 w-full checker-banner border-b-2 border-[#1A120B]" />
      <header className="bg-[#FFFDF7] border-b-[3px] border-[#1A120B] px-4 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-display text-xl font-bold text-[#EF4444] whitespace-nowrap">
              Tony’s Pizzeria
            </span>
            <span className="text-[#1A120B]/30 font-bold" aria-hidden="true">
              ·
            </span>
            <div className="flex items-center gap-2 text-xs font-mono font-extrabold text-[#1A120B] tabular-nums">
              <span>DAY {career.day}</span>
              <span aria-hidden="true">·</span>
              <span>
                {evaluations.length}/{dayTargetOrders} DONE
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#16A34A]">${dayRevenue.toFixed(2)}</span>
            </div>
          </div>

          <nav
            aria-label="Kitchen stations"
            className="flex items-center gap-2 overflow-x-auto py-0.5"
          >
            {[
              {
                id: 'ORDER' as StationId,
                label: stationCounts.customerAngry ? 'Customer ANGRY!' : 'Order & Serve',
                count: stationCounts.needCounter,
                activeClass: 'bg-[#EF4444] text-white',
                urgent: stationCounts.customerAngry,
                icon: MessageCircle,
              },
              {
                id: 'TOPPING' as StationId,
                label: 'Prep & Top',
                count: stationCounts.building,
                activeClass: 'bg-[#0EA5E9] text-white',
                icon: Pizza,
              },
              {
                id: 'BAKE' as StationId,
                label: stationCounts.ovenBurning
                  ? 'FLARE-UP!'
                  : stationCounts.ovenUrgent
                  ? 'Oven READY!'
                  : 'Brick Oven',
                count: stationCounts.baking,
                activeClass: 'bg-[#F97316] text-white',
                urgent: stationCounts.ovenBurning,
                icon: Flame,
              },
              {
                id: 'CUT' as StationId,
                label: 'Cut & Box',
                count: stationCounts.cutting,
                activeClass: 'bg-[#22C55E] text-[#1A120B]',
                icon: Scissors,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = station === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setStation(tab.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 arcade-btn cursor-pointer whitespace-nowrap shrink-0 ${
                    tab.urgent && !active
                      ? 'bg-[#FEE2E2] text-[#DC2626] oven-urgent'
                      : active
                      ? tab.activeClass
                      : 'bg-white text-[#1A120B]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {tab.count > 0 && (
                    <span className="font-mono text-[11px] tabular-nums">
                      ({tab.count})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleToggleMute}
              className="p-2 rounded-xl bg-white text-[#1A120B] arcade-btn cursor-pointer"
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              title={muted ? 'Unmute sound' : 'Mute sound'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setPhase('TITLE_MENU')}
              className="px-3 py-1.5 rounded-xl bg-white text-xs font-extrabold text-[#1A120B] arcade-btn flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Quit Shift</span>
            </button>
          </div>
        </div>
      </header>

      <TicketRail
        orders={orders}
        pizzas={pizzas}
        selectedOrderId={selectedOrderId}
        onSelectOrder={setSelectedOrderId}
      />

      {alertMessage && (
        <div className="bg-[#FFE169] border-b-2 border-[#1A120B] px-4 py-1.5 text-center">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-xs font-extrabold text-[#1A120B]">
            <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0" />
            <span>{alertMessage}</span>
          </div>
        </div>
      )}

      <main className="flex-1">
        {station === 'ORDER' && (
          <OrderServeStation
            orders={orders}
            pizzas={pizzas}
            selectedOrderId={selectedOrderId}
            latestEvaluation={latestEvaluation}
            onSelectOrder={setSelectedOrderId}
            onAnswerOrderChat={handleAnswerOrderChat}
            onConfirmTicketTaken={handleConfirmTicketTaken}
            onAnswerServeChat={handleAnswerServeChat}
            onDismissEvaluation={() => setLatestEvaluation(null)}
            onNavigateStation={(nextStation, orderId) => {
              if (orderId) setSelectedOrderId(orderId);
              setStation(nextStation);
            }}
          />
        )}

        {station === 'TOPPING' && (
          <ToppingStation
            orders={orders}
            pizzas={pizzas}
            selectedOrderId={selectedOrderId}
            availableOvenSlots={availableOvenSlots}
            onSelectOrder={setSelectedOrderId}
            onSetPrepStep={handleSetPrepStep}
            onStretchDough={handleStretchDough}
            onSelectSauceType={handleSelectSauceType}
            onPaintSauce={handlePaintSauce}
            onSprinkleCheese={handleSprinkleCheese}
            onAddTopping={handleAddTopping}
            onUndoTopping={handleUndoTopping}
            onClearToppings={handleClearToppings}
            onSendToOven={handleSendToOven}
            onGoToOrderStation={(orderId) => {
              if (orderId) setSelectedOrderId(orderId);
              setStation('ORDER');
            }}
          />
        )}

        {station === 'BAKE' && (
          <BakeStation
            orders={orders}
            pizzas={pizzas}
            selectedOrderId={selectedOrderId}
            onSelectOrder={setSelectedOrderId}
            onSpinPizza={handleSpinPizza}
            onCoolOven={handleCoolOven}
            onPullFromOven={handlePullFromOven}
            onGoToTopping={() => setStation('TOPPING')}
          />
        )}

        {station === 'CUT' && (
          <CutStation
            orders={orders}
            pizzas={pizzas}
            selectedOrderId={selectedOrderId}
            onSelectOrder={setSelectedOrderId}
            onCommitCut={handleCommitCut}
            onUndoCut={handleUndoCut}
            onResetCuts={handleResetCuts}
            onStampBox={handleStampBox}
            onBoxPizza={handleBoxPizza}
            onGoToBake={() => setStation('BAKE')}
          />
        )}
      </main>
    </div>
  );
}
