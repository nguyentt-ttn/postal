import { z } from 'zod';

export const bagFormSchema = z.object({
  date: z.date({
    required_error: "Vui lòng chọn ngày"
  }),
  countryCode: z.string().min(1, "Vui lòng chọn mã quốc gia"),
  serviceType: z.string().min(1, "Vui lòng chọn dịch vụ")
});

export const itemFormSchema = z.object({
  trackingNo: z.string().min(1, "Vui lòng nhập mã bưu gửi"),
  weight: z.coerce.number().min(0.1, "Trọng lượng phải lớn hơn 0")
});

export type BagFormData = z.infer<typeof bagFormSchema>;
export type ItemFormData = z.infer<typeof itemFormSchema>;