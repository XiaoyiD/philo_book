import { db, pgDb, usePostgres } from './index.js';

// SQLite schema
const sqliteSchema = `
-- 书籍表
CREATE TABLE IF NOT EXISTS books (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  title_en TEXT NOT NULL,
  author TEXT NOT NULL,
  author_en TEXT NOT NULL,
  price REAL NOT NULL,
  cover_color TEXT NOT NULL,
  description TEXT,
  specs TEXT,
  on_sale INTEGER DEFAULT 0,
  stock INTEGER DEFAULT 100,
  category TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- 书籍索引
CREATE INDEX IF NOT EXISTS idx_books_category ON books(category);

-- 购物车表
CREATE TABLE IF NOT EXISTS carts (
  id TEXT PRIMARY KEY,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL
);

-- 购物车过期索引
CREATE INDEX IF NOT EXISTS idx_carts_expires_at ON carts(expires_at);

-- 购物车项表
CREATE TABLE IF NOT EXISTS cart_items (
  id TEXT PRIMARY KEY,
  cart_id TEXT NOT NULL,
  book_id TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  added_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id),
  UNIQUE (cart_id, book_id)
);

-- 购物车项索引
CREATE INDEX IF NOT EXISTS idx_cart_items_cart_id ON cart_items(cart_id);

-- 订单表
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  order_number TEXT UNIQUE NOT NULL,
  cart_id TEXT NOT NULL,
  delivery_type TEXT NOT NULL CHECK (delivery_type IN ('pickup', 'delivery')),
  shipping_address TEXT,
  billing_address TEXT,
  email TEXT NOT NULL,
  subtotal REAL NOT NULL,
  shipping_fee REAL NOT NULL,
  gst REAL NOT NULL,
  total REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_payment',
  payment_method TEXT NOT NULL DEFAULT 'payid',
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  paid_at TEXT
);

-- 订单索引
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);

-- 订单项表
CREATE TABLE IF NOT EXISTS order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  book_id TEXT NOT NULL,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  price REAL NOT NULL,
  quantity INTEGER NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id)
);

-- 订单项索引
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
`;

// PostgreSQL schema statements (split for individual execution)
const postgresStatements = [
  `CREATE TABLE IF NOT EXISTS books (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    title_en TEXT NOT NULL,
    author TEXT NOT NULL,
    author_en TEXT NOT NULL,
    price NUMERIC(10,2) NOT NULL,
    cover_color TEXT NOT NULL,
    description TEXT,
    specs TEXT,
    on_sale INTEGER DEFAULT 0,
    stock INTEGER DEFAULT 100,
    category TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_books_category ON books(category)`,
  `CREATE TABLE IF NOT EXISTS carts (
    id TEXT PRIMARY KEY,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_carts_expires_at ON carts(expires_at)`,
  `CREATE TABLE IF NOT EXISTS cart_items (
    id TEXT PRIMARY KEY,
    cart_id TEXT NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
    book_id TEXT NOT NULL REFERENCES books(id),
    quantity INTEGER NOT NULL DEFAULT 1,
    added_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (cart_id, book_id)
  )`,
  `CREATE INDEX IF NOT EXISTS idx_cart_items_cart_id ON cart_items(cart_id)`,
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    order_number TEXT UNIQUE NOT NULL,
    cart_id TEXT NOT NULL,
    delivery_type TEXT NOT NULL CHECK (delivery_type IN ('pickup', 'delivery')),
    shipping_address TEXT,
    billing_address TEXT,
    email TEXT NOT NULL,
    subtotal NUMERIC(10,2) NOT NULL,
    shipping_fee NUMERIC(10,2) NOT NULL,
    gst NUMERIC(10,2) NOT NULL,
    total NUMERIC(10,2) NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending_payment',
    payment_method TEXT NOT NULL DEFAULT 'payid',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    paid_at TIMESTAMP
  )`,
  `CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at)`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    book_id TEXT NOT NULL REFERENCES books(id),
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    price NUMERIC(10,2) NOT NULL,
    quantity INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id)`,
];

export async function migrate() {
  console.log('Running migrations...');

  if (usePostgres && pgDb) {
    // PostgreSQL 迁移
    for (const statement of postgresStatements) {
      try {
        await pgDb.runAsync(statement);
      } catch (error) {
        // 忽略已存在的错误
        if (!(error instanceof Error && error.message.includes('already exists'))) {
          console.error('Migration error:', error);
        }
      }
    }
  } else if (db) {
    // SQLite 迁移
    db.exec(sqliteSchema);
  }

  console.log('Migrations completed.');
}

// 如果直接运行此文件
migrate().catch(console.error);
