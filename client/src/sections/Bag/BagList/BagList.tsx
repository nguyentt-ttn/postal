// import { Button } from '@/components/ui/button';
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
// import { Badge } from '@/components/ui/badge';
// import { Separator } from '@/components/ui/separator';
// import { Package, Mail, Weight, Calendar, Printer, Loader2, Download, Eye } from 'lucide-react';
// import { useLocalStorage } from '@/hooks/useLocalStorage';
// import { storageService } from '@/lib/storage';
// import { format } from 'date-fns';
// import { vi } from 'date-fns/locale';
// import { useAddManifest, usePdfOperations } from '@/hooks/useBagApi';
// import type { CompleteBag } from '@/types';
// import { useState } from 'react';
// import Swal from 'sweetalert2';

// interface BagListProps {
//   onBack: () => void;
// }

// export const BagList = ({ onBack }: BagListProps) => {
//   const { bags, items } = useLocalStorage();
//   const [pdfBase64, setPdfBase64] = useState<string>('');

//   const addManifestMutation = useAddManifest();
//   const { downloadPdf, previewPdf } = usePdfOperations();

//   const isClosing = addManifestMutation.isPending;

//   const completeBags: CompleteBag[] = bags.map(bag => {
//     const bagItems = items.filter(item => item.bagId === bag.id);
//     const totalWeight = bagItems.reduce((sum, item) => sum + item.weight, 0);

//     return {
//       ...bag,
//       items: bagItems,
//       weight: totalWeight,
//       qty: bagItems.length,
//     };
//   });

//   const handleCloseBags = async () => {
//     if (completeBags.length === 0) {
//       console.error('Không có túi nào để đóng');
//       return;
//     }

//     try {
//       // Prepare data for API (addManifest + getMailbag)
//       const manifestData = {
//         Bags: completeBags.map(bag => ({
//           BagNo: bag.bagNo,
//           CountryCode: bag.countryCode,
//           Weight: bag.weight,
//           Qty: bag.qty,
//           ServiceType: bag.serviceType,
//         })),
//         Parcels: completeBags.flatMap(bag =>
//           bag.items.map(item => ({
//             TrackingNo: item.trackingNo,
//             Weight: item.weight,
//           }))
//         ),
//       };

//       console.log('Prepared manifest data:', JSON.stringify(manifestData, null, 2));

//       // Call combined API (addManifest + getMailbag)
//       const result = await addManifestMutation.mutateAsync(manifestData);

//       if (!result.success) {
//         throw new Error(result.error || 'Failed to process manifest');
//       }

//       console.log('API result:', result);

//       // Extract PDF base64 from response
//       const { addManifest, getMailbag } = result.data as {
//         addManifest: { Status: string;[key: string]: unknown };
//         getMailbag: string;
//       };

//       if (addManifest.Status === 'success' && getMailbag) {
//         // Store PDF base64 for download/preview
//         setPdfBase64(getMailbag);

//         // Auto download PDF
//         const filename = `mailbag_${format(new Date(), 'yyyyMMdd_HHmmss')}.pdf`;
//         downloadPdf(getMailbag, filename);
//         Swal.fire({
//           icon: 'success',
//           title: 'Đóng túi thành công! PDF đã được tạo.',
//           showConfirmButton: false,
//           timer: 1500
//         });

//         // Clear all data after successful closing
//         setTimeout(() => {
//           storageService.clearAll();
//           // window.location.reload();
//         }, 3000);
//       } else {
//         throw new Error('Manifest processed but PDF generation failed');
//       }

//     } catch (error) {
//       console.error('Error closing bags:', error);
//       Swal.fire({
//         icon: 'error',
//         title: error instanceof Error ? error.message : 'Có lỗi xảy ra khi đóng túi',
//         showConfirmButton: false,
//         timer: 1500
//       });
//     }
//   };

//   const handleDownloadPdf = () => {
//     if (pdfBase64) {
//       const filename = `mailbag_${format(new Date(), 'yyyyMMdd_HHmmss')}.pdf`;
//       downloadPdf(pdfBase64, filename);
//     }
//   };

//   const handlePreviewPdf = () => {
//     if (pdfBase64) {
//       const pdfUrl = previewPdf(pdfBase64);
//       window.open(pdfUrl, '_blank');
//     }
//   };

//   if (completeBags.length === 0) {
//     return (
//       <Card className="w-full max-w-4xl mx-auto">
//         <CardContent className="p-6">
//           <div className="text-center py-8">
//             <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
//             <h3 className="text-lg font-medium mb-2">Chưa có túi nào</h3>
//             <p className="text-muted-foreground mb-4">Tạo túi mới để bắt đầu</p>
//             <Button onClick={onBack}>Tạo túi mới</Button>
//           </div>
//         </CardContent>
//       </Card>
//     );
//   }

