import { BAKE_TARGETS } from '../data/pizzeriaData';
import { ActiveCustomerOrder, OrderEvaluation, PizzaInProgress, QuadrantId } from '../types/game';

function getPointQuadrant(x: number, y: number): QuadrantId {
  if (x <= 0 && y <= 0) return 'tl';
  if (x > 0 && y <= 0) return 'tr';
  if (x <= 0 && y > 0) return 'bl';
  return 'br';
}

function isInAllowedQuadrants(x: number, y: number, allowed: QuadrantId[]): boolean {
  const q = getPointQuadrant(x, y);
  if (allowed.includes(q)) return true;
  const candidates: QuadrantId[] = [];
  if (x <= 0.08 && y <= 0.08) candidates.push('tl');
  if (x >= -0.08 && y <= 0.08) candidates.push('tr');
  if (x <= 0.08 && y >= -0.08) candidates.push('bl');
  if (x >= -0.08 && y >= -0.08) candidates.push('br');
  return candidates.some((c) => allowed.includes(c));
}

export function evaluateWalkout(order: ActiveCustomerOrder): OrderEvaluation {
  return {
    orderId: order.orderId,
    ticketNumber: order.ticketNumber,
    customerName: order.customer.name,
    customerAvatar: order.customer.avatarUrl,
    pizzaName: order.spec.pizzaName,
    walkedOut: true,
    conversationScore: order.orderTalkCorrect ? 50 : 0,
    toppingScore: 0,
    bakeScore: 0,
    cutScore: 0,
    patienceScore: 0,
    overallScore: 0,
    stars: 0,
    basePay: 0,
    tipEarned: 0,
    totalEarned: 0,
    customerComment: `${order.customer.name} ran out of patience and stormed out!`,
  };
}

