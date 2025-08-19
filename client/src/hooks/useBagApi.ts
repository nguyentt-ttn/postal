import { apiService, type AddManifestRequest } from "@/lib/api";
import { useMutation } from "@tanstack/react-query";

export const useAddManifest = () => {
  return useMutation({
    mutationFn: (data: AddManifestRequest) => apiService.addManifest(data),
    onError: (error) => {
      console.error("AddManifest mutation error:", error);
    },
    onSuccess: (response) => {
      console.log("AddManifest mutation success:", response);

      if (response.success) {
        console.log("PDF mailbag received successfully");
        // Có thể auto download hoặc show notification
        // apiService.downloadPdfFromBase64(response.data.getMailbag, 'mailbag.pdf');
      }
    },
  });
};

// Hook riêng để xử lý PDF operations
export const usePdfOperations = () => {
  const downloadPdf = (base64String: string, filename?: string) => {
    apiService.downloadPdfFromBase64(base64String, filename);
  };

  const previewPdf = (base64String: string) => {
    return apiService.previewPdfFromBase64(base64String);
  };

  return { downloadPdf, previewPdf };
};
