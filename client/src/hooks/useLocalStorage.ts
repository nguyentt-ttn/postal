import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { storageService } from "@/lib/storage";
import type { Bag, PostalItem } from "@/types";

export const useLocalStorage = () => {
  const queryClient = useQueryClient();

  const bagsQuery = useQuery({
    queryKey: ["bags"],
    queryFn: () => storageService.getBags(),
  });

  const saveBagMutation = useMutation({
    mutationFn: (bag: Bag) => {
      storageService.saveBag(bag);
      return Promise.resolve(bag);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bags"] });
    },
  });

  const itemsQuery = useQuery({
    queryKey: ["items"],
    queryFn: () => storageService.getItems(),
  });

  const saveItemMutation = useMutation({
    mutationFn: (item: PostalItem) => {
      const result = storageService.saveItem(item);
      if (!result.success) {
        return Promise.reject(new Error(result.message));
      }

      return Promise.resolve(item);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["items"] });
    },
  });

  return {
    bags: bagsQuery.data || [],
    items: itemsQuery.data || [],
    saveBag: saveBagMutation.mutate,
    saveItem: saveItemMutation.mutate,
    isLoading: bagsQuery.isLoading || itemsQuery.isLoading,
  };
};
