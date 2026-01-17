'use server';

/**
 * @fileOverview Extracts data fields from a fiscal note document using OCR and AI.
 *
 * - extractFiscalNoteData - A function that handles the data extraction process.
 * - ExtractFiscalNoteDataInput - The input type for the extractFiscalNoteData function.
 * - ExtractFiscalNoteDataOutput - The return type for the extractFiscalNoteData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractFiscalNoteDataInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "A fiscal note document, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExtractFiscalNoteDataInput = z.infer<typeof ExtractFiscalNoteDataInputSchema>;

const ExtractFiscalNoteDataOutputSchema = z.object({
  documentNumber: z.string().describe('The document number of the fiscal note.'),
  date: z.string().describe('The emission date of the fiscal note (Data de Emissão).'),
  totalValue: z.number().describe('The total value of the fiscal note (Valor Total).'),
  serviceLocation: z.string().describe('The location where the service was provided (Local de Prestação de Serviço).'),
  taxMunicipality: z.string().describe('The municipality for tax purposes (Município de Incidência).'),
  servicoExecutado: z.string().describe('The service performed (Serviço Executado).'),
  numeroAtividade: z.string().describe('The activity number (Número da Atividade).'),
  porcentagemIss: z.number().describe('The ISS percentage (Porcentagem do ISS).'),
  valorIss: z.number().describe('The ISS value (Valor do ISS).'),
  porcentagemInss: z.number().describe('The INSS percentage (Porcentagem do INSS).'),
  valorInss: z.number().describe('The INSS value (Valor do INSS).'),
  valorLiquido: z.number().describe('The net value of the note (Valor Líquido).'),
});
export type ExtractFiscalNoteDataOutput = z.infer<typeof ExtractFiscalNoteDataOutputSchema>;

export async function extractFiscalNoteData(input: ExtractFiscalNoteDataInput): Promise<ExtractFiscalNoteDataOutput> {
  return extractFiscalNoteDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractFiscalNoteDataPrompt',
  input: {schema: ExtractFiscalNoteDataInputSchema},
  output: {schema: ExtractFiscalNoteDataOutputSchema},
  prompt: `Você é um especialista em extrair dados de notas fiscais.

  Extraia as seguintes informações do documento de nota fiscal:
  - Número do Documento
  - Data de Emissão
  - Valor Total
  - Local de Prestação de Serviço
  - Município de Incidência
  - Serviço Executado
  - Número da Atividade
  - Porcentagem do ISS
  - Valor do ISS
  - Porcentagem do INSS
  - Valor do INSS
  - Valor Líquido

  Use o seguinte documento como fonte de informação:

  Documento: {{media url=documentDataUri}}

  Retorne os dados em formato JSON. Se um campo não for encontrado, retorne um valor padrão apropriado (string vazia para strings, 0 para números).`,
});

const extractFiscalNoteDataFlow = ai.defineFlow(
  {
    name: 'extractFiscalNoteDataFlow',
    inputSchema: ExtractFiscalNoteDataInputSchema,
    outputSchema: ExtractFiscalNoteDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
