
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Mail, Plus } from 'lucide-react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { itemFormSchema, type ItemFormData } from '@/validations/BagFormSchema';
import type { PostalItem } from '@/types';
import Swal from 'sweetalert2';

interface ItemFormProps {
  bagId: string;
  onItemAdded: () => void;
}

export const ItemForm = ({ bagId, onItemAdded }: ItemFormProps) => {
  const { saveItem } = useLocalStorage();

  const form = useForm<ItemFormData>({
    resolver: zodResolver(itemFormSchema),
    defaultValues: {
      trackingNo: '',
      weight: 0,
    },
  });

  const onSubmit = async (data: ItemFormData) => {
    const item: PostalItem = {
      id: crypto.randomUUID(),
      bagId,
      trackingNo: data.trackingNo,
      weight: data.weight,
      createdAt: new Date().toISOString(),
    };

    try {
      await saveItem(item);
      form.reset();
      onItemAdded();

      Swal.fire({
        icon: 'success',
        title: 'Bưu gửi đã được thêm thành công!',
        showConfirmButton: false,
        timer: 1500
      });

    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: 'Có lỗi xảy ra!',
        text: 'Không thể thêm bưu gửi. Vui lòng thử lại.',
      });
    }
  };

  return (
    <div>
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Thêm bưu gửi
          </CardTitle>
          <CardDescription>
            Nhập thông tin bưu gửi vào túi
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="trackingNo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mã bưu gửi</FormLabel>
                    <FormControl>
                      <Input placeholder="Nhập mã bưu gửi" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="weight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Trọng lượng (gram)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        step="0.1"
                        placeholder="Nhập trọng lượng"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full" size="lg">
                <Plus className="h-4 w-4 mr-2" />
                Thêm
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card></div>
  );
};