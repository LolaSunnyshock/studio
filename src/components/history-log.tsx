'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { ValidationHistoryItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

interface HistoryLogProps {
  history: ValidationHistoryItem[];
}

export function HistoryLog({ history }: HistoryLogProps) {
  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  return (
    <Card className="shadow-lg h-full">
      <CardHeader>
        <CardTitle>Histórico de Validações</CardTitle>
        <CardDescription>
          Uma lista cronológica de verificações de validação anteriores.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[820px]">
          {history.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Detalhes</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="font-medium">{item.documentNumber}</div>
                      <div className="text-sm text-muted-foreground truncate" title={item.servicoExecutado}>{item.servicoExecutado}</div>
                      <div className="grid grid-cols-2 gap-x-2 text-sm text-muted-foreground">
                        <div>Total: {formatCurrency(item.totalValue)}</div>
                        <div>Líquido: {formatCurrency(item.valorLiquido)}</div>
                        <div>ISS: {formatCurrency(item.valorIss)} ({item.porcentagemIss}%)</div>
                        <div>INSS: {formatCurrency(item.valorInss)} ({item.porcentagemInss}%)</div>
                      </div>
                       <div className="text-sm text-muted-foreground">
                        {item.serviceLocation}, {item.taxMunicipality}
                      </div>
                      <div className="text-xs text-muted-foreground/80 mt-1">
                        {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                      </div>
                    </TableCell>
                    <TableCell className="text-right align-top">
                      <Badge
                        variant={item.status === 'invalid' ? 'destructive' : 'default'}
                        className={cn(
                          'capitalize',
                          item.status === 'valid'
                            ? 'bg-green-100 text-green-800 border-green-200 hover:bg-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700/50'
                            : ''
                        )}
                      >
                        {item.status === 'valid' ? 'Válido' : 'Inválido'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center h-[200px] text-center p-4 border-2 border-dashed rounded-lg">
              <p className="text-sm text-muted-foreground">Nenhuma validação ainda.</p>
              <p className="text-xs text-muted-foreground">Suas verificações recentes aparecerão aqui.</p>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
