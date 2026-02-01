import type { Book, Category, NavLink, FooterSection, CartItem, CheckoutStep } from '@/types';

export const navLinks: NavLink[] = [
  { id: '1', label: '书籍', href: '#books' },
  { id: '2', label: '关于', href: '#about' },
  { id: '3', label: '联系', href: '#contact' },
];

export const categories: Category[] = [
  { id: '1', name: '古典' },
  { id: '2', name: '存在' },
  { id: '3', name: '伦理' },
  { id: '4', name: '认知' },
];

export const books: Book[] = [
  {
    id: '1',
    title: '理想国',
    titleEn: 'THE\nREPUBLIC',
    author: '柏拉图',
    authorEn: 'PLATO',
    price: 42,
    coverColor: '#d4c5b9',
    onSale: true,
    description: '《理想国》是古希腊哲学家柏拉图的代表作，是西方哲学史上最重要的著作之一。书中通过苏格拉底与他人的对话，探讨了正义、国家治理、教育、以及理想社会的构建。柏拉图提出了著名的"哲学王"理念，认为只有哲学家才能成为最好的统治者。',
    specs: '出版社：商务印书馆\n译者：郭斌和 / 张竹明\n页数：456页\nISBN：9787100040365',
  },
  {
    id: '2',
    title: '存在与时间',
    titleEn: 'BEING\nAND\nTIME',
    author: '海德格尔',
    authorEn: 'HEIDEGGER',
    price: 68,
    coverColor: '#c7d3d4',
    description: '《存在与时间》是德国哲学家马丁·海德格尔的代表作，被视为20世纪最重要的哲学著作之一。海德格尔在书中重新审视了"存在"这一哲学基本问题，提出了"此在"（Dasein）的概念，深刻影响了现象学和存在主义哲学的发展。',
    specs: '出版社：生活·读书·新知三联书店\n译者：陈嘉映 / 王庆节\n页数：528页\nISBN：9787108008763',
  },
  {
    id: '3',
    title: '纯粹理性批判',
    titleEn: 'CRITIQUE\nOF PURE\nREASON',
    author: '康德',
    authorEn: 'KANT',
    price: 56,
    coverColor: '#e8e6e1',
    onSale: true,
    description: '《纯粹理性批判》是德国哲学家伊曼努尔·康德的三大批判著作之一，标志着哲学史上的"哥白尼式革命"。康德在书中探讨了人类认识的界限和可能性，区分了现象与物自体，建立了先验哲学体系。',
    specs: '出版社：人民出版社\n译者：邓晓芒\n页数：682页\nISBN：9787010079295',
  },
  {
    id: '4',
    title: '沉思录',
    titleEn: 'MEDITATIONS',
    author: '马可·奥勒留',
    authorEn: 'AURELIUS',
    price: 38,
    coverColor: '#d5cfc4',
    description: '《沉思录》是罗马帝国皇帝马可·奥勒留写给自己的精神指南，是斯多葛哲学的经典之作。全书记录了作者对生命、死亡、义务和美德的深刻思考，充满了智慧和对人性的洞察。这是一本超越时代的心灵之书。',
    specs: '出版社：中央编译出版社\n译者：何怀宏\n页数：288页\nISBN：9787507323788',
  },
  {
    id: '5',
    title: '查拉图斯特拉如是说',
    titleEn: 'THUS\nSPOKE\nZARATHUSTRA',
    author: '尼采',
    authorEn: 'NIETZSCHE',
    price: 45,
    coverColor: '#ccd5d8',
    onSale: true,
    description: '《查拉图斯特拉如是说》是德国哲学家弗里德里希·尼采的代表作，以诗意的语言阐述了"超人"哲学、"永恒轮回"和"权力意志"等核心思想。这是一部充满激情和挑战传统价值观的作品，对现代哲学产生了深远影响。',
    specs: '出版社：译林出版社\n译者：黄明嘉\n页数：352页\nISBN：9787544753968',
  },
  {
    id: '6',
    title: '局外人',
    titleEn: 'THE\nSTRANGER',
    author: '加缪',
    authorEn: 'CAMUS',
    price: 35,
    coverColor: '#e0d8cc',
    description: '《局外人》是法国作家阿尔贝·加缪的代表作，是存在主义文学的经典。小说通过主人公默尔索的经历，展现了荒诞哲学的核心思想——人在荒诞世界中的存在状态。这部作品以其独特的叙事风格和深刻的哲学内涵而闻名。',
    specs: '出版社：译林出版社\n译者：柳鸣九\n页数：128页\nISBN：9787544769938',
  },
];

