import { buildApp } from './app.js';
import { config } from './config.js';
import { migrate } from './db/migrate.js';

async function main() {
  // 运行数据库迁移
  migrate();

  // 构建应用
  const app = await buildApp();

  // 启动服务器
  try {
    await app.listen({ port: config.port, host: config.host });
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   哲思书店 API 服务已启动                                   ║
║                                                            ║
║   Local:   http://localhost:${config.port}                       ║
║   Swagger: http://localhost:${config.port}/docs                  ║
║   Health:  http://localhost:${config.port}/health                ║
║                                                            ║
║   API Endpoints:                                           ║
║   - GET    /api/v1/books                                   ║
║   - GET    /api/v1/books/:id                               ║
║   - GET    /api/v1/cart                                    ║
║   - POST   /api/v1/cart/items                              ║
║   - PATCH  /api/v1/cart/items/:itemId                      ║
║   - DELETE /api/v1/cart/items/:itemId                      ║
║   - POST   /api/v1/orders                                  ║
║   - GET    /api/v1/orders/:orderNumber                     ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

main();
