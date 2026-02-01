import { FastifyInstance } from 'fastify';
import { bookService } from '../services/book.service.js';
import { bookListQuerySchema } from '../schemas/book.schema.js';
import { AppError, sendError, ErrorCode } from '../utils/errors.js';
import { ZodError } from 'zod';

export async function bookRoutes(fastify: FastifyInstance) {
  // GET /api/v1/books - 获取书籍列表
  fastify.get('/books', {
    schema: {
      tags: ['Books'],
      summary: '获取书籍列表',
      description: '获取所有书籍，支持分页、分类筛选和搜索',
      querystring: {
        type: 'object',
        properties: {
          category: { type: 'string', description: '分类筛选（古典/存在/伦理/认知）' },
          search: { type: 'string', description: '搜索关键词（匹配标题、作者）' },
          page: { type: 'integer', default: 1, minimum: 1, description: '页码' },
          limit: { type: 'integer', default: 20, minimum: 1, maximum: 100, description: '每页数量' },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const query = bookListQuerySchema.parse(request.query);
      const result = bookService.list(query);

      return { data: result.data, pagination: result.pagination };
    } catch (error) {
      if (error instanceof ZodError) {
        return sendError(reply, 400, ErrorCode.VALIDATION_ERROR, '请求参数验证失败', {
          fields: error.errors.map((e) => e.path.join('.')),
        });
      }
      throw error;
    }
  });

  // GET /api/v1/books/:id - 获取书籍详情
  fastify.get<{ Params: { id: string } }>('/books/:id', {
    schema: {
      tags: ['Books'],
      summary: '获取书籍详情',
      description: '根据书籍ID获取详细信息，包括描述、规格和库存',
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '书籍ID' },
        },
        required: ['id'],
      },
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params;
      const book = bookService.getById(id);

      return { data: book };
    } catch (error) {
      if (error instanceof AppError) {
        return sendError(reply, error.statusCode, error.code, error.message, error.details);
      }
      throw error;
    }
  });
}