export const footerSections: FooterSection[] = [
  {
    id: '1',
    title: '关于哲思',
    content: '我们致力于传播哲学思想，让每一个热爱思考的灵魂都能找到属于自己的精神食粮。阅读经典，思考生命。',
  },
  {
    id: '2',
    title: '导航',
    links: [
      { label: '书籍', href: '#books' },
      { label: '关于我们', href: '#about' },
      { label: '联系方式', href: '#contact' },
      { label: '隐私政策', href: '#' },
    ],
  },
  {
    id: '3',
    title: '联系',
    links: [
      { label: 'hello@zhesi.com', href: 'mailto:hello@zhesi.com' },
      { label: '微信公众号', href: '#' },
      { label: '微博', href: '#' },
    ],
  },
];

export const quote = {
  text: '"我思故我在"',
  author: 'RENÉ DESCARTES',
};

export const heroData = {
  title: '思考的维度',
  subtitle: 'DIMENSIONS OF THOUGHT',
  quote: '"The unexamined life is not worth living"',
};

// Checkout data (legacy - now loaded from API)
export const initialCartItems: CartItem[] = [
  {
    id: 'cart_item_1',
    bookId: '1',
    title: '理想国',
    titleEn: 'THE REPUBLIC',
    author: '柏拉图',
    price: 42,
    coverColor: '#d4c5b9',
    quantity: 1,
    subtotal: 42,
  },
  {
    id: 'cart_item_2',
    bookId: '2',
    title: '存在与时间',
    titleEn: 'BEING AND TIME',
    author: '海德格尔',
    price: 68,
    coverColor: '#c7d3d4',
    quantity: 1,
    subtotal: 68,
  },
  {
    id: 'cart_item_3',
    bookId: '4',
    title: '沉思录',
    titleEn: 'MEDITATIONS',
    author: '马可·奥勒留',
    price: 38,
    coverColor: '#d5cfc4',
    quantity: 1,
    subtotal: 38,
  },
];

export const checkoutSteps: CheckoutStep[] = [
  { id: '1', label: '购物车', active: true },
  { id: '2', label: '配送', active: false },
  { id: '3', label: '支付', active: false },
];

export const australianStates = [
  { value: '', label: '选择州' },
  { value: 'NSW', label: 'NSW' },
  { value: 'VIC', label: 'VIC' },
  { value: 'QLD', label: 'QLD' },
  { value: 'SA', label: 'SA' },
  { value: 'WA', label: 'WA' },
  { value: 'TAS', label: 'TAS' },
  { value: 'NT', label: 'NT' },
  { value: 'ACT', label: 'ACT' },
];

export const paymentInstructions = [
  '打开您的银行APP（如CommBank, NAB, Westpac等）',
  '选择"PayID转账"或"Pay Someone"',
  '输入以下PayID和金额完成支付',
];

export const checkoutConstants = {
  FREE_SHIPPING_THRESHOLD: 58,
  DELIVERY_FEE: 12.99,
  GST_RATE: 0.1,
  PAYID: 'payments@zhesi.com.au',
  PAYEE_NAME: 'ZHESI BOOKS PTY LTD',
  STORE_ADDRESS: 'Sydney CBD, 123 Philosophy Lane',
};
