import {
  BakeTargetId,
  CustomerProfile,
  DifficultyId,
  PizzaOrderSpec,
  QuadrantId,
  SauceId,
  SliceTarget,
  ToppingId,
  ToppingRequirement,
} from '../types/game';

export interface ToppingMeta {
  id: ToppingId;
  name: string;
  shortName: string;
  color: string;
  accentColor: string;
}

export const TOPPINGS: ToppingMeta[] = [
  { id: 'pepperoni', name: 'Pepperoni', shortName: 'Pep', color: '#DC2626', accentColor: '#FCA5A5' },
  { id: 'mushroom', name: 'Mushrooms', shortName: 'Mush', color: '#8C7A6B', accentColor: '#E5DDD5' },
  { id: 'pepper', name: 'Green Peppers', shortName: 'Pepp', color: '#16A34A', accentColor: '#86EFAC' },
  { id: 'olive', name: 'Black Olives', shortName: 'Olive', color: '#27272A', accentColor: '#52525B' },
  { id: 'basil', name: 'Fresh Basil', shortName: 'Basil', color: '#15803D', accentColor: '#4ADE80' },
  { id: 'onion', name: 'Red Onions', shortName: 'Onion', color: '#9333EA', accentColor: '#E9D5FF' },
  { id: 'bacon', name: 'Crispy Bacon', shortName: 'Bacon', color: '#B45309', accentColor: '#FDBA74' },
  { id: 'jalapeno', name: 'Jalapeños', shortName: 'Jala', color: '#65A30D', accentColor: '#BEF264' },
];

export const TOPPING_MAP: Record<ToppingId, ToppingMeta> = TOPPINGS.reduce(
  (acc, t) => {
    acc[t.id] = t;
    return acc;
  },
  {} as Record<ToppingId, ToppingMeta>
);

export const SAUCES: Record<SauceId, { id: SauceId; name: string; shortName: string; color: string }> = {
  marinara: { id: 'marinara', name: 'Classic Marinara', shortName: 'Marinara', color: '#DC2626' },
  garlic: { id: 'garlic', name: 'Garlic White Sauce', shortName: 'Garlic White', color: '#F5E6C8' },
};

export const BAKE_TARGETS: Record<
  BakeTargetId,
  { id: BakeTargetId; label: string; shortLabel: string; min: number; max: number; ideal: number; ticks: number }
> = {
  light: { id: 'light', label: 'Lightly Baked', shortLabel: 'Light (2/4)', min: 34, max: 48, ideal: 41, ticks: 2 },
  golden: { id: 'golden', label: 'Golden Classic', shortLabel: 'Classic (3/4)', min: 54, max: 69, ideal: 62, ticks: 3 },
  crispy: { id: 'crispy', label: 'Well-Done Crispy', shortLabel: 'Crispy (4/4)', min: 74, max: 89, ideal: 82, ticks: 4 },
};

export const DIFFICULTY_CONFIG: Record<
  DifficultyId,
  {
    id: DifficultyId;
    label: string;
    description: string;
    patienceSeconds: number;
    ovenSpeedMultiplier: number;
    spawnIntervalMs: number;
    maxConcurrent: number;
  }
> = {
  relaxed: {
    id: 'relaxed',
    label: 'Practice Shift',
    description: 'Generous patience (155s) and calmer customer arrivals.',
    patienceSeconds: 155,
    ovenSpeedMultiplier: 0.9,
    spawnIntervalMs: 19000,
    maxConcurrent: 3,
  },
  standard: {
    id: 'standard',
    label: 'Original Rush',
    description: 'Classic Papa’s Pizzeria pace—overlapping tickets & sizzling oven timers!',
    patienceSeconds: 95,
    ovenSpeedMultiplier: 1.2,
    spawnIntervalMs: 12500,
    maxConcurrent: 4,
  },
  rush: {
    id: 'rush',
    label: 'Friday Madness',
    description: 'Nonstop counter line, fast-burning brick ovens, and huge rush tips!',
    patienceSeconds: 72,
    ovenSpeedMultiplier: 1.45,
    spawnIntervalMs: 9200,
    maxConcurrent: 4,
  },
};

