import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { CalendarIcon, Package } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { storageService } from '@/lib/storage';
import { useLocalStorage } from '@/hooks/useLocalStorage';

import { useState, } from 'react';
import React from 'react';
import { bagFormSchema, type BagFormData } from '@/validations/BagFormSchema';
import type { Bag } from '@/types';

interface BagFormProps {
  onBagCreated: (bagId: string) => void;
}

const countryCodes = [
  { value: 'US', label: 'New York (US)' },
  { value: 'US', label: 'United States (US)' },
  { value: 'UK', label: 'United Kingdom (UK)' },
  { value: 'JP', label: 'Japan (JP)' },
  { value: 'KR', label: 'Korea (KR)' },
  { value: 'CN', label: 'China (CN)' },
  { value: 'SG', label: 'Singapore (SG)' },
  { value: 'TH', label: 'Thailand (TH)' },
];

const services = [
  { value: 'EPAQSCT-US-T86-DA', label: 'test điNew York (US)' },
  { value: 'EMS-STANDARD', label: 'EMS Standard' },
  { value: 'EXPRESS-DELIVERY', label: 'Express Delivery' },
  { value: 'ECONOMY-SERVICE', label: 'Economy Service' },
];

export const BagForm = ({ onBagCreated }: BagFormProps) => {
  const { saveBag } = useLocalStorage();
  const [previewSequence, setPreviewSequence] = useState<string>('');
  const [previewBagNo, setPreviewBagNo] = useState<string>('');


  const form = useForm<BagFormData>({
    resolver: zodResolver(bagFormSchema),
    defaultValues: {
      date: new Date(),
      countryCode: '',
      serviceType: '',
    },
  });

  // Get next sequence number for preview
  React.useEffect(() => {
    const nextSequence = storageService.peekBagSequence();
    setPreviewSequence(nextSequence);
  }, []);

  // Update preview bag number when form values change
  React.useEffect(() => {
    const date = form.watch('date');
    const countryCode = form.watch('countryCode');

    if (date && countryCode && previewSequence) {
      const bagNo = storageService.generateFullBagNumber(countryCode, date, previewSequence);
      setPreviewBagNo(bagNo);
    } else {
      setPreviewBagNo('');
    }
  }, [form.watch('date'), form.watch('countryCode'), previewSequence]);

  const onSubmit = (data: BagFormData) => {
    const bagSequence = storageService.getNextBagSequence();
    const bagNo = storageService.generateFullBagNumber(data.countryCode, data.date, bagSequence);

    const bag: Bag = {
      id: crypto.randomUUID(),
      bagNo,
      date: format(data.date, 'yyyy-MM-dd'),
      countryCode: data.countryCode,
      serviceType: data.serviceType,
      bagNumber: bagSequence,
      weight: 0,
      qty: 0,
      createdAt: new Date().toISOString(),
    };

    saveBag(bag);
    onBagCreated(bag.id);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          Tạo túi mới
        </CardTitle>
        <CardDescription>
          Điền thông tin để tạo túi bưu gửi mới
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Ngày</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP", { locale: vi })
                          ) : (
                            <span>Chọn ngày</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date > new Date() || date < new Date("1900-01-01")
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="countryCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mã quốc gia</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn mã quốc gia" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {countryCodes.map((country) => (
                        <SelectItem key={country.value} value={country.value}>
                          {country.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="serviceType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dịch vụ</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn dịch vụ" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {services.map((service) => (
                        <SelectItem key={service.value} value={service.value}>
                          {service.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <FormLabel>Số thứ tự túi</FormLabel>
              <Input value={previewSequence} disabled className="mt-2" />
            </div>

            {previewBagNo && (
              <div>
                <FormLabel>Mã túi sẽ được tạo</FormLabel>
                <Input value={previewBagNo} disabled className="mt-2 font-mono" />
              </div>
            )}

            <Button type="submit" className="w-full" size="lg">
              Mở túi
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};