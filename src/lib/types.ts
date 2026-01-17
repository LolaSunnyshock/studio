export interface FiscalNote {
  documentNumber: string;
  date: string;
  totalValue: number;
}

export interface ValidationHistoryItem extends FiscalNote {
  id: string;
  status: 'valid' | 'invalid';
  timestamp: string;
}
