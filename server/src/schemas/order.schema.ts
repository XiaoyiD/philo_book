import { z } from 'zod';

// 地址 schema
export const addressSchema = z.object({
  firstName: z.string().min(1, '名不能为空'),
  lastName: z.string().min(1, '姓不能为空'),
  phone: z.string().min(1, '电话不能为空'),
  address1: z.string().min(1, '地址不能为空'),
  address2: z.string().optional(),
  suburb: z.string().min(1, '城市不能为空'),
  state: z.string().min(1, '州不能为空'),
  postcode: z.string().regex(/^\d{4}$/, '邮编必须是4位数字'),
  country: z.string().default('Australia'),
});

export type Address = z.infer<typeof addressSchema>;

// 创建订单请求
export const createOrderSchema = z
  .object({
    deliveryType: z.enum(['pickup', 'delivery']),
    email: z.string().email('邮箱格式不正确'),
    shippingAddress: addressSchema.optional(),
    billingAddress: addressSchema.optional(),
    sameAsShipping: z.boolean().default(true),
  })
  .refine(
    (data) => {
      // 如果是配送，必须有收货地址
      if (data.deliveryType === 'delivery' && !data.shippingAddress) {
        return false;
      }
      return true;
    },
    {
      message: '配送订单必须填写收货地址',
      path: ['shippingAddress'],
    }
  );

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

// 订单项
export const orderItemSchema = z.object({
  title: z.string(),
  author: z.string(),
  price: z.number(),
  quantity: z.number(),
  subtotal: z.number(),
});

export type OrderItem = z.infer<typeof orderItemSchema>;

// 订单响应
export const orderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  status: z.string(),
  deliveryType: z.enum(['pickup', 'delivery']),
  items: z.array(orderItemSchema),
  subtotal: z.number(),
  shippingFee: z.number(),
  gst: z.number(),
  total: z.number(),
  shippingAddress: addressSchema.optional(),
  email: z.string(),
  payment: z.object({
    method: z.string(),
    payId: z.string(),
    payeeName: z.string(),
    expiresIn: z.number(),
  }),
  createdAt: z.string(),
});

export type Order = z.infer<typeof orderSchema>;
