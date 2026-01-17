export interface FiscalNote {
  documentNumber: string;
  date: string;
  totalValue: number;
  serviceLocation: string;
  taxMunicipality: string;
  servicoExecutado: string;
  numeroAtividade: string;
  porcentagemIss: number;
  valorIss: number;
  porcentagemInss: number;
  valorInss: number;
  valorLiquido: number;
}

export interface ValidationHistoryItem extends FiscalNote {
  id: string;
  status: 'valid' | 'invalid';
  timestamp: string;
}
