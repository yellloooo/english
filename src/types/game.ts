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

export interface PizzaInProgress {
  orderId: string;
  sauce: SauceId | null;
  cheese: boolean;
  toppings: PlacedTopping[];
  /** 0 to 100+, where 34-48 = light, 54-69 = golden, 74-89 = crispy, >92 = burnt */
  bakeProgress: number;
  ovenSlot: number | null;
  cutAngles: number[];
  stage: 'BUILDING' | 'BAKING' | 'READY_TO_CUT' | 'READY_TO_SERVE' | 'SERVED';
}

export interface OrderConversationPrompt {
  id: string;
  category: 'Polite Service' | 'Grammar in Context' | 'Vocabulary & Idioms' | 'Menu Guidance';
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
  conversationScore: number; // 0-100
  toppingScore: number; // 0-100
  bakeScore: number; // 0-100
  cutScore: number; // 0-100
  patienceScore: number; // 0-100
  overallScore: number; // 0-100
  stars: number; // 0 - 5.0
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
