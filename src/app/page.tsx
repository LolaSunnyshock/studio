'use client';

import Image from 'next/image';
import { FiscalNoteValidator } from '@/components/fiscal-note-validator';
import placeholderImages from '@/app/lib/placeholder-images.json';

export default function Home() {
  const { headerBackground } = placeholderImages;
  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      <main className="container mx-auto p-4 md:p-8">
        <header className="relative mb-8 flex h-48 items-center justify-center overflow-hidden rounded-lg">
            <Image
              src={headerBackground.src}
              alt={headerBackground.alt}
              fill
              priority
              className="object-cover"
              data-ai-hint={headerBackground['data-ai-hint']}
            />
            <div className="absolute inset-0 bg-black/50" />
            <h1 className="relative z-10 text-4xl font-bold text-white">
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
