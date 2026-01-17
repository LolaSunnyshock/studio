'use client';

import Image from 'next/image';
import { FiscalNoteValidator } from '@/components/fiscal-note-validator';
import placeholderImages from '@/app/lib/placeholder-images.json';

export default function Home() {
  const { logo } = placeholderImages;
  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      <main className="container mx-auto p-4 md:p-8">
        <header className="mb-8 flex items-center justify-center gap-6">
            <Image
              src={logo.src}
              alt={logo.alt}
              width={200}
              height={60}
              data-ai-hint={logo['data-ai-hint']}
              priority
              className="object-contain"
            />
            <h1 className="text-3xl font-bold text-foreground">
              Validador de Nota Fiscal
            </h1>
        </header>

        <div className="max-w-3xl mx-auto">
          <FiscalNoteValidator />
        </div>
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Validador de Nota Fiscal. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}