//   return (
//     <div className="w-full max-w-6xl mx-auto space-y-6">
//       <Card>
//         <CardHeader>
//           <CardTitle className="flex items-center gap-2">
//             <Package className="h-5 w-5" />
//             Danh sách túi bưu gửi
//           </CardTitle>
//           <CardDescription>
//             Tổng cộng: {completeBags.length} túi, {completeBags.reduce((sum, bag) => sum + bag.qty, 0)} bưu gửi
//           </CardDescription>
//         </CardHeader>
//         <CardContent>
//           <div className="grid gap-4">
//             {completeBags.map((bag) => (
//               <Card key={bag.id} className="border-l-4 border-l-primary">
//                 <CardHeader>
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center gap-3">
//                       <Badge variant="secondary" className="font-mono text-xs">
//                         {bag.bagNo}
//                       </Badge>
//                       <div className="flex items-center gap-2 text-sm text-muted-foreground">
//                         <Calendar className="h-4 w-4" />
//                         {format(new Date(bag.date), 'dd/MM/yyyy', { locale: vi })}
//                       </div>
//                     </div>
//                     <div className="flex items-center gap-2">
//                       <Badge variant="outline">{bag.countryCode}</Badge>
//                       <Badge variant="outline">{bag.serviceType}</Badge>
//                     </div>
//                   </div>
//                 </CardHeader>
//                 <CardContent>
//                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
//                     <div className="flex items-center gap-2">
//                       <Mail className="h-4 w-4 text-muted-foreground" />
//                       <span className="text-sm">{bag.qty} bưu gửi</span>
//                     </div>
//                     <div className="flex items-center gap-2">
//                       <Weight className="h-4 w-4 text-muted-foreground" />
//                       <span className="text-sm">{bag.weight.toFixed(2)}g</span>
//                     </div>
//                   </div>

//                   {bag.items.length > 0 && (
//                     <>
//                       <Separator className="my-3" />
//                       <div className="space-y-2">
//                         <h4 className="text-sm font-medium">Chi tiết bưu gửi:</h4>
//                         <div className="grid gap-2 max-h-32 overflow-y-auto">
//                           {bag.items.map((item) => (
//                             <div key={item.id} className="flex items-center justify-between text-sm bg-muted/50 rounded p-2">
//                               <span className="font-mono">{item.trackingNo}</span>
//                               <span>{item.weight}g</span>
//                             </div>
//                           ))}
//                         </div>
//                       </div>
//                     </>
//                   )}
//                 </CardContent>
//               </Card>
//             ))}
//           </div>

//           <Separator className="my-6" />

//           <div className="flex justify-between items-center">
//             <div className="flex gap-2">
//               <Button variant="outline" onClick={onBack}>
//                 Thêm túi mới
//               </Button>

//               {/* PDF Action Buttons - Only show if PDF is available */}
//               {pdfBase64 && (
//                 <>
//                   <Button
//                     variant="outline"
//                     size="sm"
//                     onClick={handleDownloadPdf}
//                     className="flex items-center gap-2"
//                   >
//                     <Download className="h-4 w-4" />
//                     Tải PDF
//                   </Button>
//                   <Button
//                     variant="outline"
//                     size="sm"
//                     onClick={handlePreviewPdf}
//                     className="flex items-center gap-2"
//                   >
//                     <Eye className="h-4 w-4" />
//                     Xem PDF
//                   </Button>
//                 </>
//               )}
//             </div>

//             <Button
//               onClick={handleCloseBags}
//               size="lg"
//               className="flex items-center gap-2"
//               disabled={isClosing || completeBags.length === 0}
//             >
//               {isClosing ? (
//                 <Loader2 className="h-4 w-4 animate-spin" />
//               ) : (
//                 <Printer className="h-4 w-4" />
//               )}
//               {isClosing ? 'Đang xử lý...' : 'Đóng túi và in mã'}
//             </Button>
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   );
// };

///
// import { Button } from '@/components/ui/button';
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
// import { Badge } from '@/components/ui/badge';
// import { Separator } from '@/components/ui/separator';
// import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
// import { Input } from '@/components/ui/input';
// import { Package, Mail, Weight, Calendar, Printer, Loader2, Download, Eye, Plus } from 'lucide-react';
// import { useLocalStorage } from '@/hooks/useLocalStorage';
// import { storageService } from '@/lib/storage';
// import { format } from 'date-fns';
// import { vi } from 'date-fns/locale';
// import { useAddManifest, usePdfOperations } from '@/hooks/useBagApi';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { itemFormSchema, type ItemFormData } from '@/validations/BagFormSchema';
// import type { CompleteBag, PostalItem } from '@/types';
// import { useState } from 'react';
// import Swal from 'sweetalert2';

// interface BagListProps {
//   onBack: () => void;
// }

// export const BagList = ({ onBack }: BagListProps) => {
//   const { bags, items, saveItem } = useLocalStorage();
//   const [pdfBase64, setPdfBase64] = useState<string>('');
//   const [selectedBagId, setSelectedBagId] = useState<string>('');

//   const addManifestMutation = useAddManifest();
//   const { downloadPdf, previewPdf } = usePdfOperations();

//   const isClosing = addManifestMutation.isPending;

//   const form = useForm<ItemFormData>({
//     resolver: zodResolver(itemFormSchema),
//     defaultValues: {
//       trackingNo: '',
//       weight: 0,
//     },
//   });

//   const completeBags: CompleteBag[] = bags.map(bag => {
//     const bagItems = items.filter(item => item.bagId === bag.id);
//     const totalWeight = bagItems.reduce((sum, item) => sum + item.weight, 0);

//     return {
//       ...bag,
//       items: bagItems,
//       weight: totalWeight,
//       qty: bagItems.length,
//     };
//   });

