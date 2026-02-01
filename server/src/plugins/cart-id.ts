import { FastifyInstance, FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';
import { config } from '../config.js';
import { cartService } from '../services/cart.service.js';

// 扩展 FastifyRequest 类型
declare module 'fastify' {
  interface FastifyRequest {
    cartId: string;
    isNewCart: boolean;
  }
}

async function cartIdPlugin(fastify: FastifyInstance) {
  // 在需要购物车的路由上使用的装饰器
  fastify.decorateRequest('cartId', '');
  fastify.decorateRequest('isNewCart', false);

  // preHandler hook：解析/创建 cartId
  fastify.addHook('preHandler', async (request: FastifyRequest, reply) => {
    // 只处理 /cart 和 /orders 路由
    if (!request.url.startsWith('/api/v1/cart') && !request.url.startsWith('/api/v1/orders')) {
      return;
    }

    const cookieCartId = request.cookies[config.cart.cookieName];
    const { cart, isNew } = cartService.getOrCreate(cookieCartId || null);

    request.cartId = cart.id;
    request.isNewCart = isNew;

    // 如果是新购物车，设置 cookie
    if (isNew) {
      reply.setCookie(config.cart.cookieName, cart.id, {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        maxAge: config.cart.maxAge / 1000, // 秒
      });
    }
  });
}

export default fp(cartIdPlugin, {
  name: 'cart-id-plugin',
  dependencies: ['@fastify/cookie'],
});
