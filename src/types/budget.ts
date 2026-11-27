export type Language = 'en' | 'si';

export type CurrencyCode =
  | 'LKR'
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'INR'
  | 'THB'
  | 'SGD'
  | 'AUD'
  | 'JPY';

export type ExpenseCategory =
  | 'accommodation'
  | 'transport'
  | 'food'
  | 'activities'
  | 'shopping'
  | 'buffer';

export type ExpenseStatus = 'planned' | 'paid';

export type CoverPresetId = 'highlands' | 'coast' | 'city';

export type TripType = 'office' | 'family';

export type ExpenseEntryMode = 'unit' | 'lump';

export interface Traveler {
  id: string;
  name: string;
}

export interface ExpenseItem {
  id: string;
  title: string;
  category: ExpenseCategory;
  subCategory?: string;
  variant?: string;
  entryMode?: ExpenseEntryMode;
  day: number; // 0 = General / Pre-trip, 1..N = Trip Day
  quantity: number;
  unitCost: number;
  status: ExpenseStatus;
  paidById?: string; // Optional legacy field
  notes?: string;
  createdAt: number;
}

export interface Trip {
  id: string;
  title: string;
  destination: string;
  tripType?: TripType;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  currency: CurrencyCode;
  showCents?: boolean;
  targetBudget: number;
  coverPreset: CoverPresetId;
  travelers: Traveler[];
  expenses: ExpenseItem[];
  notes: string;
  updatedAt: number;
}

export type WorkspaceTab = 'ledger' | 'breakdown' | 'share';

export type ShareDetailLevel = 'summary' | 'category' | 'itemized';

export interface ShareConfig {
  detailLevel: ShareDetailLevel;
  includeSettlements: boolean;
  includeNotes: boolean;
  customMessage: string;
  whatsappPhone: string;
  recipientEmail: string;
}
