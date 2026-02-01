import { db, pgDb, usePostgres } from './index.js';
import { migrate } from './migrate.js';
import { nanoid } from 'nanoid';

const books = [
  {
    id: nanoid(),
    title: '理想国',
    title_en: 'THE\nREPUBLIC',
    author: '柏拉图',
    author_en: 'PLATO',
    price: 42.0,
    cover_color: '#d4c5b9',
    on_sale: 1,
    category: '古典',
    description:
      '《理想国》是古希腊哲学家柏拉图的代表作，是西方哲学史上最重要的著作之一。书中通过苏格拉底与他人的对话，探讨了正义、国家治理、教育、以及理想社会的构建。柏拉图提出了著名的"哲学王"理念，认为只有哲学家才能成为最好的统治者。',
    specs: '出版社：商务印书馆\n译者：郭斌和 / 张竹明\n页数：456页\nISBN：9787100040365',
    stock: 50,
  },
  {
    id: nanoid(),
    title: '存在与时间',
    title_en: 'BEING\nAND\nTIME',
    author: '海德格尔',
    author_en: 'HEIDEGGER',
    price: 68.0,
    cover_color: '#c7d3d4',
    on_sale: 0,
    category: '存在',
    description:
      '《存在与时间》是德国哲学家马丁·海德格尔的代表作，被视为20世纪最重要的哲学著作之一。海德格尔在书中重新审视了"存在"这一哲学基本问题，提出了"此在"（Dasein）的概念，深刻影响了现象学和存在主义哲学的发展。',
    specs: '出版社：生活·读书·新知三联书店\n译者：陈嘉映 / 王庆节\n页数：528页\nISBN：9787108008763',
    stock: 30,
  },
  {
    id: nanoid(),
    title: '纯粹理性批判',
    title_en: 'CRITIQUE\nOF PURE\nREASON',
    author: '康德',
    author_en: 'KANT',
    price: 56.0,
    cover_color: '#e8e6e1',
    on_sale: 1,
    category: '认知',
    description:
      '《纯粹理性批判》是德国哲学家伊曼努尔·康德的三大批判著作之一，标志着哲学史上的"哥白尼式革命"。康德在书中探讨了人类认识的界限和可能性，区分了现象与物自体，建立了先验哲学体系。',
    specs: '出版社：人民出版社\n译者：邓晓芒\n页数：682页\nISBN：9787010079295',
    stock: 40,
  },
  {
    id: nanoid(),
    title: '沉思录',
    title_en: 'MEDITATIONS',
    author: '马可·奥勒留',
    author_en: 'AURELIUS',
    price: 38.0,
    cover_color: '#d5cfc4',
    on_sale: 0,
    category: '伦理',
    description:
      '《沉思录》是罗马帝国皇帝马可·奥勒留写给自己的精神指南，是斯多葛哲学的经典之作。全书记录了作者对生命、死亡、义务和美德的深刻思考，充满了智慧和对人性的洞察。这是一本超越时代的心灵之书。',
    specs: '出版社：中央编译出版社\n译者：何怀宏\n页数：288页\nISBN：9787507323788',
    stock: 60,
  },
  {
    id: nanoid(),
    title: '查拉图斯特拉如是说',
    title_en: 'THUS\nSPOKE\nZARATHUSTRA',
    author: '尼采',
    author_en: 'NIETZSCHE',
    price: 45.0,
    cover_color: '#ccd5d8',
    on_sale: 1,
    category: '存在',
    description:
      '《查拉图斯特拉如是说》是德国哲学家弗里德里希·尼采的代表作，以诗意的语言阐述了"超人"哲学、"永恒轮回"和"权力意志"等核心思想。这是一部充满激情和挑战传统价值观的作品，对现代哲学产生了深远影响。',
    specs: '出版社：译林出版社\n译者：黄明嘉\n页数：352页\nISBN：9787544753968',
    stock: 45,
  },
  {
    id: nanoid(),
    title: '局外人',
    title_en: 'THE\nSTRANGER',
    author: '加缪',
    author_en: 'CAMUS',
    price: 35.0,
    cover_color: '#e0d8cc',
    on_sale: 0,
    category: '存在',
    description:
      '《局外人》是法国作家阿尔贝·加缪的代表作，是存在主义文学的经典。小说通过主人公默尔索的经历，展现了荒诞哲学的核心思想——人在荒诞世界中的存在状态。这部作品以其独特的叙事风格和深刻的哲学内涵而闻名。',
    specs: '出版社：译林出版社\n译者：柳鸣九\n页数：128页\nISBN：9787544769938',
    stock: 70,
  },
];

export async function seed() {
  console.log('Seeding database...');

  // 先运行迁移
  await migrate();

  if (usePostgres && pgDb) {
    // PostgreSQL seed
    await pgDb.runAsync('DELETE FROM order_items');
    await pgDb.runAsync('DELETE FROM orders');
    await pgDb.runAsync('DELETE FROM cart_items');
    await pgDb.runAsync('DELETE FROM carts');
    await pgDb.runAsync('DELETE FROM books');

    for (const book of books) {
      await pgDb.runAsync(
        `INSERT INTO books (id, title, title_en, author, author_en, price, cover_color, description, specs, on_sale, stock, category)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [
          book.id,
          book.title,
          book.title_en,
          book.author,
          book.author_en,
          book.price,
          book.cover_color,
          book.description,
          book.specs,
          book.on_sale,
          book.stock,
          book.category,
        ]
      );
    }
  } else if (db) {
    // SQLite seed
    db.exec('DELETE FROM order_items');
    db.exec('DELETE FROM orders');
    db.exec('DELETE FROM cart_items');
    db.exec('DELETE FROM carts');
    db.exec('DELETE FROM books');

    const insertBook = db.prepare(
      `INSERT INTO books (id, title, title_en, author, author_en, price, cover_color, description, specs, on_sale, stock, category)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    const insertMany = db.transaction((items: typeof books) => {
      for (const book of items) {
        insertBook.run(
          book.id,
          book.title,
          book.title_en,
          book.author,
          book.author_en,
          book.price,
          book.cover_color,
          book.description,
          book.specs,
          book.on_sale,
          book.stock,
          book.category
        );
      }
    });

    insertMany(books);
  }

  console.log(`Seeded ${books.length} books.`);
}

// 如果直接运行此文件
seed().catch(console.error);
