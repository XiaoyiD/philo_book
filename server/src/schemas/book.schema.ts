import { z } from 'zod';

// 书籍列表查询参数
export const bookListQuerySchema = z.object({
  category: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export type BookListQuery = z.infer<typeof bookListQuerySchema>;

// 书籍响应
export const bookSchema = z.object({
  id: z.string(),
  title: z.string(),
  titleEn: z.string(),
  author: z.string(),
  authorEn: z.string(),
  price: z.number(),
  coverColor: z.string(),
  onSale: z.boolean(),
  category: z.string(),
});

export const bookDetailSchema = bookSchema.extend({
  description: z.string().nullable(),
  specs: z.string().nullable(),
  stock: z.number(),
});

export type Book = z.infer<typeof bookSchema>;
export type BookDetail = z.infer<typeof bookDetailSchema>;

// 分页响应
export const paginationSchema = z.object({
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

export type Pagination = z.infer<typeof paginationSchema>;
