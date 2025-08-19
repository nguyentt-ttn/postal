export interface Bag {
  id: string;
  bagNo: string;
  date: string;
  countryCode: string;
  serviceType: string;
  bagNumber: string;
  weight: number;
  qty: number;
  createdAt: string;
}

export interface PostalItem {
  id: string;
  bagId: string;
  trackingNo: string;
  weight: number;
  createdAt: string;
}

export interface CompleteBag extends Bag {
  items: PostalItem[];
}
