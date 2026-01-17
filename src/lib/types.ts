export interface FiscalNote {
  documentNumber: string;
  date: string;
  totalValue: number;
  serviceLocation: string;
  taxMunicipality: string;
  servicoExecutado: string;
  porcentagemIss: number;
  valorIss: number;
  porcentagemInss: number;
  valorInss: number;
  valorLiquido: number;
}
