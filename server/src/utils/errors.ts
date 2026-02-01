import { FastifyReply } from 'fastify';

// 错误码枚举
export const ErrorCode = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_QUANTITY: 'INVALID_QUANTITY',
  INSUFFICIENT_STOCK: 'INSUFFICIENT_STOCK',
  EMPTY_CART: 'EMPTY_CART',
  BOOK_NOT_FOUND: 'BOOK_NOT_FOUND',
  CART_NOT_FOUND: 'CART_NOT_FOUND',
  CART_ITEM_NOT_FOUND: 'CART_ITEM_NOT_FOUND',
  ORDER_NOT_FOUND: 'ORDER_NOT_FOUND',
  ITEM_ALREADY_EXISTS: 'ITEM_ALREADY_EXISTS',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

export type ErrorCodeType = (typeof ErrorCode)[keyof typeof ErrorCode];

// 自定义应用错误
export class AppError extends Error {
  constructor(
    public code: ErrorCodeType,
    public statusCode: number,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

// 错误响应格式
export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

// 发送错误响应
export function sendError(
  reply: FastifyReply,
  statusCode: number,
  code: ErrorCodeType,
  message: string,
  details?: Record<string, unknown>
): FastifyReply {
  const response: ErrorResponse = {
    error: {
      code,
      message,
      ...(details && { details }),
    },
  };
  return reply.status(statusCode).send(response);
}

// 常用错误工厂函数
export const Errors = {
  bookNotFound: (bookId: string) =>
    new AppError(ErrorCode.BOOK_NOT_FOUND, 404, '书籍不存在', { bookId }),

  cartNotFound: (cartId: string) =>
    new AppError(ErrorCode.CART_NOT_FOUND, 404, '购物车不存在', { cartId }),

  cartItemNotFound: (itemId: string) =>
    new AppError(ErrorCode.CART_ITEM_NOT_FOUND, 404, '购物车项不存在', { itemId }),

  orderNotFound: (orderNumber: string) =>
    new AppError(ErrorCode.ORDER_NOT_FOUND, 404, '订单不存在', { orderNumber }),

  emptyCart: () =>
    new AppError(ErrorCode.EMPTY_CART, 400, '购物车为空，无法创建订单'),

  insufficientStock: (bookId: string, requested: number, available: number) =>
    new AppError(ErrorCode.INSUFFICIENT_STOCK, 400, '库存不足', {
      bookId,
      requested,
      available,
    }),

  invalidQuantity: () =>
    new AppError(ErrorCode.INVALID_QUANTITY, 400, '数量必须大于 0'),

  validation: (fields: string[]) =>
    new AppError(ErrorCode.VALIDATION_ERROR, 400, '请求参数验证失败', { fields }),

  internal: (message = '服务器内部错误') =>
    new AppError(ErrorCode.INTERNAL_ERROR, 500, message),
};
