export type CurrencyCode = 'USD' | 'EUR' | 'COP' | 'MXN' | 'ARS' | 'CLP' | 'BRL';

export interface Card {
  id: string;
  name: string;
  bank: string;
  issuer: 'visa' | 'mastercard' | 'amex' | 'apple' | 'other';
  type: 'credit' | 'debit' | 'virtual';
  last4: string;
  balance: number; // Current used balance (for credit) or available cash (for debit)
  creditLimit: number;
  cutoffDay: number; // Día de corte
  paymentDueDay: number; // Día límite de pago
  theme: 'titanium' | 'apple-dark' | 'gold' | 'neon-purple' | 'emerald' | 'sunset' | 'midnight-blue' | 'rose-gold';
  expiryDate: string;
  isLocked: boolean;
  notes?: string;
}

export interface DebtInstallment {
  id: string;
  title: string;
  creditorOrCardId?: string; // ID of card or name of creditor
  totalAmount: number;
  remainingAmount: number;
  totalInstallments: number; // Cuotas totales (e.g. 12)
  paidInstallments: number; // Cuotas pagadas (e.g. 4)
  installmentAmount: number; // Valor de cada cuota mensual
  interestRatePercent?: number; // Tasa de interés mensual/anual
  category: 'music_gear' | 'tech' | 'personal' | 'education' | 'services' | 'vehicle' | 'home' | 'other';
  startDate: string;
  nextPaymentDate: string;
  notes?: string;
  isCompleted: boolean;
  paymentHistory: {
    installmentNumber: number;
    paidDate: string;
    amount: number;
  }[];
}

export interface FixedIncome {
  id: string;
  title: string;
  amount: number;
  frequency: 'monthly' | 'biweekly' | 'weekly';
  payDay: number; // Día del mes
  category: 'salary' | 'freelance' | 'music_royalties' | 'investments' | 'other';
  isActive: boolean;
}

export interface FixedExpense {
  id: string;
  title: string;
  amount: number;
  category: 'rent' | 'utilities' | 'software_subscriptions' | 'music_plugins' | 'food' | 'transport' | 'other';
  dueDay: number;
  isAutoPay: boolean;
  isActive: boolean;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: 'expense' | 'income' | 'debt_payment' | 'transfer';
  category: string;
  cardId?: string;
  debtId?: string;
  date: string;
  notes?: string;
}

export type FLProjectStage = 'idea' | 'arrangement' | 'recording' | 'mixing' | 'mastering' | 'ready' | 'released';

export interface FLProject {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  musicalKey: string;
  genre: 'Trap' | 'House' | 'Lo-Fi' | 'Reggaeton' | 'Drill' | 'Synthwave' | 'Hyperpop' | 'Rock/Indie' | 'Cinematic' | 'Other';
  stage: FLProjectStage;
  color: string;
  flpFileName: string;
  fileSizeMb: number;
  synthAudioPreset: 'trap_808' | 'house_groove' | 'lofi_chill' | 'synthwave_retro' | 'drill_dark' | 'reggaeton_beat';
  customAudioUrl?: string;
  pluginsUsed: string[];
  collaborators: string[];
  stemsChecklist: { id: string; name: string; isReady: boolean }[];
  versions: { version: string; date: string; notes: string }[];
  notes: string;
  rating: number; // 1 to 5
  timeSpentHours: number;
  createdAt: string;
  updatedAt: string;
  isFavorite: boolean;
  tags: string[];
}

export interface QuickNote {
  id: string;
  title: string;
  content: string;
  category: 'general' | 'music_ideas' | 'finance' | 'todo';
  pinned: boolean;
  updatedAt: string;
}

export interface AppWorkspaceState {
  currency: CurrencyCode;
  currencySymbol: string;
  userName: string;
  cards: Card[];
  debts: DebtInstallment[];
  incomes: FixedIncome[];
  fixedExpenses: FixedExpense[];
  transactions: Transaction[];
  flProjects: FLProject[];
  notes: QuickNote[];
  targetSavingsPercentage: number;
}