//   const onSubmitItem = async (data: ItemFormData) => {
//     if (!selectedBagId) {
//       Swal.fire({
//         icon: 'warning',
//         title: 'Chưa chọn túi!',
//         text: 'Vui lòng chọn túi để thêm bưu gửi.',
//       });
//       return;
//     }

//     const item: PostalItem = {
//       id: crypto.randomUUID(),
//       bagId: selectedBagId,
//       trackingNo: data.trackingNo,
//       weight: data.weight,
//       createdAt: new Date().toISOString(),
//     };

//     try {
//       await saveItem(item);
//       form.reset();

//       Swal.fire({
//         icon: 'success',
//         title: 'Bưu gửi đã được thêm thành công!',
//         showConfirmButton: false,
//         timer: 1500
//       });

//     } catch (err) {
//       console.error(err);
//       Swal.fire({
//         icon: 'error',
//         title: 'Có lỗi xảy ra!',
//         text: 'Không thể thêm bưu gửi. Vui lòng thử lại.',
//       });
//     }
//   };

//   const handleCloseBags = async () => {
//     if (completeBags.length === 0) {
//       console.error('Không có túi nào để đóng');
//       return;
//     }

//     try {
//       // Prepare data for API (addManifest + getMailbag)
//       const manifestData = {
//         Bags: completeBags.map(bag => ({
//           BagNo: bag.bagNo,
//           CountryCode: bag.countryCode,
//           Weight: bag.weight,
//           Qty: bag.qty,
//           ServiceType: bag.serviceType,
//         })),
//         Parcels: completeBags.flatMap(bag => 
//           bag.items.map(item => ({
//             TrackingNo: item.trackingNo,
//             Weight: item.weight,
//           }))
//         ),
//       };

//       console.log('Prepared manifest data:', JSON.stringify(manifestData, null, 2));

//       // Call combined API (addManifest + getMailbag)
//       const result = await addManifestMutation.mutateAsync(manifestData);

//       if (!result.success) {
//         throw new Error(result.error || 'Failed to process manifest');
//       }

//       console.log('API result:', result);

//       // Extract PDF base64 from response
//       const { addManifest, getMailbag } = result.data as {
//         addManifest: { Status: string; [key: string]: unknown };
//         getMailbag: string;
//       };

//       if (addManifest.Status === 'success' && getMailbag) {
//         // Store PDF base64 for download/preview
//         setPdfBase64(getMailbag);

//         // Auto download PDF
//         const filename = `mailbag_${format(new Date(), 'yyyyMMdd_HHmmss')}.pdf`;
//         downloadPdf(getMailbag, filename);

//         console.log('Đóng túi thành công! PDF đã được tạo.');

//         // Clear all data after successful closing
//         setTimeout(() => {
//           storageService.clearAll();
//           window.location.reload();
//         }, 3000);
//       } else {
//         throw new Error('Manifest processed but PDF generation failed');
//       }

//     } catch (error) {
//       console.error('Error closing bags:', error);
//       // You can add toast notification here
//       alert(error instanceof Error ? error.message : 'Có lỗi xảy ra khi đóng túi');
//     }
//   };

//   const handleDownloadPdf = () => {
//     if (pdfBase64) {
//       const filename = `mailbag_${format(new Date(), 'yyyyMMdd_HHmmss')}.pdf`;
//       downloadPdf(pdfBase64, filename);
//     }
//   };

//   const handlePreviewPdf = () => {
//     if (pdfBase64) {
//       const pdfUrl = previewPdf(pdfBase64);
//       window.open(pdfUrl, '_blank');
//     }
//   };

//   if (completeBags.length === 0) {
//     return (
//       <Card className="w-full max-w-4xl mx-auto">
//         <CardContent className="p-6">
//           <div className="text-center py-8">
//             <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
//             <h3 className="text-lg font-medium mb-2">Chưa có túi nào</h3>
//             <p className="text-muted-foreground mb-4">Tạo túi mới để bắt đầu</p>
//             <Button onClick={onBack}>Tạo túi mới</Button>
//           </div>
//         </CardContent>
//       </Card>
//     );
//   }

//   return (
//     <div className="w-full max-w-6xl mx-auto space-y-6">
//       {/* Add Item Form */}
//       <Card>
//         <CardHeader>
//           <CardTitle className="flex items-center gap-2">
//             <Mail className="h-5 w-5" />
//             Thêm bưu gửi
//           </CardTitle>
//           <CardDescription>
//             Chọn túi và nhập thông tin bưu gửi
//           </CardDescription>
//         </CardHeader>
//         <CardContent>
//           <Form {...form}>
//             <form onSubmit={form.handleSubmit(onSubmitItem)} className="space-y-4">
//               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                 <div className="space-y-2">
//                   <label className="text-sm font-medium">Chọn túi</label>
//                   <select
//                     value={selectedBagId}
//                     onChange={(e) => setSelectedBagId(e.target.value)}
//                     className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
//                   >
//                     <option value="">-- Chọn túi --</option>
//                     {completeBags.map((bag) => (
//                       <option key={bag.id} value={bag.id}>
//                         {bag.bagNo} ({bag.countryCode}) - {bag.qty} items
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 <FormField
//                   control={form.control}
//                   name="trackingNo"
//                   render={({ field }) => (
//                     <FormItem>
//                       <FormLabel>Mã bưu gửi</FormLabel>
//                       <FormControl>
//                         <Input placeholder="Nhập mã bưu gửi" {...field} />
//                       </FormControl>
//                       <FormMessage />
//                     </FormItem>
//                   )}
//                 />

