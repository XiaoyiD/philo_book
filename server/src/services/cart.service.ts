import { db, CartRow, CartItemRow, BookRow } from '../db/index.js';
import { config } from '../config.js';
import { nanoid } from 'nanoid';
import type { Cart, CartItem, CartSummary, AddCartItemInput } from '../schemas/cart.schema.js';
import { Errors } from '../utils/errors.js';
import { bookService } from './book.service.js';

// 计算购物车过期时间
function getExpiresAt(): string {
  const expires = new Date(Date.now() + config.cart.maxAge);
  return expires.toISOString();
}

// 购物车项转换
function rowToCartItem(row: CartItemRow & BookRow): CartItem {
  const subtotal = row.price * row.quantity;
  return {
    id: row.id,
    bookId: row.book_id,
    book: {
      id: row.book_id,
      title: row.title,
      titleEn: row.title_en,
      author: row.author,
      price: row.price,
      coverColor: row.cover_color,
      stock: row.stock,
    },
    quantity: row.quantity,
    subtotal: Math.round(subtotal * 100) / 100,
  };
}

export const cartService = {
  // 创建新购物车
  create(): string {
    const id = `cart_${nanoid()}`;
    const expiresAt = getExpiresAt();

    const stmt = db.prepare('INSERT INTO carts (id, expires_at) VALUES (?, ?)');
    stmt.run(id, expiresAt);

    return id;
  },

  // 获取或创建购物车
  getOrCreate(cartId: string | null): { cart: Cart; isNew: boolean } {
    if (cartId) {
      // 检查购物车是否存在且未过期
      const stmt = db.prepare(
        "SELECT * FROM carts WHERE id = ? AND expires_at > datetime('now')"
      );
      const cart = stmt.get(cartId) as CartRow | undefined;

      if (cart) {
        // 更新过期时间
        const updateStmt = db.prepare('UPDATE carts SET expires_at = ?, updated_at = datetime(\'now\') WHERE id = ?');
        updateStmt.run(getExpiresAt(), cartId);

        return { cart: this.getCart(cartId), isNew: false };
      }
    }

    // 创建新购物车
    const newCartId = this.create();
    return {
      cart: { id: newCartId, items: [], itemCount: 0, subtotal: 0 },
      isNew: true,
    };
  },

  // 获取购物车详情
  getCart(cartId: string): Cart {
    const stmt = db.prepare(`
      SELECT
        ci.id, ci.cart_id, ci.book_id, ci.quantity,
        b.title, b.title_en, b.author, b.price, b.cover_color, b.stock
      FROM cart_items ci
      JOIN books b ON ci.book_id = b.id
      WHERE ci.cart_id = ?
    `);

    const rows = stmt.all(cartId) as (CartItemRow & BookRow)[];
    const items = rows.map(rowToCartItem);

    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);

    return {
      id: cartId,
      items,
      itemCount,
      subtotal: Math.round(subtotal * 100) / 100,
    };
  },

  // 获取购物车摘要
  getSummary(cartId: string): CartSummary {
    const cart = this.getCart(cartId);
    return {
      itemCount: cart.itemCount,
      subtotal: cart.subtotal,
    };
  },

  // 添加商品到购物车
  addItem(cartId: string, input: AddCartItemInput): { item: CartItem; cartSummary: CartSummary } {
    const { bookId, quantity } = input;

    // 检查书籍存在且有库存
    bookService.checkStock(bookId, quantity);

    // 检查是否已在购物车中
    const existingStmt = db.prepare('SELECT * FROM cart_items WHERE cart_id = ? AND book_id = ?');
    const existing = existingStmt.get(cartId, bookId) as CartItemRow | undefined;

    let itemId: string;

    if (existing) {
      // 更新数量
      const newQuantity = existing.quantity + quantity;
      bookService.checkStock(bookId, newQuantity); // 检查总数量是否超过库存

      const updateStmt = db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?');
      updateStmt.run(newQuantity, existing.id);
      itemId = existing.id;
    } else {
      // 新增
      itemId = `item_${nanoid()}`;
      const insertStmt = db.prepare(
        'INSERT INTO cart_items (id, cart_id, book_id, quantity) VALUES (?, ?, ?, ?)'
      );
      insertStmt.run(itemId, cartId, bookId, quantity);
    }

    // 获取新增/更新的项
    const itemStmt = db.prepare(`
      SELECT
        ci.id, ci.cart_id, ci.book_id, ci.quantity,
        b.title, b.title_en, b.author, b.price, b.cover_color, b.stock
      FROM cart_items ci
      JOIN books b ON ci.book_id = b.id
      WHERE ci.id = ?
    `);

    const row = itemStmt.get(itemId) as CartItemRow & BookRow;
    const item = rowToCartItem(row);

    return {
      item,
      cartSummary: this.getSummary(cartId),
    };
  },

  // 更新购物车项数量
  updateItem(
    cartId: string,
    itemId: string,
    quantity: number
  ): { item: CartItem; cartSummary: CartSummary } {
    if (quantity < 1) {
      throw Errors.invalidQuantity();
    }

    // 检查购物车项是否存在
    const checkStmt = db.prepare('SELECT * FROM cart_items WHERE id = ? AND cart_id = ?');
    const existing = checkStmt.get(itemId, cartId) as CartItemRow | undefined;

    if (!existing) {
      throw Errors.cartItemNotFound(itemId);
    }

    // 检查库存
    bookService.checkStock(existing.book_id, quantity);

    // 更新数量
    const updateStmt = db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?');
    updateStmt.run(quantity, itemId);

    // 获取更新后的项
    const itemStmt = db.prepare(`
      SELECT
        ci.id, ci.cart_id, ci.book_id, ci.quantity,
        b.title, b.title_en, b.author, b.price, b.cover_color, b.stock
      FROM cart_items ci
      JOIN books b ON ci.book_id = b.id
      WHERE ci.id = ?
    `);

    const row = itemStmt.get(itemId) as CartItemRow & BookRow;
    const item = rowToCartItem(row);

    return {
      item,
      cartSummary: this.getSummary(cartId),
    };
  },

  // 删除购物车项
  removeItem(cartId: string, itemId: string): CartSummary {
    const stmt = db.prepare('DELETE FROM cart_items WHERE id = ? AND cart_id = ?');
    const result = stmt.run(itemId, cartId);

    if (result.changes === 0) {
      throw Errors.cartItemNotFound(itemId);
    }

    return this.getSummary(cartId);
  },

  // 清空购物车
  clear(cartId: string): void {
    const stmt = db.prepare('DELETE FROM cart_items WHERE cart_id = ?');
    stmt.run(cartId);
  },

  // 获取购物车项（用于创建订单）
  getItems(cartId: string): (CartItemRow & BookRow)[] {
    const stmt = db.prepare(`
      SELECT
        ci.id, ci.cart_id, ci.book_id, ci.quantity,
        b.title, b.title_en, b.author, b.price, b.cover_color, b.stock
      FROM cart_items ci
      JOIN books b ON ci.book_id = b.id
      WHERE ci.cart_id = ?
    `);

    return stmt.all(cartId) as (CartItemRow & BookRow)[];
  },
};
