'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  CheckCircle2,
  FileUp,
  Loader2,
  XCircle,
} from 'lucide-react';
import { useState, useCallback, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { handleExtractData } from '@/app/actions';
import type { FiscalNote, ValidationHistoryItem } from '@/lib/types';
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

const formSchema = z.object({
  documentNumber: z.string().min(1, 'Document number is required.'),
  date: z.string().min(1, 'Date is required.'),
  totalValue: z.coerce
    .number({ invalid_type_error: 'Must be a number' })
    .positive('Total value must be a positive number.'),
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
    },
  });

  const handleFileChange = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith('image/')) {
      toast({
        variant: 'destructive',
        title: 'Invalid File',
        description: 'Please upload an image file.',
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
          });
          toast({
            title: 'Extraction Successful',
            description: 'Fiscal note data has been populated.',
          });
        } else {
          toast({
            variant: 'destructive',
            title: 'Extraction Failed',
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
        let message = 'Fiscal note is valid.';

        if (values.documentNumber.length < 5) {
          status = 'invalid';
          message = 'Invalid Document Number: Must be at least 5 characters.';
        } else if (new Date(values.date).toString() === 'Invalid Date') {
          status = 'invalid';
          message = 'Invalid Date: The date format is not recognized.';
        } else if (values.totalValue <= 1) {
            status = 'invalid';
            message = 'Invalid Total Value: Must be greater than 1.';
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
        <CardTitle>Validate Fiscal Note</CardTitle>
        <CardDescription>
          Upload a document for automatic data extraction or fill in the details
          manually.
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
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-muted-foreground">
                  PNG, JPG, or other image formats
                </p>
              </div>
              <Input
                id="dropzone-file"
                type="file"
                className="hidden"
                accept="image/*"
                onChange={(e) => handleFileChange(e.target.files)}
                disabled={isExtracting}
              />
               {dragActive && <div className="absolute inset-0" onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}></div>}
            </label>
            {isExtracting && (
                <div className="flex items-center justify-center mt-4 text-sm text-muted-foreground">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Extracting data, please wait...
                </div>
            )}
          </form>
          
          <div className="flex items-center space-x-4">
            <div className="flex-1 border-t"></div>
            <span className="text-xs text-muted-foreground uppercase">Or</span>
            <div className="flex-1 border-t"></div>
          </div>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="documentNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Document Number</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 987654321" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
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
                      <FormLabel>Total Value</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="e.g., 123.45" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit" className="w-full !mt-6" disabled={isvalidating}>
                {isvalidating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Validating...
                  </>
                ) : 'Validate Note'}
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
                      {validationResult.status === 'valid' ? 'Validation Successful' : 'Validation Failed'}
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