//                 <FormField
//                   control={form.control}
//                   name="weight"
//                   render={({ field }) => (
//                     <FormItem>
//                       <FormLabel>Trọng lượng (gram)</FormLabel>
//                       <FormControl>
//                         <Input
//                           type="number"
//                           min="0"
//                           step="0.1"
//                           placeholder="Nhập trọng lượng"
//                           {...field}
//                           onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
//                         />
//                       </FormControl>
//                       <FormMessage />
//                     </FormItem>
//                   )}
//                 />
//               </div>

//               <Button type="submit" className="w-full md:w-auto">
//                 <Plus className="h-4 w-4 mr-2" />
//                 Thêm bưu gửi
//               </Button>
//             </form>
//           </Form>
//         </CardContent>
//       </Card>

//       {/* Bag List */}
//       <Card>
//         <CardHeader>
//           <CardTitle className="flex items-center gap-2">
//             <Package className="h-5 w-5" />
//             Danh sách túi bưu gửi
//           </CardTitle>
//           <CardDescription>
//             Tổng cộng: {completeBags.length} túi, {completeBags.reduce((sum, bag) => sum + bag.qty, 0)} bưu gửi
//           </CardDescription>
//         </CardHeader>
//         <CardContent>
//           <div className="grid gap-4">
//             {completeBags.map((bag) => (
//               <Card key={bag.id} className={`border-l-4 ${selectedBagId === bag.id ? 'border-l-primary bg-primary/5' : 'border-l-muted'}`}>
//                 <CardHeader>
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center gap-3">
//                       <Badge variant="secondary" className="font-mono text-xs">
//                         {bag.bagNo}
//                       </Badge>
//                       <div className="flex items-center gap-2 text-sm text-muted-foreground">
//                         <Calendar className="h-4 w-4" />
//                         {format(new Date(bag.date), 'dd/MM/yyyy', { locale: vi })}
//                       </div>
//                     </div>
//                     <div className="flex items-center gap-2">
//                       <Badge variant="outline">{bag.countryCode}</Badge>
//                       <Badge variant="outline">{bag.serviceType}</Badge>
//                       <Button
//                         variant={selectedBagId === bag.id ? "default" : "outline"}
//                         size="sm"
//                         onClick={() => setSelectedBagId(selectedBagId === bag.id ? '' : bag.id)}
//                       >
//                         {selectedBagId === bag.id ? 'Đã chọn' : 'Chọn'}
//                       </Button>
//                     </div>
//                   </div>
//                 </CardHeader>
//                 <CardContent>
//                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
//                     <div className="flex items-center gap-2">
//                       <Mail className="h-4 w-4 text-muted-foreground" />
//                       <span className="text-sm">{bag.qty} bưu gửi</span>
//                     </div>
//                     <div className="flex items-center gap-2">
//                       <Weight className="h-4 w-4 text-muted-foreground" />
//                       <span className="text-sm">{bag.weight.toFixed(2)}g</span>
//                     </div>
//                   </div>

//                   {bag.items.length > 0 && (
//                     <>
//                       <Separator className="my-3" />
//                       <div className="space-y-2">
//                         <h4 className="text-sm font-medium">Chi tiết bưu gửi:</h4>
//                         <div className="grid gap-2 max-h-32 overflow-y-auto">
//                           {bag.items.map((item) => (
//                             <div key={item.id} className="flex items-center justify-between text-sm bg-muted/50 rounded p-2">
//                               <span className="font-mono">{item.trackingNo}</span>
//                               <span>{item.weight}g</span>
//                             </div>
//                           ))}
//                         </div>
//                       </div>
//                     </>
//                   )}
//                 </CardContent>
//               </Card>
//             ))}
//           </div>

//           <Separator className="my-6" />

//           <div className="flex justify-between items-center">
//             <div className="flex gap-2">
//               <Button variant="outline" onClick={onBack}>
//                 Thêm túi mới
//               </Button>

//               {/* PDF Action Buttons - Only show if PDF is available */}
//               {pdfBase64 && (
//                 <>
//                   <Button 
//                     variant="outline" 
//                     size="sm"
//                     onClick={handleDownloadPdf}
//                     className="flex items-center gap-2"
//                   >
//                     <Download className="h-4 w-4" />
//                     Tải PDF
//                   </Button>
//                   <Button 
//                     variant="outline" 
//                     size="sm"
//                     onClick={handlePreviewPdf}
//                     className="flex items-center gap-2"
//                   >
//                     <Eye className="h-4 w-4" />
//                     Xem PDF
//                   </Button>
//                 </>
//               )}
//             </div>

//             <Button 
//               onClick={handleCloseBags} 
//               size="lg" 
//               className="flex items-center gap-2"
//               disabled={isClosing || completeBags.length === 0}
//             >
//               {isClosing ? (
//                 <Loader2 className="h-4 w-4 animate-spin" />
//               ) : (
//                 <Printer className="h-4 w-4" />
//               )}
//               {isClosing ? 'Đang xử lý...' : 'Đóng túi và in mã'}
//             </Button>
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   );
// };


