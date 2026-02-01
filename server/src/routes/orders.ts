import { FastifyInstance } from 'fastify';
import { orderService } from '../services/order.service.js';
import { createOrderSchema } from '../schemas/order.schema.js';
import { AppError, sendError, ErrorCode } from '../utils/errors.js';
import { ZodError } from 'zod';

export async function orderRoutes(fastify: FastifyInstance) {
  // POST /api/v1/orders - 创建订单
  fastify.post('/orders', {
    schema: {
      tags: ['Orders'],
      summary: '创建订单',
      description: '基于当前购物车创建订单，支持门店自取或配送到家',
      body: {
        type: 'object',
        required: ['deliveryType', 'email'],
        properties: {
          deliveryType: {
            type: 'string',
            enum: ['pickup', 'delivery'],
            description: '配送方式：pickup=门店自取，delivery=配送到家',
          },
          email: {
            type: 'string',
            format: 'email',
            description: '联系邮箱',
          },
          shippingAddress: {
            type: 'object',
            description: '收货地址（配送方式为delivery时必填）',
            properties: {
              firstName: { type: 'string' },
              lastName: { type: 'string' },
              phone: { type: 'string' },
              address1: { type: 'string' },
              address2: { type: 'string' },
              suburb: { type: 'string' },
              state: { type: 'string' },
              postcode: { type: 'string' },
              country: { type: 'string' },
            },
          },
          sameAsShipping: {
            type: 'boolean',
            default: true,
            description: '账单地址与收货地址相同',
          },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const input = createOrderSchema.parse(request.body);
      const order = orderService.create(request.cartId, input);

      reply.status(201);
      return { data: order };
    } catch (error) {
      if (error instanceof ZodError) {
        const fields = error.errors.map((e) => e.path.join('.'));
        const message = error.errors[0]?.message || '请求参数验证失败';
        return sendError(reply, 400, ErrorCode.VALIDATION_ERROR, message, { fields });
      }
      if (error instanceof AppError) {
        return sendError(reply, error.statusCode, error.code, error.message, error.details);
      }
      throw error;
    }
  });

  // GET /api/v1/orders/:orderNumber - 获取订单详情
  fastify.get<{ Params: { orderNumber: string } }>('/orders/:orderNumber', {
    schema: {
      tags: ['Orders'],
      summary: '获取订单详情',
      description: '根据订单号获取订单详细信息',
      params: {
        type: 'object',
        properties: {
          orderNumber: {
            type: 'string',
            description: '订单号（如 ZS-20260127-001）',
          },
        },
        required: ['orderNumber'],
      },
    },
  }, async (request, reply) => {
    try {
      const { orderNumber } = request.params;
      const order = orderService.getByOrderNumber(orderNumber);

      return { data: order };
    } catch (error) {
      if (error instanceof AppError) {
        return sendError(reply, error.statusCode, error.code, error.message, error.details);
      }
      throw error;
    }
  });
}
