import { queryOptions } from "@tanstack/react-query";
import { getShopData } from "@/lib/shop.functions";

export const shopQuery = queryOptions({ queryKey: ["shop"], queryFn: () => getShopData(), staleTime: 15000 });