/////////////////////////// bản ok
// import { Button } from '@/components/ui/button';
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
// import { Badge } from '@/components/ui/badge';
// import { Separator } from '@/components/ui/separator';
// import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
// import { Input } from '@/components/ui/input';
// import { Package, Mail, Weight, Calendar, Printer, Loader2, Download, Eye, Plus } from 'lucide-react';
// import { useLocalStorage } from '@/hooks/useLocalStorage';
// import { storageService } from '@/lib/storage';
// import { format } from 'date-fns';
// import { vi } from 'date-fns/locale';
// import { useAddManifest, usePdfOperations } from '@/hooks/useBagApi';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { itemFormSchema, type ItemFormData } from '@/validations/BagFormSchema';
// import type { CompleteBag, PostalItem } from '@/types';
// import { useState } from 'react';
// import Swal from 'sweetalert2';

// interface BagListProps {
//   onBack: () => void;
// }

// export const BagList = ({ onBack }: BagListProps) => {
//   const { bags, items, saveItem } = useLocalStorage();
//   const [pdfBase64, setPdfBase64] = useState<string>('');

//   const addManifestMutation = useAddManifest();
//   const { downloadPdf, previewPdf } = usePdfOperations();

//   const isClosing = addManifestMutation.isPending;

//   const form = useForm<ItemFormData>({
//     resolver: zodResolver(itemFormSchema),
//     defaultValues: {
//       trackingNo: '',
//       weight: 0,
//     },
//   });

//   const completeBags: CompleteBag[] = bags.map(bag => {
//     const bagItems = items.filter(item => item.bagId === bag.id);
//     const totalWeight = bagItems.reduce((sum, item) => sum + item.weight, 0);

//     return {
//       ...bag,
//       items: bagItems,
//       weight: totalWeight,
//       qty: bagItems.length,
//     };
//   });

//   // Get the current bag (should only be one)
//   const currentBag = completeBags[0];

//   const onSubmitItem = async (data: ItemFormData) => {
//     if (!currentBag) {
//       Swal.fire({
//         icon: 'warning',
//         title: 'Chưa có túi!',
//         text: 'Vui lòng tạo túi trước khi thêm bưu gửi.',
//       });
//       return;
//     }

//     const item: PostalItem = {
//       id: crypto.randomUUID(),
//       bagId: currentBag.id,
//       trackingNo: data.trackingNo,
//       weight: data.weight,
//       createdAt: new Date().toISOString(),
//     };

//     try {
//       await saveItem(item);
//       form.reset();

//       Swal.fire({
//         icon: 'success',
//         title: 'Bưu gửi đã được thêm thành công!',
//         showConfirmButton: false,
//         timer: 1500
//       });

//     } catch (err) {
//       console.error(err);
//       Swal.fire({
//         icon: 'error',
//         title: 'Có lỗi xảy ra!',
//         text: 'Không thể thêm bưu gửi. Vui lòng thử lại.',
//       });
//     }
//   };

//   const handleCloseBags = async () => {
//     if (!currentBag || currentBag.items.length === 0) {
//       Swal.fire({
//         icon: 'warning',
//         title: 'Không thể đóng túi!',
//         text: 'Túi phải có ít nhất một bưu gửi.',
//       });
//       return;
//     }

//     try {
//       // Prepare data for API (addManifest + getMailbag)
//       const manifestData = {
//         Bags: [{
//           BagNo: currentBag.bagNo,
//           CountryCode: currentBag.countryCode,
//           Weight: currentBag.weight,
//           Qty: currentBag.qty,
//           ServiceType: currentBag.serviceType,
//         }],
//         Parcels: currentBag.items.map(item => ({
//           TrackingNo: item.trackingNo,
//           Weight: item.weight,
//         })),
//       };

//       console.log('Prepared manifest data:', JSON.stringify(manifestData, null, 2));

//       // Call combined API (addManifest + getMailbag)
//       const result = await addManifestMutation.mutateAsync(manifestData);

//       if (!result.success) {
//         throw new Error(result.error || 'Failed to process manifest');
//       }

//       console.log('API result:', result);

//       // Extract PDF base64 from response
//       const { addManifest, getMailbag } = result.data as {
//         addManifest: { Status: string;[key: string]: unknown };
//         getMailbag: string;
//       };

//       if (addManifest.Status === 'success' && getMailbag) {
//         // Store PDF base64 for download/preview
//         setPdfBase64(getMailbag);

//         // Auto download PDF
//         const filename = `mailbag_${format(new Date(), 'yyyyMMdd_HHmmss')}.pdf`;
//         downloadPdf(getMailbag, filename);

//         console.log('Đóng túi thành công! PDF đã được tạo.');

//         // Clear all data after successful closing
//         setTimeout(() => {
//           storageService.clearAll();
//           // window.location.reload();
//         }, 3000);
//       } else {
//         throw new Error('Manifest processed but PDF generation failed');
//       }

//     } catch (error) {
//       console.error('Error closing bags:', error);
//       // You can add toast notification here
//       Swal.fire({
//         icon: 'error',
//         title: 'Có lỗi xảy ra khi đóng túi',
//         text: error instanceof Error ? error.message : 'Vui lòng thử lại sau.',
//         showConfirmButton: false,
//         timer: 1500
//       });
//     }
//   };

