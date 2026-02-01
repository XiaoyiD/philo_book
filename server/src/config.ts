const env = process.env;

export const config = {
  port: parseInt(env.PORT || '3001', 10),
  host: env.HOST || '0.0.0.0',
  nodeEnv: env.NODE_ENV || 'development',

  // CORS origins
  corsOrigins: env.CORS_ORIGINS?.split(',').map(s => s.trim()) || [
    'http://localhost:5173',
    'http://localhost:3000',
  ],
  frontendUrl: env.FRONTEND_URL || 'http://localhost:5173',

  // 购物车
  cart: {
    cookieName: 'cartId',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 天
  },

  // 运费
  shipping: {
    freeThreshold: 58, // 满 58 免运费
    deliveryFee: 12.99,
  },

  // 税率
  gstRate: 0.1, // 10% GST

  // PayID
  payment: {
    payId: 'payments@zhesi.com.au',
    payeeName: 'ZHESI BOOKS PTY LTD',
    expiresIn: 900, // 15 分钟
  },

  // 门店地址
  store: {
    address: 'Sydney CBD, 123 Philosophy Lane',
  },

  // 数据库
  db: {
    // 如果设置了 DATABASE_URL，使用 PostgreSQL；否则使用 SQLite
    url: env.DATABASE_URL || '',
    sqlitePath: './data/bookstore.db',
    usePostgres: !!env.DATABASE_URL,
  },
} as const;
