import type { Bag, PostalItem } from "@/types";

const BAGS_STORAGE_KEY = "postal_bags";
const ITEMS_STORAGE_KEY = "postal_items";
const BAG_SEQ_KEY = "bag_sequence";
// const BAG_SEQ_DATE_KEY = "bag_sequence_date";

export const storageService = {
  // Bag operations
  saveBag: (bag: Bag): void => {
    const bags = storageService.getBags();
    bags.push(bag);
    localStorage.setItem(BAGS_STORAGE_KEY, JSON.stringify(bags));
  },

  getBags: (): Bag[] => {
    const bags = localStorage.getItem(BAGS_STORAGE_KEY);
    return bags ? JSON.parse(bags) : [];
  },

  // Postal items operations
  // saveItem: (item: PostalItem): void => {
  //   const items = storageService.getItems();
  //   const exists = items.some((i) => i.trackingNo === item.trackingNo);
  //   if (exists) {
  //     return { success: false, message: "Tracking number đã tồn tại!" };
  //   }
  //   items.push(item);
  //   localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(items));
  // },
  saveItem: (item: PostalItem): { success: boolean; message: string, updated?: boolean } => {
    const items = storageService.getItems();

    // check trùng trackingNo
    const exists = items.findIndex((i) => i.trackingNo === item.trackingNo);
    if (exists !== -1) {
      if (items[exists].weight === item.weight) {
        items[exists] = {...items[exists], ...item}; 
        return {
          success: false,
          message: "Tracking number đã tồn tại với cùng trọng lượng!",
        };
      } else {
        // Nếu trùng trackingNo nhưng khác trọng lượng thì cập nhật trọng lượng
        items[exists].weight = item.weight;
        localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(items));
        return { success: true, message: "Cập nhật trọng lượng thành công!", updated: true };
      }
      // console.error("Tracking number đã tồn tại!", item.trackingNo);
      // return { success: false, message: "Tracking number đã tồn tại!" };
    }

    items.push(item);
    localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(items));

    return { success: true, message: "Thêm item thành công!" };
  },

  getItems: (): PostalItem[] => {
    const items = localStorage.getItem(ITEMS_STORAGE_KEY);
    return items ? JSON.parse(items) : [];
  },

  getItemsByBagId: (bagId: string): PostalItem[] => {
    return storageService.getItems().filter((item) => item.bagId === bagId);
  },

  peekBagSequence: (): string => {
    // const today = new Date().toISOString().slice(0, 10);
    // const lastDate = localStorage.getItem(BAG_SEQ_DATE_KEY);
    const counter = parseInt(localStorage.getItem(BAG_SEQ_KEY) || "0", 10);

    // if (lastDate !== today) {
    //   counter = 0; // reset nếu sang ngày mới
    // }

    return (counter + 1).toString().padStart(3, "0");
  },

  getNextBagSequence: (): string => {
    // const today = new Date().toISOString().slice(0, 10);
    // const lastDate = localStorage.getItem(BAG_SEQ_DATE_KEY);
    let counter = parseInt(localStorage.getItem(BAG_SEQ_KEY) || "0", 10);

    // Nếu qua ngày mới thì reset về 0
    // if (lastDate !== today) {
    //   counter = 0;
    // }

    // Chỉ tăng khi gọi hàm này (tạo túi mới)
    counter += 1;

    localStorage.setItem(BAG_SEQ_KEY, counter.toString());
    // localStorage.setItem(BAG_SEQ_DATE_KEY, today);

    return counter.toString().padStart(3, "0");
  },

  generateFullBagNumber: (
    countryCode: string,
    date: Date,
    sequence: string
  ): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const dateStr = `${year}${month}${day}`;
    return `8888${countryCode}${dateStr}${sequence}`;
  },

  deleteItem: (itemId: string): void => {
    const items = storageService.getItems();
    const filteredItems = items.filter((item) => item.id !== itemId);
    localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(filteredItems));
  },

  clearAll: (): void => {
    localStorage.removeItem(BAGS_STORAGE_KEY);
    localStorage.removeItem(ITEMS_STORAGE_KEY);
  },
};
