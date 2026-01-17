'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  CheckCircle2,
  FileUp,
  Loader2,
  XCircle,
} from 'lucide-react';
import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { handleExtractData } from '@/app/actions';
import type { ValidationHistoryItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';

const formSchema = z.object({
  documentNumber: z.string().min(1, 'O número do documento é obrigatório.'),
  date: z.string().min(1, 'A data é obrigatória.'),
  totalValue: z.coerce
    .number({ invalid_type_error: 'Deve ser um número' })
    .positive('O valor total deve ser um número positivo.'),
  serviceLocation: z.string().min(1, 'O local do serviço é obrigatório.'),
  taxMunicipality: z.string().min(1, 'O município de incidência é obrigatório.'),
  servicoExecutado: z.string().min(1, 'O serviço executado é obrigatório.'),
  numeroAtividade: z.string().optional(),
  porcentagemIss: z.coerce.number().min(0, 'A porcentagem do ISS não pode ser negativa.'),
  valorIss: z.coerce.number().min(0, 'O valor do ISS não pode ser negativo.'),
  porcentagemInss: z.coerce.number().min(0, 'A porcentagem do INSS não pode ser negativa.'),
  valorInss: z.coerce.number().min(0, 'O valor do INSS não pode ser negativo.'),
  valorLiquido: z.coerce.number().min(0, 'O valor líquido não pode ser negativo.'),
});

type ValidationResult = {
  status: 'idle' | 'valid' | 'invalid';
  message: string;
};

interface FiscalNoteValidatorProps {
  onValidate: (item: ValidationHistoryItem) => void;
}

export function FiscalNoteValidator({ onValidate }: FiscalNoteValidatorProps) {
  const [isExtracting, startExtractionTransition] = useTransition();
  const [isvalidating, startValidationTransition] = useTransition();
  const [dragActive, setDragActive] = useState(false);
  const [validationResult, setValidationResult] = useState<ValidationResult>({
    status: 'idle',
    message: '',
  });
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      documentNumber: '',
      date: '',
      totalValue: 0,
      serviceLocation: '',
      taxMunicipality: '',
      servicoExecutado: '',
      numeroAtividade: '',
      porcentagemIss: 0,
      valorIss: 0,
      porcentagemInss: 0,
      valorInss: 0,
      valorLiquido: 0,
    },
  });

  const handleFileChange = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      toast({
        variant: 'destructive',
        title: 'Arquivo Inválido',
        description: 'Por favor, envie um arquivo de imagem ou PDF.',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const documentDataUri = e.target?.result as string;
      startExtractionTransition(async () => {
        setValidationResult({ status: 'idle', message: '' });
        const result = await handleExtractData({ documentDataUri });
        if (result.success && result.data) {
          form.reset({
            documentNumber: result.data.documentNumber,
            date: result.data.date,
            totalValue: result.data.totalValue,
            serviceLocation: result.data.serviceLocation,
            taxMunicipality: result.data.taxMunicipality,
            servicoExecutado: result.data.servicoExecutado,
            numeroAtividade: result.data.numeroAtividade,
            porcentagemIss: result.data.porcentagemIss,
            valorIss: result.data.valorIss,
            porcentagemInss: result.data.porcentagemInss,
            valorInss: result.data.valorInss,
            valorLiquido: result.data.valorLiquido,
          });
          toast({
            title: 'Extração bem-sucedida',
            description: 'Os dados da nota fiscal foram preenchidos.',
          });
        } else {
          toast({
            variant: 'destructive',
            title: 'Falha na Extração',
            description: result.error,
          });
        }
      });
    };
    reader.readAsDataURL(file);
  };
  
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files);
    }
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    startValidationTransition(() => {
      // Simulate API call for validation
      setTimeout(() => {
        let status: 'valid' | 'invalid' = 'valid';
        let message = 'Nota fiscal é válida.';

        if (values.documentNumber.length < 1) {
          status = 'invalid';
          message = 'Número de Documento Inválido: Deve ser preenchido.';
        } else if (new Date(values.date).toString() === 'Invalid Date') {
          status = 'invalid';
          message = 'Data Inválida: O formato da data não é reconhecido.';
        } else if (values.totalValue <= 0) {
            status = 'invalid';
            message = 'Valor Total Inválido: Deve ser maior que 0.';
        } else if (values.servicoExecutado.length < 3) {
            status = 'invalid';
            message = 'Serviço Executado Inválido: Deve ter pelo menos 3 caracteres.';
        } else if (values.valorLiquido > 0 && values.valorLiquido > values.totalValue) {
            status = 'invalid';
            message = 'Valor Líquido não pode ser maior que o Valor Total.';
        }
        
        setValidationResult({ status, message });

        const historyItem: ValidationHistoryItem = {
          ...values,
          id: crypto.randomUUID(),
          status,
          timestamp: new Date().toISOString(),
        };
        onValidate(historyItem);
      }, 1000);
    });
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Validar Nota Fiscal</CardTitle>
        <CardDescription>
          Faça o upload de um documento para extração automática de dados ou preencha os detalhes manualmente.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <form onDragEnter={handleDrag} onSubmit={e => e.preventDefault()}>
            <label
              htmlFor="dropzone-file"
              className={cn(
                'relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted/50 transition-colors',
                dragActive ? 'border-primary bg-primary/10' : 'border-border'
              )}
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <FileUp className="w-10 h-10 mb-3 text-muted-foreground" />
                <p className="mb-2 text-sm text-muted-foreground">
                  <span className="font-semibold">Clique para enviar</span> ou arraste e solte
                </p>
                <p className="text-xs text-muted-foreground">
                  PNG, JPG, PDF, ou outros formatos de imagem
                </p>
              </div>
              <Input
                id="dropzone-file"
                type="file"
                className="hidden"
                accept="image/*,application/pdf"
                onChange={(e) => handleFileChange(e.target.files)}
                disabled={isExtracting}
              />
               {dragActive && <div className="absolute inset-0" onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}></div>}
            </label>
            {isExtracting && (
                <div className="flex items-center justify-center mt-4 text-sm text-muted-foreground">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Extraindo dados, por favor aguarde...
                </div>
            )}
          </form>
          
          <div className="flex items-center space-x-4">
            <div className="flex-1 border-t"></div>
            <span className="text-xs text-muted-foreground uppercase">Ou</span>
            <div className="flex-1 border-t"></div>
          </div>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="documentNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Número do Documento</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 987654321" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data de Emissão</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} readOnly />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="servicoExecutado"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Serviço Executado</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Descrição do serviço" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="serviceLocation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Local de Prestação de Serviço</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., São Paulo" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="taxMunicipality"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Município de Incidência</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., São Paulo" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="numeroAtividade"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Número da Atividade</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 01.07" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="totalValue"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Valor Total</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" placeholder="e.g., 123.45" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="valorIss"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valor do ISS</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="e.g., 6.17" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="porcentagemIss"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>% ISS</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="e.g., 5" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="valorInss"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valor do INSS</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="e.g., 1.23" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="porcentagemInss"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>% INSS</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="e.g., 1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="valorLiquido"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Valor Líquido</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="e.g., 122.22" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full !mt-6" disabled={isvalidating}>
                {isvalidating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Validando...
                  </>
                ) : 'Validar Nota'}
              </Button>
            </form>
          </Form>

          {validationResult.status !== 'idle' && (
            <Card
              className={cn('transition-all', {
                'bg-green-100/50 border-green-500/50 dark:bg-green-900/20 dark:border-green-500/30': validationResult.status === 'valid',
                'bg-red-100/50 border-destructive/50 dark:bg-red-900/20 dark:border-destructive/30': validationResult.status === 'invalid',
              })}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  {validationResult.status === 'valid' ? (
                    <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-500" />
                  ) : (
                    <XCircle className="h-6 w-6 text-destructive" />
                  )}
                  <div className="flex-1">
                    <p className={cn('font-semibold', {
                      'text-green-800 dark:text-green-400': validationResult.status === 'valid',
                      'text-red-800 dark:text-red-400': validationResult.status === 'invalid',
                    })}>
                      {validationResult.status === 'valid' ? 'Validação bem-sucedida' : 'Falha na Validação'}
                    </p>
                    <p className={cn('text-sm', {
                      'text-green-700 dark:text-green-500': validationResult.status === 'valid',
                      'text-red-700 dark:text-red-500': validationResult.status === 'invalid',
                    })}>
                      {validationResult.message}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