export function evaluateOrder(
  order: ActiveCustomerOrder,
  pizza: PizzaInProgress
): OrderEvaluation {
  // 1. Conversation Score
  const orderChatPts = order.orderTalkCorrect ? 60 : 20;
  const serveChatPts = order.serveTalkCorrect ? 30 : 10;
  const fastBonusPts = order.fastChatBonus ? 10 : 0;
  const conversationScore = Math.min(100, orderChatPts + serveChatPts + fastBonusPts);

  // 2. Dough, Sauce, Cheese & 4-Quadrant Toppings
  let toppingScore = 0;
  toppingScore += Math.round((Math.min(100, pizza.doughStretched) / 100) * 6);
  if (pizza.sauce === order.spec.sauce) {
    toppingScore += Math.round((Math.min(100, pizza.sauceCoverage) / 100) * 12);
  } else if (pizza.sauce !== null) {
    toppingScore += 3;
  }
  if (pizza.cheese === order.spec.cheese) {
    toppingScore += Math.round((Math.min(100, pizza.cheeseCoverage) / 100) * 10);
  }

  const reqs = order.spec.toppings;
  const perReqBudget = reqs.length > 0 ? 72 / reqs.length : 72;
  const requestedIds = new Set(reqs.map((r) => r.toppingId));

  let reqEarned = 0;
  for (const req of reqs) {
    const matchingType = pizza.toppings.filter((t) => t.toppingId === req.toppingId);
    let inZoneCount = 0;
    let outZoneCount = 0;
    const hitQuads = new Set<QuadrantId>();

    for (const t of matchingType) {
      if (isInAllowedQuadrants(t.x, t.y, req.quadrants)) {
        inZoneCount++;
        hitQuads.add(getPointQuadrant(t.x, t.y));
      } else {
        outZoneCount++;
      }
    }

    const countDiff = Math.abs(inZoneCount - req.count);
    const countRatio = Math.max(0, 1 - countDiff / Math.max(2, req.count));
    const coverageRatio = req.quadrants.length > 0 ? hitQuads.size / req.quadrants.length : 1;
    const wrongSidePenalty = outZoneCount * 0.22;
    const reqRatio = Math.max(0, countRatio * 0.7 + coverageRatio * 0.3 - wrongSidePenalty);
    reqEarned += perReqBudget * reqRatio;
  }

  const extraWrongPieces = pizza.toppings.filter((t) => !requestedIds.has(t.toppingId)).length;
  const wrongPenalty = Math.min(40, extraWrongPieces * 8);
  toppingScore = Math.round(Math.max(0, Math.min(100, toppingScore + reqEarned - wrongPenalty)));

  // 3. Bake Score (Factors in BOTH target progress AND anti-burn damage!)
  const target = BAKE_TARGETS[order.spec.bakeTarget];
  const bake = pizza.bakeProgress;
  let bakeScore = 0;
  if (bake >= target.min && bake <= target.max) {
    const distFromIdeal = Math.abs(bake - target.ideal);
    const halfWidth = (target.max - target.min) / 2;
    bakeScore = Math.round(100 - (distFromIdeal / Math.max(1, halfWidth)) * 10);
  } else if (bake < target.min) {
    const deficit = target.min - bake;
    bakeScore = Math.max(10, Math.round(82 - deficit * 2.5));
  } else {
    const excess = bake - target.max;
    bakeScore = Math.max(15, Math.round(82 - excess * 2.8));
  }
  // Subtract burnDamage penalty from flare-ups or leaving in too long
  const burnPenalty = Math.round(pizza.burnDamage * 0.75);
  bakeScore = Math.max(8, bakeScore - burnPenalty);

  // 4. Cut Score (Slice count + drag line center accuracy!)
  const targetCuts = order.spec.slices / 2;
  const actualCuts = pizza.cuts.length;
  const cutDiff = Math.abs(actualCuts - targetCuts);
  let cutScore = cutDiff === 0 ? 100 : cutDiff === 1 ? 62 : Math.max(15, 60 - cutDiff * 20);
  if (actualCuts > 0) {
    const avgOffset =
      pizza.cuts.reduce((sum, c) => sum + c.centerOffset, 0) / actualCuts;
    const centerPenalty = Math.min(25, Math.round(avgOffset * 40));
    cutScore = Math.max(15, cutScore - centerPenalty);
  }

  // 5. Patience Score
  const patienceScore = Math.round(Math.max(10, Math.min(100, order.patience)));

  const overallScore = Math.round(
    conversationScore * 0.27 +
      toppingScore * 0.31 +
      bakeScore * 0.22 +
      cutScore * 0.1 +
      patienceScore * 0.1
  );

  const stars = Math.max(1, Math.min(5, Number((overallScore / 20).toFixed(1))));
  const basePay = order.spec.basePrice;
  const speedTip = order.fastChatBonus ? 1.5 : 0;
  const tipEarned = Number(
    ((overallScore >= 55 ? (overallScore / 100) * 7.0 : 0.5) + speedTip).toFixed(2)
  );
  const totalEarned = Number((basePay + tipEarned).toFixed(2));

  let customerComment = '';
  if (pizza.burnDamage >= 45) {
    customerComment = 'Whoa, the crust got scorched by oven flare-ups!';
  } else if (overallScore >= 90) {
    customerComment = 'Super cartoonishly good! Crisp crust, clean slices, awesome English chat!';
  } else if (overallScore >= 76) {
    customerComment = 'Delicious pie and friendly counter service!';
  } else if (overallScore >= 56) {
    customerComment = 'Tasty overall, watch the sauce spread, oven flames, and slice lines!';
  } else {
    customerComment = 'Yikes—that order had a few kitchen mishaps!';
  }

  return {
    orderId: order.orderId,
    ticketNumber: order.ticketNumber,
    customerName: order.customer.name,
    customerAvatar: order.customer.avatarUrl,
    pizzaName: order.spec.pizzaName,
    conversationScore,
    toppingScore,
    bakeScore,
    cutScore,
    patienceScore,
    overallScore,
    stars,
    basePay,
    tipEarned,
    totalEarned,
    customerComment,
  };
}
