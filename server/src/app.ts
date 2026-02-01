import Fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { config } from './config.js';
import cartIdPlugin from './plugins/cart-id.js';
import { bookRoutes } from './routes/books.js';
import { cartRoutes } from './routes/cart.js';
import { orderRoutes } from './routes/orders.js';
import { AppError, sendError, ErrorCode } from './utils/errors.js';

export async function buildApp() {
  const fastify = Fastify({
    logger: {
      level: 'info',
      transport: {
        target: 'pino-pretty',
        options: {
          translateTime: 'HH:MM:ss Z',
          ignore: 'pid,hostname',
        },
      },
    },
  });

  // Swagger 文档配置
  await fastify.register(swagger, {
    openapi: {
      openapi: '3.0.0',
      info: {
        title: '哲思书店 API',
        description: '哲思书店后端 API 文档 - 提供书籍浏览、购物车管理、订单创建等功能',
        version: '1.0.0',
      },
      servers: [
        {
          url: 'http://localhost:3001',
          description: '本地开发服务器',
        },
      ],
      tags: [
        { name: 'Books', description: '书籍相关接口' },
        { name: 'Cart', description: '购物车相关接口' },
        { name: 'Orders', description: '订单相关接口' },
        { name: 'Health', description: '健康检查' },
      ],
      components: {
        schemas: {
          Book: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              titleEn: { type: 'string' },
              author: { type: 'string' },
              authorEn: { type: 'string' },
              price: { type: 'number' },
              coverColor: { type: 'string' },
              onSale: { type: 'boolean' },
              category: { type: 'string' },
            },
          },
          BookDetail: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              titleEn: { type: 'string' },
              author: { type: 'string' },
              authorEn: { type: 'string' },
              price: { type: 'number' },
              coverColor: { type: 'string' },
              onSale: { type: 'boolean' },
              category: { type: 'string' },
              description: { type: 'string', nullable: true },
              specs: { type: 'string', nullable: true },
              stock: { type: 'integer' },
            },
          },
          CartItem: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              bookId: { type: 'string' },
              book: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  title: { type: 'string' },
                  titleEn: { type: 'string' },
                  author: { type: 'string' },
                  price: { type: 'number' },
                  coverColor: { type: 'string' },
                  stock: { type: 'integer' },
                },
              },
              quantity: { type: 'integer' },
              subtotal: { type: 'number' },
            },
          },
          Cart: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              items: {
                type: 'array',
                items: { $ref: '#/components/schemas/CartItem' },
              },
              itemCount: { type: 'integer' },
              subtotal: { type: 'number' },
            },
          },
          Address: {
            type: 'object',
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
            required: ['firstName', 'lastName', 'phone', 'address1', 'suburb', 'state', 'postcode'],
          },
          Order: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              orderNumber: { type: 'string' },
              status: { type: 'string' },
              deliveryType: { type: 'string', enum: ['pickup', 'delivery'] },
              items: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    author: { type: 'string' },
                    price: { type: 'number' },
                    quantity: { type: 'integer' },
                    subtotal: { type: 'number' },
                  },
                },
              },
              subtotal: { type: 'number' },
              shippingFee: { type: 'number' },
              gst: { type: 'number' },
              total: { type: 'number' },
              shippingAddress: { $ref: '#/components/schemas/Address' },
              email: { type: 'string' },
              payment: {
                type: 'object',
                properties: {
                  method: { type: 'string' },
                  payId: { type: 'string' },
                  payeeName: { type: 'string' },
                  expiresIn: { type: 'integer' },
                },
              },
              createdAt: { type: 'string' },
            },
          },
          Error: {
            type: 'object',
            properties: {
              error: {
                type: 'object',
                properties: {
                  code: { type: 'string' },
                  message: { type: 'string' },
                  details: { type: 'object' },
                },
              },
            },
          },
        },
      },
    },
  });

  // Swagger UI
  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: true,
    },
    staticCSP: true,
  });

  // CORS - 允许前端跨域请求
  await fastify.register(cors, {
    origin: config.corsOrigins,
    credentials: true, // 允许携带 cookie
  });

  // Cookie 插件
  await fastify.register(cookie);

  // CartId 插件
  await fastify.register(cartIdPlugin);

  // API 路由
  await fastify.register(
    async (app) => {
      await app.register(bookRoutes);
      await app.register(cartRoutes);
      await app.register(orderRoutes);
    },
    { prefix: '/api/v1' }
  );

  // 健康检查
  fastify.get('/health', {
    schema: {
      tags: ['Health'],
      summary: '健康检查',
      description: '检查服务是否正常运行',
      response: {
        200: {
          type: 'object',
          properties: {
            status: { type: 'string' },
            timestamp: { type: 'string' },
          },
        },
      },
    },
  }, async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  // 全局错误处理
  fastify.setErrorHandler((error, request, reply) => {
    fastify.log.error(error);

    if (error instanceof AppError) {
      return sendError(reply, error.statusCode, error.code, error.message, error.details);
    }

    // Fastify 验证错误
    if (error.validation) {
      return sendError(reply, 400, ErrorCode.VALIDATION_ERROR, '请求参数验证失败', {
        validation: error.validation,
      });
    }

    // 其他错误
    return sendError(reply, 500, ErrorCode.INTERNAL_ERROR, '服务器内部错误');
  });

  // 404 处理
  fastify.setNotFoundHandler((request, reply) => {
    return sendError(reply, 404, ErrorCode.INTERNAL_ERROR, `路由不存在: ${request.method} ${request.url}`);
  });

  return fastify;
}
