import { z } from 'zod';

// 添加购物车项请求
export const addCartItemSchema = z.object({
  bookId: z.string().min(1, 'bookId 不能为空'),
  quantity: z.number().int().positive('数量必须大于 0').default(1),
});

export type AddCartItemInput = z.infer<typeof addCartItemSchema>;

// 更新购物车项请求
export const updateCartItemSchema = z.object({
  quantity: z.number().int().positive('数量必须大于 0'),
});

export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;

// 购物车项响应
export const cartItemSchema = z.object({
  id: z.string(),
  bookId: z.string(),
  book: z.object({
    id: z.string(),
    title: z.string(),
    titleEn: z.string(),
    author: z.string(),
    price: z.number(),
    coverColor: z.string(),
    stock: z.number(),
  }),
  quantity: z.number(),
  subtotal: z.number(),
});

export type CartItem = z.infer<typeof cartItemSchema>;

// 购物车响应
export const cartSchema = z.object({
  id: z.string(),
  items: z.array(cartItemSchema),
  itemCount: z.number(),
  subtotal: z.number(),
});

export type Cart = z.infer<typeof cartSchema>;

// 购物车摘要
export const cartSummarySchema = z.object({
  itemCount: z.number(),
  subtotal: z.number(),
});

export type CartSummary = z.infer<typeof cartSummarySchema>;