export const CUSTOMERS: CustomerProfile[] = [
  {
    id: 'maya',
    name: 'Maya',
    role: 'Art Student',
    avatarUrl: '/src/assets/images/customer_maya_1794908971987.jpg',
    favoriteTopping: 'basil',
  },
  {
    id: 'leo',
    name: 'Leo',
    role: 'Bookshop Owner',
    avatarUrl: '/src/assets/images/customer_leo_1794908974329.jpg',
    favoriteTopping: 'pepperoni',
  },
  {
    id: 'sofia',
    name: 'Sofia',
    role: 'Food Blogger',
    avatarUrl: '/src/assets/images/customer_sofia_1794908972580.jpg',
    favoriteTopping: 'mushroom',
  },
  {
    id: 'oliver',
    name: 'Prof. Oliver',
    role: 'English Teacher',
    avatarUrl: '/src/assets/images/customer_oliver_1794908973162.jpg',
    favoriteTopping: 'olive',
  },
];

const PIZZA_TITLES: string[] = [
  'Papa’s Classic',
  'Quad Blast',
  'Pepperoni Rush',
  'Corner Special',
  'Garlic Crunch',
  'Spicy Slice',
  'Garden Medley',
  'Half & Half Pie',
];

const QUADRANT_PRESETS: QuadrantId[][] = [
  ['tl', 'tr', 'bl', 'br'], // Whole
  ['tl', 'bl'],             // Left half
  ['tr', 'br'],             // Right half
  ['tl', 'tr'],             // Top half
  ['bl', 'br'],             // Bottom half
  ['tl'],                   // Top-left quarter
  ['tr'],                   // Top-right quarter
  ['bl'],                   // Bottom-left quarter
  ['br'],                   // Bottom-right quarter
];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function formatQuadrantsLabel(quadrants: QuadrantId[]): string {
  const set = new Set(quadrants);
  if (set.size === 4) return 'Whole Pie';
  if (set.size === 2) {
    if (set.has('tl') && set.has('bl')) return 'Left Half';
    if (set.has('tr') && set.has('br')) return 'Right Half';
    if (set.has('tl') && set.has('tr')) return 'Top Half';
    if (set.has('bl') && set.has('br')) return 'Bottom Half';
  }
  const names: Record<QuadrantId, string> = {
    tl: 'Top-Left',
    tr: 'Top-Right',
    bl: 'Bot-Left',
    br: 'Bot-Right',
  };
  return quadrants.map((q) => names[q]).join(' + ');
}

export function generatePizzaOrderSpec(day: number, favoriteTopping?: ToppingId): PizzaOrderSpec {
  const sauce: SauceId = day >= 2 && Math.random() < 0.35 ? 'garlic' : 'marinara';
  const bakePool: BakeTargetId[] = day === 1 ? ['light', 'golden', 'golden'] : ['light', 'golden', 'crispy'];
  const bakeTarget = pickRandom(bakePool);
  const slices: SliceTarget = day === 1 ? pickRandom([4, 6]) : pickRandom([4, 6, 8]);

  const toppingCountTypes = day === 1 ? 2 : day === 2 ? 3 : pickRandom([3, 4]);
  const shuffledToppings = [...TOPPINGS].sort(() => Math.random() - 0.5);

  const chosenToppings: ToppingId[] = [];
  if (favoriteTopping && Math.random() < 0.65) {
    chosenToppings.push(favoriteTopping);
  }
  for (const t of shuffledToppings) {
    if (chosenToppings.length >= toppingCountTypes) break;
    if (!chosenToppings.includes(t.id)) {
      chosenToppings.push(t.id);
    }
  }

  const requirements: ToppingRequirement[] = chosenToppings.map((toppingId, idx) => {
    let quadrants: QuadrantId[] = ['tl', 'tr', 'bl', 'br'];
    if (day === 1) {
      quadrants = idx === 0 ? ['tl', 'tr', 'bl', 'br'] : pickRandom([['tl', 'bl'], ['tr', 'br'], ['tl', 'tr', 'bl', 'br']]);
    } else {
      quadrants = idx === 0 && Math.random() < 0.5 ? ['tl', 'tr', 'bl', 'br'] : pickRandom(QUADRANT_PRESETS.slice(1));
    }
    const perQuad = quadrants.length === 4 ? 2 : quadrants.length === 2 ? 2 : 3;
    const count = Math.min(8, Math.max(2, quadrants.length * perQuad));
    return { toppingId, quadrants, count };
  });

  const basePrice = 11 + requirements.length * 1.75 + (sauce === 'garlic' ? 1 : 0);

  return {
    pizzaName: pickRandom(PIZZA_TITLES),
    sauce,
    cheese: true,
    toppings: requirements,
    bakeTarget,
    slices,
    basePrice: Number(basePrice.toFixed(2)),
  };
}
