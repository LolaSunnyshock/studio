'use client';

import { useState } from 'react';
import { FileText } from 'lucide-react';

import type { ValidationHistoryItem } from '@/lib/types';
import { FiscalNoteValidator } from '@/components/fiscal-note-validator';
import { HistoryLog } from '@/components/history-log';

export default function Home() {
  const [history, setHistory] = useState<ValidationHistoryItem[]>([]);

  const handleNewValidation = (item: ValidationHistoryItem) => {
    setHistory(prev => [item, ...prev.slice(0, 19)]);
  };

  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      <main className="container mx-auto p-4 md:p-8">
        <header className="mb-8 text-center">
          <div className="inline-flex items-center justify-center gap-2 mb-2">
            <FileText className="h-8 w-8 text-primary" />
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              Verificador de Nota Fiscal
            </h1>
          </div>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Extraia dados de notas fiscais automaticamente usando IA e valide-os 
            em tempo real. Envie um documento para começar ou insira os detalhes manualmente.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3">
            <FiscalNoteValidator onValidate={handleNewValidation} />
          </div>
          <div className="lg:col-span-2">
            <HistoryLog history={history} />
          </div>
        </div>
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Verificador de Nota Fiscal. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}
