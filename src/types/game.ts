export type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'DAY_SUMMARY';

export type StationId = 'ORDER' | 'TOPPING' | 'BAKE' | 'CUT';

export type DifficultyId = 'relaxed' | 'standard' | 'rush';

export type SauceId = 'marinara' | 'garlic';

export type ToppingId =
  | 'pepperoni'
  | 'mushroom'
  | 'pepper'
  | 'olive'
  | 'basil'
  | 'onion'
  | 'bacon'
  | 'jalapeno';

export type QuadrantId = 'tl' | 'tr' | 'bl' | 'br';

export type BakeTargetId = 'light' | 'golden' | 'crispy';

export type SliceTarget = 4 | 6 | 8;

export interface ToppingRequirement {
  toppingId: ToppingId;
  quadrants: QuadrantId[];
  count: number;
}

export interface PizzaOrderSpec {
  pizzaName: string;
  sauce: SauceId;
  cheese: boolean;
  toppings: ToppingRequirement[];
  bakeTarget: BakeTargetId;
  slices: SliceTarget;
  basePrice: number;
}

export interface PlacedTopping {
  id: string;
  toppingId: ToppingId;
  x: number;
  y: number;
  rotation: number;
}

export interface SauceStrokePoint {
  x: number;
  y: number;
}

export interface CheeseSprinkle {
  x: number;
  y: number;
  rotation: number;
}

export interface PizzaCutLine {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Distance from center (0 = dead center, 1 = edge) */
  centerOffset: number;
}

export type PrepStep = 'DOUGH' | 'SAUCE' | 'CHEESE' | 'TOPPINGS';

export interface PizzaInProgress {
  orderId: string;
  prepStep: PrepStep;
  /** 0 to 100 dough stretch progress */
  doughStretched: number;
  sauce: SauceId | null;
  saucePoints: SauceStrokePoint[];
  /** 0 to 100 sauce spread coverage */
  sauceCoverage: number;
  cheese: boolean;
  cheeseSprinkles: CheeseSprinkle[];
  /** 0 to 100 cheese sprinkle coverage */
  cheeseCoverage: number;
  toppings: PlacedTopping[];
  /** 0 to 100+ bake progress */
  bakeProgress: number;
  /** 30 to 100 current hearth temperature; >78 causes burn damage! */
  ovenHeat: number;
  /** 0 to 100 accumulated char/burn damage from flare-ups or overbaking */
  burnDamage: number;
  /** Visual crust rotation angle for spinning the peel in the oven */
  crustRotation: number;
  ovenSlot: number | null;
  cuts: PizzaCutLine[];
  boxStamped: boolean;
  stage: 'BUILDING' | 'BAKING' | 'READY_TO_CUT' | 'READY_TO_SERVE' | 'SERVED';
}

export type TopicFocus = 'mixed' | 'parts_of_speech';

export interface OrderConversationPrompt {
  id: string;
  category:
    | 'Parts of Speech'
    | 'Polite Service'
    | 'Grammar in Context'
    | 'Vocabulary & Idioms'
    | 'Menu Guidance';
  difficulty: 'easy' | 'medium' | 'hard';
  customerLine: string;
  options: string[];
  correctIndex: number;
  correctReaction: string;
  wrongReaction: string;
  englishTip: string;
}

export interface ServeConversationPrompt {
  id: string;
  customerLine: string;
  options: string[];
  correctIndex: number;
  correctReaction: string;
  wrongReaction: string;
  englishTip: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  role: string;
  avatarUrl: string;
  favoriteTopping: ToppingId;
}

export type CustomerStatus =
  | 'WAITING_TO_ORDER'
  | 'TALK_FEEDBACK'
  | 'WAITING_FOR_PIZZA'
  | 'READY_TO_PICKUP'
  | 'SERVED';

export interface ActiveCustomerOrder {
  orderId: string;
  ticketNumber: number;
  customer: CustomerProfile;
  status: CustomerStatus;
  spec: PizzaOrderSpec;
  orderConversation: OrderConversationPrompt;
  serveConversation: ServeConversationPrompt;
  orderTalkAnswered: boolean;
  orderTalkCorrect: boolean | null;
  orderTalkSelectedIndex: number | null;
  orderTalkStartedAt: number;
  fastChatBonus: boolean;
  serveTalkAnswered: boolean;
  serveTalkCorrect: boolean | null;
  serveTalkSelectedIndex: number | null;
  patience: number; // 0 to 100
  maxPatienceSeconds: number;
  arrivedAt: number;
}

export interface OrderEvaluation {
  orderId: string;
  ticketNumber: number;
  customerName: string;
  customerAvatar: string;
  pizzaName: string;
  walkedOut?: boolean;
  conversationScore: number;
  toppingScore: number;
  bakeScore: number;
  cutScore: number;
  patienceScore: number;
  overallScore: number;
  stars: number;
  basePay: number;
  tipEarned: number;
  totalEarned: number;
  customerComment: string;
}

export interface CareerStats {
  day: number;
  totalCash: number;
  ordersCompleted: number;
  englishCorrectCount: number;
  englishTotalCount: number;
  bestDayScore: number;
}
