import {
  cartItemSchema,
  insertCartSchema,
} from "@/lib/validations/cartValidations";
import z from "zod";

export type Cart = Omit<z.infer<typeof insertCartSchema>, "sessionCartId" | "userId"> & {
  discountAmount?: number;
  couponCode?: string | null;
  couponType?: "percent" | "fixed" | null;
  couponValue?: number | null;
};
export type CartItem = z.infer<typeof cartItemSchema>;
