'use client';

import Image from 'next/image';
import { FiscalNoteValidator } from '@/components/fiscal-note-validator';
import headerBackgroundImage from '@/app/lib/Image/Imagem de fundo.png';

export default function Home() {
  const headerBackground = {
    src: headerBackgroundImage,
    alt: "Gestão Documental Setor Administrativo"
  };

  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      <main className="container mx-auto p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <header className="flex items-center gap-6 mb-8">
            <div className="relative h-48 w-48 flex-shrink-0">
              <Image
                src={headerBackgroundImage}
                alt={headerBackground.alt}
                fill
                priority
                sizes="192px"
                className="rounded-full object-cover border-2 border-border"
              />
            </div>
            <h1 className="text-4xl font-bold">
              Validador de Nota Fiscal
            </h1>
          </header>

          <FiscalNoteValidator />
        </div>
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Validador de Nota Fiscal. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}
