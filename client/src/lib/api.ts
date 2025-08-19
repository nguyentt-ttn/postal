import { axiosInstance } from "@/utils/axios.util";

export interface AddManifestRequest {
  // ApiToken: string;
  Bags: {
    BagNo: string;
    CountryCode: string;
    Weight: number;
    Qty: number;
    ServiceType: string;
  }[];
  Parcels: {
    TrackingNo: string;
    Weight: number;
  }[];
}

export interface CombinedApiResponse {
  addManifest: {
    Status: string;
    [key: string]: unknown;
  };
  getMailbag?: string; // Base64 PDF string, chỉ có khi addManifest thành công
  message?: string;
}
export interface ApiResponse {
  success: boolean;
  data?: unknown;
  error?: string;
}

export const apiService = {
  addManifest: async (
    request: Omit<AddManifestRequest, "ApiToken">
  ): Promise<ApiResponse> => {
    try {
      const response = await axiosInstance.post("/api/addManifest", request);

      const data = response.data;
      console.log("AddManifest API Response:", data);

      // Kiểm tra nếu addManifest thành công
      if (data.addManifest?.Status === "success") {
        return {
          success: true,
          data: {
            addManifest: data.addManifest,
            getMailbag: data.getMailbag,
          },
        };
      } else {
        return {
          success: false,
          error: data.message || "AddManifest failed",
          data: data,
        };
      }
    } catch (error) {
      console.error("Add manifest error:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
  // Utility function để download PDF từ base64
  downloadPdfFromBase64: (base64String: string, filename: string = 'mailbag.pdf') => {
    try {
      const byteCharacters = atob(base64String);
      const byteNumbers = new Array(byteCharacters.length);
      
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
    }
  },

  // Utility function để preview PDF
  previewPdfFromBase64: (base64String: string): string => {
    const byteCharacters = atob(base64String);
    const byteNumbers = new Array(byteCharacters.length);
    
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'application/pdf' });
    return window.URL.createObjectURL(blob);
  }
};