//   const handleDownloadPdf = () => {
//     if (pdfBase64) {
//       const filename = `mailbag_${format(new Date(), 'yyyyMMdd_HHmmss')}.pdf`;
//       downloadPdf(pdfBase64, filename);
//     }
//   };

//   const handlePreviewPdf = () => {
//     if (pdfBase64) {
//       const pdfUrl = previewPdf(pdfBase64);
//       window.open(pdfUrl, '_blank');
//     }
//   };

//   if (!currentBag) {
//     return (
//       <Card className="w-full max-w-4xl mx-auto">
//         <CardContent className="p-6">
//           <div className="text-center py-8">
//             <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
//             <h3 className="text-lg font-medium mb-2">Chưa có túi</h3>
//             <p className="text-muted-foreground mb-4">Tạo túi mới để bắt đầu</p>
//             <Button onClick={onBack}>Tạo túi mới</Button>
//           </div>
//         </CardContent>
//       </Card>
//     );
//   }

//   return (
//     <div className="w-full max-w-6xl mx-auto space-y-6">
//       <Card>
//         <CardHeader>
//           <CardTitle className="flex items-center gap-2">
//             <Package className="h-5 w-5" />
//             Thông tin túi: {currentBag.bagNo}
//           </CardTitle>
//           <CardDescription>
//             {currentBag.countryCode} • {currentBag.serviceType} • {currentBag.qty} bưu gửi • {currentBag.weight.toFixed(2)}g
//           </CardDescription>
//         </CardHeader>
//         <CardContent>
//           <div className="space-y-4">
//             {/* Bag Summary */}
//             <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
//               <div className="flex items-center gap-2">
//                 <Badge variant="secondary" className="font-mono">
//                   {currentBag.bagNo}
//                 </Badge>
//               </div>
//               <div className="flex items-center gap-2 text-sm text-muted-foreground">
//                 <Calendar className="h-4 w-4" />
//                 {format(new Date(currentBag.date), 'dd/MM/yyyy', { locale: vi })}
//               </div>
//               <div className="flex items-center gap-2">
//                 <Mail className="h-4 w-4 text-muted-foreground" />
//                 <span className="text-sm">{currentBag.qty} bưu gửi</span>
//               </div>
//               <div className="flex items-center gap-2">
//                 <Weight className="h-4 w-4 text-muted-foreground" />
//                 <span className="text-sm">{currentBag.weight.toFixed(2)}g</span>
//               </div>
//             </div>

//             <Card>
//               <CardHeader>
//                  <CardTitle className="flex items-center justify-center gap-2">
//                   <Mail className="h-5 w-5" />
//                   Thêm bưu gửi vào túi
//                 </CardTitle>
//                {/* <CardDescription>
//                   Nhập thông tin bưu gửi để thêm vào túi
//                 </CardDescription> */}
//               </CardHeader>
//               <CardContent>
//                 <Form {...form}>
//                   <form onSubmit={form.handleSubmit(onSubmitItem)} className="space-y-4">
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

//                       <FormField
//                         control={form.control}
//                         name="trackingNo"
//                         render={({ field }) => (
//                           <FormItem>
//                             <FormLabel>Mã bưu gửi</FormLabel>
//                             <FormControl>
//                               <Input placeholder="Nhập mã bưu gửi" {...field} />
//                             </FormControl>
//                             <FormMessage />
//                           </FormItem>
//                         )}
//                       />

//                       <FormField
//                         control={form.control}
//                         name="weight"
//                         render={({ field }) => (
//                           <FormItem>
//                             <FormLabel>Trọng lượng (gram)</FormLabel>
//                             <FormControl>
//                               <Input
//                                 type="number"
//                                 min="0"
//                                 step="0.1"
//                                 placeholder="Nhập trọng lượng"
//                                 {...field}
//                                 onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
//                               />
//                             </FormControl>
//                             <FormMessage />
//                           </FormItem>
//                         )}
//                       />
//                     </div>

//                     <Button type="submit" className="w-full md:w-auto">
//                       <Plus className="h-4 w-4 mr-2" />
//                       Thêm bưu gửi
//                     </Button>
//                   </form>
//                 </Form>
//               </CardContent>
//             </Card>

//             {/* Items List */}
//             {currentBag.items.length > 0 ? (
//               <div className="space-y-2">
//                 <h4 className="text-sm font-medium">Danh sách bưu gửi:</h4>
//                 <div className="grid gap-2 max-h-64 overflow-y-auto">
//                   {currentBag.items.map((item, index) => (
//                     <div key={item.id} className="flex items-center justify-between text-sm bg-background border rounded p-3">
//                       <div className="flex items-center gap-3">
//                         <Badge variant="outline" className="text-xs">
//                           #{index + 1}
//                         </Badge>
//                         <span className="font-mono">{item.trackingNo}</span>
//                       </div>
//                       <span className="font-medium">{item.weight}g</span>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             ) : (
//               <div className="text-center py-8 text-muted-foreground">
//                 <Mail className="h-8 w-8 mx-auto mb-2 opacity-50" />
//                 <p>Chưa có bưu gửi nào trong túi</p>
//               </div>
//             )}
//           </div>

//           <Separator className="my-6" />

//           <div className="flex justify-between items-center">
//             <div className="flex gap-2">
//               {/* <Button variant="outline" onClick={onBack}>
//                 Tạo túi mới
//               </Button> */}

