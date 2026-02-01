export interface Book {
  id: string;
  title: string;
  titleEn: string;
  author: string;
  authorEn: string;
  price: number;
  coverColor: string;
  onSale?: boolean;
  category?: string;
  description?: string | null;
  specs?: string | null;
  stock?: number;
}

export interface Category {
  id: string;
  name: string;
}

export interface NavLink {
  id: string;
  label: string;
  href: string;
}

export interface FooterSection {
  id: string;
  title: string;
  content?: string;
  links?: { label: string; href: string }[];
}

// Checkout types - aligned with API response
export interface CartItem {
  id: string;        // cart item id from API
  bookId: string;    // book id
  title: string;
  titleEn: string;   // for display as image text
  author: string;
  price: number;
  coverColor: string;
  quantity: number;
  subtotal: number;
}

export type DeliveryType = 'pickup' | 'delivery';

export interface Address {
  firstName: string;
  lastName: string;
  phone: string;
  address1: string;
  address2?: string;
  suburb: string;
  state: string;
  postcode: string;
  country: string;
}

export interface CheckoutStep {
  id: string;
  label: string;
  active: boolean;
}

export interface OrderDetails {
  orderNumber: string;
  paymentAmount: string;
  deliveryMethod: string;
  deliveryAddress?: string;
}
