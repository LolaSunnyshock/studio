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
  return (
    <Card className="shadow-lg h-full">
      <CardHeader>
        <CardTitle>History Log</CardTitle>
        <CardDescription>
          A chronological list of past validation checks.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[520px]">
          {history.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="font-medium">{item.documentNumber}</div>
                      <div className="text-sm text-muted-foreground">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.totalValue)}
                        {' on '}{new Date(item.date).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-muted-foreground/80 mt-1">
                        {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge
                        variant={item.status === 'invalid' ? 'destructive' : 'default'}
                        className={cn(
                          item.status === 'valid' &&
                            'bg-green-100 text-green-800 border-green-200 hover:bg-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700/50'
                        )}
                      >
                        {item.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center h-[200px] text-center p-4 border-2 border-dashed rounded-lg">
              <p className="text-sm text-muted-foreground">No validations yet.</p>
              <p className="text-xs text-muted-foreground">Your recent checks will appear here.</p>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
