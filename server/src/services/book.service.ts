import { db, BookRow } from '../db/index.js';
import type { Book, BookDetail, BookListQuery, Pagination } from '../schemas/book.schema.js';
import { Errors } from '../utils/errors.js';

// 行数据转换为 API 响应格式
function rowToBook(row: BookRow): Book {
  return {
    id: row.id,
    title: row.title,
    titleEn: row.title_en,
    author: row.author,
    authorEn: row.author_en,
    price: row.price,
    coverColor: row.cover_color,
    onSale: row.on_sale === 1,
    category: row.category,
  };
}

function rowToBookDetail(row: BookRow): BookDetail {
  return {
    ...rowToBook(row),
    description: row.description,
    specs: row.specs,
    stock: row.stock,
  };
}

export const bookService = {
  // 获取书籍列表
  list(query: BookListQuery): { data: Book[]; pagination: Pagination } {
    const { category, search, page, limit } = query;
    const offset = (page - 1) * limit;

    let whereClauses: string[] = [];
    let params: Record<string, unknown> = {};

    if (category) {
      whereClauses.push('category = @category');
      params.category = category;
    }

    if (search) {
      whereClauses.push(
        '(title LIKE @search OR author LIKE @search OR title_en LIKE @search OR author_en LIKE @search)'
      );
      params.search = `%${search}%`;
    }

    const whereClause = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // 获取总数
    const countStmt = db.prepare(`SELECT COUNT(*) as count FROM books ${whereClause}`);
    const { count: total } = countStmt.get(params) as { count: number };

    // 获取数据
    const dataStmt = db.prepare(`
      SELECT * FROM books
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT @limit OFFSET @offset
    `);

    const rows = dataStmt.all({ ...params, limit, offset }) as BookRow[];
    const data = rows.map(rowToBook);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  // 获取书籍详情
  getById(id: string): BookDetail {
    const stmt = db.prepare('SELECT * FROM books WHERE id = ?');
    const row = stmt.get(id) as BookRow | undefined;

    if (!row) {
      throw Errors.bookNotFound(id);
    }

    return rowToBookDetail(row);
  },

  // 检查库存
  checkStock(bookId: string, quantity: number): BookRow {
    const stmt = db.prepare('SELECT * FROM books WHERE id = ?');
    const row = stmt.get(bookId) as BookRow | undefined;

    if (!row) {
      throw Errors.bookNotFound(bookId);
    }

    if (row.stock < quantity) {
      throw Errors.insufficientStock(bookId, quantity, row.stock);
    }

    return row;
  },

  // 扣减库存
  decreaseStock(bookId: string, quantity: number): void {
    const stmt = db.prepare('UPDATE books SET stock = stock - ? WHERE id = ? AND stock >= ?');
    const result = stmt.run(quantity, bookId, quantity);

    if (result.changes === 0) {
      const book = this.getById(bookId);
      throw Errors.insufficientStock(bookId, quantity, book.stock);
    }
  },
};
