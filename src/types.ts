export interface PurchaseItem {
  id: number;
  date: string;
  requester: string;
  reqEmail: string;
  reqPhone?: string;
  teamLead: string;
  tlEmail: string;
  category: string;
  description: string;
  amount: number;
  purchaser: string;
  payStatus: 'New' | 'Accepted' | 'Rejected' | 'Paid' | 'Cancelled';
  status: 'Estimate' | 'Actual';
  timestamp: string;
  filename: string; // Document URL or filename
  puja?: string;
  payTo?: string;
  subCategory?: string;
  estimateId?: number;
  payMode?: string;
  zelleId?: string;
}

export interface LookUpData {
  categories: string[];
  statuses: string[];
  payStatuses: string[];
  purchasers: string[];
  pujas: string[];
  payTos: string[];
  payModes?: string[];
  catSubcats?: Record<string, string[]>;
}

export type RBACRole = 'Chairman' | 'President' | 'Treasurer' | 'Secretary' | 'DBTreasurer' | 'General';

export interface UserContext {
  email: string;
  role: RBACRole;
  isObserver: boolean;
  isExecutive: boolean;
}

export interface BudgetItem {
  category: string;
  budget: number;
  spent: number;
}

export interface EmailNotification {
  id: string;
  recipient: string;
  subject: string;
  body: string;
  sentAt: string;
  type: 'Requester' | 'TeamLead' | 'Treasurer' | 'President' | 'Chairman' | 'DBTreasurer';
}
