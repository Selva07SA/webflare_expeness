export interface Expense {
  id: string;
  groupId?: string;
  date: string;
  name: string;
  purpose: string;
  modeOfPayment: string;
  amount: number;
}

export interface ExpenseFormData {
  date: string;
  name: string;
  purpose: string;
  modeOfPayment: string;
  amount: string;
}

export type PaymentMode = 'cash' | 'gpay' | 'card' | 'upi' | 'other';