//               {/* PDF Action Buttons - Only show if PDF is available */}
//               {pdfBase64 && (
//                 <>
//                   <Button
//                     variant="outline"
//                     size="sm"
//                     onClick={handleDownloadPdf}
//                     className="flex items-center gap-2"
//                   >
//                     <Download className="h-4 w-4" />
//                     Tải PDF
//                   </Button>
//                   <Button
//                     variant="outline"
//                     size="sm"
//                     onClick={handlePreviewPdf}
//                     className="flex items-center gap-2"
//                   >
//                     <Eye className="h-4 w-4" />
//                     Xem PDF
//                   </Button>
//                 </>
//               )}
//             </div>

//             <Button
//               onClick={handleCloseBags}
//               size="lg"
//               className="flex items-center gap-2"
//               disabled={isClosing || currentBag.items.length === 0}
//             >
//               {isClosing ? (
//                 <Loader2 className="h-4 w-4 animate-spin" />
//               ) : (
//                 <Printer className="h-4 w-4" />
//               )}
//               {isClosing ? 'Đang xử lý...' : 'Đóng túi và in mã'}
//             </Button>
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   );
// };

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Package, Mail, Weight, Calendar, Printer, Loader2, Download, Eye, Plus, Trash2 } from 'lucide-react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { storageService } from '@/lib/storage';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { useAddManifest, usePdfOperations } from '@/hooks/useBagApi';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { itemFormSchema, type ItemFormData } from '@/validations/BagFormSchema';
import type { CompleteBag, PostalItem } from '@/types';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

interface BagListProps {
  onBack: () => void;
}

