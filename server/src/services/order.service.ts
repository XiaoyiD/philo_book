import { db, OrderRow, OrderItemRow } from '../db/index.js';
import { config } from '../config.js';
import { nanoid } from 'nanoid';
import type { CreateOrderInput, Order, OrderItem } from '../schemas/order.schema.js';
import { Errors } from '../utils/errors.js';
import { cartService } from './cart.service.js';
import { bookService } from './book.service.js';

// 生成订单号
function generateOrderNumber(): string {
  const now = new Date();
  const dateStr =
    String(now.getFullYear()) +
    String(now.getMonth() + 1).padStart(2, '0') +
    String(now.getDate()).padStart(2, '0');
  const seq = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
  return `ZS-${dateStr}-${seq}`;
}

// 计算运费
function calculateShippingFee(subtotal: number, deliveryType: 'pickup' | 'delivery'): number {
  if (deliveryType === 'pickup') {
    return 0;
  }
  if (subtotal >= config.shipping.freeThreshold) {
    return 0;
  }
  return config.shipping.deliveryFee;
}

export const orderService = {
  // 创建订单（使用事务）
  create(cartId: string, input: CreateOrderInput): Order {
    // 获取购物车项
    const cartItems = cartService.getItems(cartId);

    if (cartItems.length === 0) {
      throw Errors.emptyCart();
    }

    // 检查所有商品库存
    for (const item of cartItems) {
      bookService.checkStock(item.book_id, item.quantity);
    }

    // 计算金额（价格已含GST，无需另算）
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shippingFee = calculateShippingFee(subtotal, input.deliveryType);
    const gst = 0; // 价格已含GST
    const total = subtotal + shippingFee;

    // 生成订单信息
    const orderId = `order_${nanoid()}`;
    const orderNumber = generateOrderNumber();
    const now = new Date().toISOString();

    // 使用事务
    const createOrderTx = db.transaction(() => {
      // 1. 创建订单
      const insertOrderStmt = db.prepare(`
        INSERT INTO orders (
          id, order_number, cart_id, delivery_type,
          shipping_address, billing_address, email,
          subtotal, shipping_fee, gst, total,
          status, payment_method, created_at, updated_at
        ) VALUES (
          @id, @orderNumber, @cartId, @deliveryType,
          @shippingAddress, @billingAddress, @email,
          @subtotal, @shippingFee, @gst, @total,
          'pending_payment', 'payid', @now, @now
        )
      `);

      insertOrderStmt.run({
        id: orderId,
        orderNumber,
        cartId,
        deliveryType: input.deliveryType,
        shippingAddress: input.shippingAddress ? JSON.stringify(input.shippingAddress) : null,
        billingAddress:
          input.sameAsShipping || !input.billingAddress
            ? (input.shippingAddress ? JSON.stringify(input.shippingAddress) : null)
            : JSON.stringify(input.billingAddress),
        email: input.email,
        subtotal: Math.round(subtotal * 100) / 100,
        shippingFee: Math.round(shippingFee * 100) / 100,
        gst: Math.round(gst * 100) / 100,
        total: Math.round(total * 100) / 100,
        now,
      });

      // 2. 创建订单项（快照）
      const insertItemStmt = db.prepare(`
        INSERT INTO order_items (id, order_id, book_id, title, author, price, quantity)
        VALUES (@id, @orderId, @bookId, @title, @author, @price, @quantity)
      `);

      for (const item of cartItems) {
        insertItemStmt.run({
          id: `oi_${nanoid()}`,
          orderId,
          bookId: item.book_id,
          title: item.title,
          author: item.author,
          price: item.price,
          quantity: item.quantity,
        });

        // 3. 扣减库存
        bookService.decreaseStock(item.book_id, item.quantity);
      }

      // 4. 清空购物车
      cartService.clear(cartId);
    });

    // 执行事务
    createOrderTx();

    // 构建返回数据
    const orderItems: OrderItem[] = cartItems.map((item) => ({
      title: item.title,
      author: item.author,
      price: item.price,
      quantity: item.quantity,
      subtotal: Math.round(item.price * item.quantity * 100) / 100,
    }));

    return {
      id: orderId,
      orderNumber,
      status: 'pending_payment',
      deliveryType: input.deliveryType,
      items: orderItems,
      subtotal: Math.round(subtotal * 100) / 100,
      shippingFee: Math.round(shippingFee * 100) / 100,
      gst: Math.round(gst * 100) / 100,
      total: Math.round(total * 100) / 100,
      shippingAddress: input.shippingAddress,
      email: input.email,
      payment: {
        method: 'payid',
        payId: config.payment.payId,
        payeeName: config.payment.payeeName,
        expiresIn: config.payment.expiresIn,
      },
      createdAt: now,
    };
  },

  // 根据订单号获取订单
  getByOrderNumber(orderNumber: string): Order {
    const orderStmt = db.prepare('SELECT * FROM orders WHERE order_number = ?');
    const orderRow = orderStmt.get(orderNumber) as OrderRow | undefined;

    if (!orderRow) {
      throw Errors.orderNotFound(orderNumber);
    }

    // 获取订单项
    const itemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
    const itemRows = itemsStmt.all(orderRow.id) as OrderItemRow[];

    const items: OrderItem[] = itemRows.map((item) => ({
      title: item.title,
      author: item.author,
      price: item.price,
      quantity: item.quantity,
      subtotal: Math.round(item.price * item.quantity * 100) / 100,
    }));

    return {
      id: orderRow.id,
      orderNumber: orderRow.order_number,
      status: orderRow.status,
      deliveryType: orderRow.delivery_type,
      items,
      subtotal: orderRow.subtotal,
      shippingFee: orderRow.shipping_fee,
      gst: orderRow.gst,
      total: orderRow.total,
      shippingAddress: orderRow.shipping_address
        ? JSON.parse(orderRow.shipping_address)
        : undefined,
      email: orderRow.email,
      payment: {
        method: orderRow.payment_method,
        payId: config.payment.payId,
        payeeName: config.payment.payeeName,
        expiresIn: config.payment.expiresIn,
      },
      createdAt: orderRow.created_at,
    };
  },
};
