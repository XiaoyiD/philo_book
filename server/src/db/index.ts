import Database from 'better-sqlite3';
import pg from 'pg';
import { config } from '../config.js';
import { mkdirSync, existsSync } from 'fs';
import { dirname } from 'path';

// 类型定义
export interface BookRow {
  id: string;
  title: string;
  title_en: string;
  author: string;
  author_en: string;
  price: number;
  cover_color: string;
  description: string | null;
  specs: string | null;
  on_sale: number | boolean;
  stock: number;
  category: string;
  created_at: string;
  updated_at: string;
}

export interface CartRow {
  id: string;
  created_at: string;
  updated_at: string;
  expires_at: string;
}

export interface CartItemRow {
  id: string;
  cart_id: string;
  book_id: string;
  quantity: number;
  added_at: string;
}

export interface OrderRow {
  id: string;
  order_number: string;
  cart_id: string;
  delivery_type: 'pickup' | 'delivery';
  shipping_address: string | null;
  billing_address: string | null;
  email: string;
  subtotal: number;
  shipping_fee: number;
  gst: number;
  total: number;
  status: string;
  payment_method: string;
  created_at: string;
  updated_at: string;
  paid_at: string | null;
}

export interface OrderItemRow {
  id: string;
  order_id: string;
  book_id: string;
  title: string;
  author: string;
  price: number;
  quantity: number;
}

// PostgreSQL 适配器（用于生产环境）
class PostgresAdapter {
  private pool: pg.Pool;

  constructor(connectionString: string) {
    this.pool = new pg.Pool({
      connectionString,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    });
  }

  // 将 SQLite 风格的 SQL 转换为 PostgreSQL 风格
  private convertSql(sql: string): string {
    let paramIndex = 0;
    let converted = sql.replace(/\?/g, () => `$${++paramIndex}`);
    converted = converted.replace(/datetime\('now'\)/gi, 'NOW()');
    return converted;
  }

  async queryAsync<T>(sql: string, params: unknown[] = []): Promise<T[]> {
    const convertedSql = this.convertSql(sql);
    const result = await this.pool.query(convertedSql, params);
    return result.rows as T[];
  }

  async queryOneAsync<T>(sql: string, params: unknown[] = []): Promise<T | undefined> {
    const rows = await this.queryAsync<T>(sql, params);
    return rows[0];
  }

  async runAsync(sql: string, params: unknown[] = []): Promise<{ changes: number }> {
    const convertedSql = this.convertSql(sql);
    const result = await this.pool.query(convertedSql, params);
    return { changes: result.rowCount || 0 };
  }

  async execAsync(sql: string): Promise<void> {
    const statements = sql.split(';').filter(s => s.trim());
    for (const statement of statements) {
      if (statement.trim()) {
        await this.pool.query(statement);
      }
    }
  }

  async transactionAsync<T>(fn: () => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await fn();
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

// 创建数据库实例
let sqliteDb: Database.Database | null = null;
let postgresAdapter: PostgresAdapter | null = null;

if (config.db.usePostgres) {
  console.log('Using PostgreSQL database');
  postgresAdapter = new PostgresAdapter(config.db.url);
} else {
  console.log('Using SQLite database');
  const dbDir = dirname(config.db.sqlitePath);
  if (!existsSync(dbDir)) {
    mkdirSync(dbDir, { recursive: true });
  }
  sqliteDb = new Database(config.db.sqlitePath);
  sqliteDb.pragma('journal_mode = WAL');
  sqliteDb.pragma('foreign_keys = ON');
}

// 导出 SQLite 数据库对象（用于本地开发 - 向后兼容）
export const db = sqliteDb as Database.Database;

// 导出 PostgreSQL 适配器（用于生产环境）
export const pgDb = postgresAdapter;

// 是否使用 PostgreSQL
export const usePostgres = config.db.usePostgres;
