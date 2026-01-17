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
  date: z.string().describe('The date of the fiscal note.'),
  totalValue: z.number().describe('The total value of the fiscal note.'),
});
export type ExtractFiscalNoteDataOutput = z.infer<typeof ExtractFiscalNoteDataOutputSchema>;

export async function extractFiscalNoteData(input: ExtractFiscalNoteDataInput): Promise<ExtractFiscalNoteDataOutput> {
  return extractFiscalNoteDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractFiscalNoteDataPrompt',
  input: {schema: ExtractFiscalNoteDataInputSchema},
  output: {schema: ExtractFiscalNoteDataOutputSchema},
  prompt: `You are an expert in extracting data from fiscal notes.

  Extract the following information from the fiscal note document:
  - Document Number
  - Date
  - Total Value

  Use the following document as the source of information:

  Document: {{media url=documentDataUri}}

  Return the data in JSON format.`,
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