export const BagList = ({ onBack }: BagListProps) => {
  const { bags, items } = useLocalStorage();
  const [localItems, setLocalItems] = useState<PostalItem[]>(items);
  const [pdfBase64, setPdfBase64] = useState<string>('');

  useEffect(() => {
    setLocalItems(items); // đồng bộ lại khi items từ localStorage thay đổi
  }, [items]);

  const addManifestMutation = useAddManifest();
  const { downloadPdf, previewPdf } = usePdfOperations();

  const isClosing = addManifestMutation.isPending;

  const form = useForm<ItemFormData>({
    resolver: zodResolver(itemFormSchema),
    defaultValues: {
      trackingNo: '',
      weight: 0,
    },
  });

  const completeBags: CompleteBag[] = bags.map(bag => {
    const bagItems = localItems.filter(item => item.bagId === bag.id);
    const totalWeight = bagItems.reduce((sum, item) => sum + item.weight, 0);

    return {
      ...bag,
      items: bagItems,
      weight: totalWeight,
      qty: bagItems.length,
    };
  });

  // Get the current bag (should only be one)
  const currentBag = completeBags[0];

  const onSubmitItem = async (data: ItemFormData) => {
    if (!currentBag) {
      Swal.fire({
        icon: 'warning',
        title: 'Chưa có túi!',
        text: 'Vui lòng tạo túi trước khi thêm bưu gửi.',
      });
      return;
    }

    const item: PostalItem = {
      id: crypto.randomUUID(),
      bagId: currentBag.id,
      trackingNo: data.trackingNo,
      weight: data.weight,
      createdAt: new Date().toISOString(),
    };

    try {
      const result = await storageService.saveItem(item);

      if (!result.success) {
        // Nếu đã tồn tại thì hiện alert và dừng lại, không push vào state
        Swal.fire({
          icon: 'error',
          title: 'TrackingNo đã tồn tại!',
          text: 'Mã bưu gửi này đã được thêm trước đó.',
          showConfirmButton: false,
          timer: 1500
        });
        return;
      }

      if (result.updated) {
        Swal.fire({
          icon: "info",
          title: "Đã cập nhật",
          text: result.message,
          showConfirmButton: false,
          timer: 1500
        });

        setLocalItems(prev =>
          prev.map(i =>
            i.trackingNo === item.trackingNo ? { ...i, weight: item.weight } : i
          ))

      } else {
        Swal.fire({
          icon: 'success',
          title: 'Bưu gửi đã được thêm thành công!',
          showConfirmButton: false,
          timer: 1500
        });
        setLocalItems(prev => [...prev, item]);
      }
      // setLocalItems(prev => [...prev, item]);
      form.reset();
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: 'Có lỗi xảy ra!',
        text: 'Không thể thêm bưu gửi. Vui lòng thử lại.',
      });
    }
  };

  const handleDeleteItem = async (item: PostalItem) => {
    const result = await Swal.fire({
      title: 'Xác nhận xóa',
      text: `Bạn có chắc chắn muốn xóa bưu gửi "${item.trackingNo}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      customClass: {
        confirmButton: 'swal2-confirm-custom',
        cancelButton: 'swal2-cancel-custom'
      },
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy'
    });

    if (result.isConfirmed) {
      try {
        storageService.deleteItem(item.id);

        setLocalItems(prev => prev.filter(i => i.id !== item.id));


        Swal.fire({
          icon: 'success',
          title: 'Đã xóa bưu gửi!',
          text: `Bưu gửi "${item.trackingNo}" đã được xóa khỏi túi.`,
          showConfirmButton: false,
          timer: 1500
        });
      } catch (error) {
        console.error('Error deleting item:', error);
        Swal.fire({
          icon: 'error',
          title: 'Lỗi!',
          text: 'Không thể xóa bưu gửi. Vui lòng thử lại.',
        });
      }
    }
  };

  const handleCloseBags = async () => {
    if (!currentBag || currentBag.items.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Không thể đóng túi!',
        text: 'Túi phải có ít nhất một bưu gửi.',
      });
      return;
    }

    try {
      // Prepare data for API (addManifest + getMailbag)
      const manifestData = {
        Bags: [{
          BagNo: currentBag.bagNo,
          CountryCode: currentBag.countryCode,
          Weight: currentBag.weight,
          Qty: currentBag.qty,
          ServiceType: currentBag.serviceType,
        }],
        Parcels: currentBag.items.map(item => ({
          TrackingNo: item.trackingNo,
          Weight: item.weight,
        })),
      };

      console.log('Prepared manifest data:', JSON.stringify(manifestData, null, 2));

      // Call combined API (addManifest + getMailbag)
      const result = await addManifestMutation.mutateAsync(manifestData);

      if (!result.success) {
        throw new Error(result.error || 'Failed to process manifest');
      }

      console.log('API result:', result);

      // Extract PDF base64 from response
      const { addManifest, getMailbag } = result.data as {
        addManifest: { Status: string;[key: string]: unknown };
        getMailbag: string;
      };

      if (addManifest.Status === 'success' && getMailbag) {
        // Store PDF base64 for download/preview
        setPdfBase64(getMailbag);

        // Auto download PDF
        const filename = `mailbag_${format(new Date(), 'yyyyMMdd_HHmmss')}.pdf`;
        downloadPdf(getMailbag, filename);

        console.log('Đóng túi thành công! PDF đã được tạo.');

        // Clear all data after successful closing
        setTimeout(() => {
          storageService.clearAll();
          // window.location.reload();
        }, 3000);
      } else {
        throw new Error('Manifest processed but PDF generation failed');
      }

    } catch (error) {
      console.error('Error closing bags:', error);
      // You can add toast notification here
      Swal.fire({
        icon: 'error',
        title: 'Có lỗi xảy ra khi đóng túi',
        text: error instanceof Error ? error.message : 'Vui lòng thử lại sau.',
        showConfirmButton: false,
        timer: 1500
      });
    }
  };

  const handleDownloadPdf = () => {
    if (pdfBase64) {
      const filename = `mailbag_${format(new Date(), 'yyyyMMdd_HHmmss')}.pdf`;
      downloadPdf(pdfBase64, filename);
    }
  };

  const handlePreviewPdf = () => {
    if (pdfBase64) {
      const pdfUrl = previewPdf(pdfBase64);
      window.open(pdfUrl, '_blank');
    }
  };

  if (!currentBag) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardContent className="p-6">
          <div className="text-center py-8">
            <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Chưa có túi</h3>
            <p className="text-muted-foreground mb-4">Tạo túi mới để bắt đầu</p>
            <Button onClick={onBack}>Tạo túi mới</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Thông tin túi: {currentBag.bagNo}
          </CardTitle>
          <CardDescription>
            {currentBag.countryCode} • {currentBag.serviceType} • {currentBag.qty} bưu gửi • {currentBag.weight.toFixed(2)}g
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Bag Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="font-mono">
                  {currentBag.bagNo}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                {format(new Date(currentBag.date), 'dd/MM/yyyy', { locale: vi })}
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{currentBag.qty} bưu gửi</span>
              </div>
              <div className="flex items-center gap-2">
                <Weight className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{currentBag.weight.toFixed(2)}g</span>
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-center gap-2">
                  <Mail className="h-5 w-5" />
                  Thêm bưu gửi vào túi
                </CardTitle>
                {/* <CardDescription>
                  Nhập thông tin bưu gửi để thêm vào túi
                </CardDescription> */}
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmitItem)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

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
                    </div>

                    <Button type="submit" className="w-full md:w-auto">
                      <Plus className="h-4 w-4 mr-2" />
                      Thêm bưu gửi
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            {/* Items List */}
            {currentBag.items.length > 0 ? (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Danh sách bưu gửi:</h4>
                <div className="grid gap-2 max-h-64 overflow-y-auto">
                  {currentBag.items.map((item, index) => (
                    <div key={item.id} className="flex items-center justify-between text-sm bg-background border rounded p-3 hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="text-xs">
                          #{index + 1}
                        </Badge>
                        <span className="font-mono">{item.trackingNo}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{item.weight}g</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteItem(item)}
                          className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Mail className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Chưa có bưu gửi nào trong túi</p>
              </div>
            )}
          </div>

          <Separator className="my-6" />

          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              {/* <Button variant="outline" onClick={onBack}>
                Tạo túi mới
              </Button> */}

              {/* PDF Action Buttons - Only show if PDF is available */}
              {pdfBase64 && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadPdf}
                    className="flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Tải PDF
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePreviewPdf}
                    className="flex items-center gap-2"
                  >
                    <Eye className="h-4 w-4" />
                    Xem PDF
                  </Button>
                </>
              )}
            </div>

            <Button
              onClick={handleCloseBags}
              size="lg"
              className="flex items-center gap-2"
              disabled={isClosing || currentBag.items.length === 0}
            >
              {isClosing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Printer className="h-4 w-4" />
              )}
              {isClosing ? 'Đang xử lý...' : 'Đóng túi và in mã'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};