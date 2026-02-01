import { FastifyInstance } from 'fastify';
import { cartService } from '../services/cart.service.js';
import { addCartItemSchema, updateCartItemSchema } from '../schemas/cart.schema.js';
import { AppError, sendError, ErrorCode } from '../utils/errors.js';
import { ZodError } from 'zod';

export async function cartRoutes(fastify: FastifyInstance) {
  // GET /api/v1/cart - 获取购物车
  fastify.get('/cart', {
    schema: {
      tags: ['Cart'],
      summary: '获取购物车',
      description: '获取当前会话的购物车内容（通过 Cookie 中的 cartId 识别）',
    },
  }, async (request) => {
    const cart = cartService.getCart(request.cartId);
    return { data: cart };
  });

  // POST /api/v1/cart/items - 添加商品到购物车
  fastify.post('/cart/items', {
    schema: {
      tags: ['Cart'],
      summary: '添加商品到购物车',
      description: '添加指定书籍到购物车，如果已存在则增加数量',
      body: {
        type: 'object',
        required: ['bookId'],
        properties: {
          bookId: { type: 'string', description: '书籍ID' },
          quantity: { type: 'integer', default: 1, minimum: 1, description: '数量' },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const input = addCartItemSchema.parse(request.body);
      const result = cartService.addItem(request.cartId, input);

      reply.status(201);
      return {
        data: result.item,
        cartSummary: result.cartSummary,
      };
    } catch (error) {
      if (error instanceof ZodError) {
        return sendError(reply, 400, ErrorCode.VALIDATION_ERROR, '请求参数验证失败', {
          fields: error.errors.map((e) => e.path.join('.')),
        });
      }
      if (error instanceof AppError) {
        return sendError(reply, error.statusCode, error.code, error.message, error.details);
      }
      throw error;
    }
  });

  // PATCH /api/v1/cart/items/:itemId - 更新购物车项数量
  fastify.patch<{ Params: { itemId: string } }>('/cart/items/:itemId', {
    schema: {
      tags: ['Cart'],
      summary: '更新购物车项数量',
      description: '更新购物车中指定项目的数量',
      params: {
        type: 'object',
        properties: {
          itemId: { type: 'string', description: '购物车项ID' },
        },
        required: ['itemId'],
      },
      body: {
        type: 'object',
        required: ['quantity'],
        properties: {
          quantity: { type: 'integer', minimum: 1, description: '新数量' },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const { itemId } = request.params;
      const { quantity } = updateCartItemSchema.parse(request.body);
      const result = cartService.updateItem(request.cartId, itemId, quantity);

      return {
        data: {
          id: result.item.id,
          quantity: result.item.quantity,
          subtotal: result.item.subtotal,
        },
        cartSummary: result.cartSummary,
      };
    } catch (error) {
      if (error instanceof ZodError) {
        return sendError(reply, 400, ErrorCode.VALIDATION_ERROR, '请求参数验证失败', {
          fields: error.errors.map((e) => e.path.join('.')),
        });
      }
      if (error instanceof AppError) {
        return sendError(reply, error.statusCode, error.code, error.message, error.details);
      }
      throw error;
    }
  });

  // DELETE /api/v1/cart/items/:itemId - 删除购物车项
  fastify.delete<{ Params: { itemId: string } }>('/cart/items/:itemId', {
    schema: {
      tags: ['Cart'],
      summary: '删除购物车项',
      description: '从购物车中移除指定项目',
      params: {
        type: 'object',
        properties: {
          itemId: { type: 'string', description: '购物车项ID' },
        },
        required: ['itemId'],
      },
    },
  }, async (request, reply) => {
    try {
      const { itemId } = request.params;
      const cartSummary = cartService.removeItem(request.cartId, itemId);

      return {
        data: { removed: true },
        cartSummary,
      };
    } catch (error) {
      if (error instanceof AppError) {
        return sendError(reply, error.statusCode, error.code, error.message, error.details);
      }
      throw error;
    }
  });
}
