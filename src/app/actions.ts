'use server';

import { extractFiscalNoteData } from '@/ai/flows/extract-fiscal-note-data';
import type { ExtractFiscalNoteDataInput } from '@/ai/flows/extract-fiscal-note-data';

export async function handleExtractData(
  input: ExtractFiscalNoteDataInput
): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    if (!input.documentDataUri.startsWith('data:')) {
      return { success: false, error: 'Invalid data URI format.' };
    }
    const result = await extractFiscalNoteData(input);
    return { success: true, data: result };
  } catch (e: any) {
    console.error('Error extracting fiscal note data:', e);
    return { success: false, error: e.message || 'An unknown error occurred during data extraction.' };
  }
}
