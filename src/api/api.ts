// API Client for Philosophy Bookstore
// All requests include credentials: 'include' for cookie-based cart session

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

// Types matching backend responses
export interface ApiBook {
  id: string;
  title: string;
  titleEn: string;
  author: string;
  authorEn: string;
  price: number;
  coverColor: string;
  onSale: boolean;
  category: string;
}

export interface ApiBookDetail extends ApiBook {
  description: string | null;
  specs: string | null;
  stock: number;
}

export interface ApiCartItemBook {
  id: string;
  title: string;
  titleEn: string;
  author: string;
  price: number;
  coverColor: string;
  stock: number;
}

export interface ApiCartItem {
  id: string;
  bookId: string;
  book: ApiCartItemBook;
  quantity: number;
  subtotal: number;
}

export interface ApiCart {
  id: string;
  items: ApiCartItem[];
  itemCount: number;
  subtotal: number;
}

export interface ApiCartSummary {
  itemCount: number;
  subtotal: number;
}

export interface ApiPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiBooksResponse {
  data: ApiBook[];
  pagination: ApiPagination;
}

export interface ApiAddress {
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

export interface ApiOrderItem {
  title: string;
  author: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface ApiOrder {
  id: string;
  orderNumber: string;
  status: string;
  deliveryType: 'pickup' | 'delivery';
  items: ApiOrderItem[];
  subtotal: number;
  shippingFee: number;
  gst: number;
  total: number;
  shippingAddress?: ApiAddress;
  email: string;
  payment: {
    method: string;
    payId: string;
    payeeName: string;
    expiresIn: number;
  };
  createdAt: string;
}

export interface CreateOrderInput {
  deliveryType: 'pickup' | 'delivery';
  email: string;
  shippingAddress?: ApiAddress;
  billingAddress?: ApiAddress;
  sameAsShipping?: boolean;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

// Custom error class
export class ApiRequestError extends Error {
  code: string;
  statusCode: number;
  details?: unknown;

  constructor(code: string, message: string, statusCode: number, details?: unknown) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    this.name = 'ApiRequestError';
  }
}

// Generic fetch wrapper
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    credentials: 'include', // Important: include cookies for cartId
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    const error = data as ApiError;
    throw new ApiRequestError(
      error.error?.code || 'UNKNOWN_ERROR',
      error.error?.message || 'An unknown error occurred',
      response.status,
      error.error?.details
    );
  }

  return data as T;
}

// ============ Books API ============

export async function getBooks(params?: {
  category?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<ApiBooksResponse> {
  const searchParams = new URLSearchParams();
  if (params?.category) searchParams.set('category', params.category);
  if (params?.search) searchParams.set('search', params.search);
  if (params?.page) searchParams.set('page', params.page.toString());
  if (params?.limit) searchParams.set('limit', params.limit.toString());

  const queryString = searchParams.toString();
  const endpoint = queryString ? `/books?${queryString}` : '/books';

  return request<ApiBooksResponse>(endpoint);
}

interface GetBookDetailResponse {
  data: ApiBookDetail;
}

export async function getBookById(id: string): Promise<ApiBookDetail> {
  const response = await request<GetBookDetailResponse>(`/books/${id}`);
  return response.data;
}

// ============ Cart API ============

// Response types for cart operations
interface GetCartResponse {
  data: ApiCart;
}

interface AddToCartResponse {
  data: ApiCartItem;
  cartSummary: ApiCartSummary;
}

interface UpdateCartItemResponse {
  data: { id: string; quantity: number; subtotal: number };
  cartSummary: ApiCartSummary;
}

interface RemoveCartItemResponse {
  data: { removed: boolean };
  cartSummary: ApiCartSummary;
}

export async function getCart(): Promise<ApiCart> {
  const response = await request<GetCartResponse>('/cart');
  return response.data;
}

export async function addToCart(bookId: string, quantity: number = 1): Promise<ApiCart> {
  // Add item, then fetch full cart to get updated state
  await request<AddToCartResponse>('/cart/items', {
    method: 'POST',
    body: JSON.stringify({ bookId, quantity }),
  });
  // Fetch the full cart to get all items
  return getCart();
}

export async function updateCartItem(itemId: string, quantity: number): Promise<ApiCart> {
  await request<UpdateCartItemResponse>(`/cart/items/${itemId}`, {
    method: 'PATCH',
    body: JSON.stringify({ quantity }),
  });
  // Fetch the full cart to get all items
  return getCart();
}

export async function removeCartItem(itemId: string): Promise<ApiCart> {
  await request<RemoveCartItemResponse>(`/cart/items/${itemId}`, {
    method: 'DELETE',
  });
  // Fetch the full cart to get all items
  return getCart();
}

// ============ Orders API ============

interface CreateOrderResponse {
  data: ApiOrder;
}

interface GetOrderResponse {
  data: ApiOrder;
}

export async function createOrder(input: CreateOrderInput): Promise<ApiOrder> {
  const response = await request<CreateOrderResponse>('/orders', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return response.data;
}

export async function getOrder(orderNumber: string): Promise<ApiOrder> {
  const response = await request<GetOrderResponse>(`/orders/${orderNumber}`);
  return response.data;
}

// Export all API functions as a single object for convenience
export const api = {
  books: {
    list: getBooks,
    getById: getBookById,
  },
  cart: {
    get: getCart,
    addItem: addToCart,
    updateItem: updateCartItem,
    removeItem: removeCartItem,
  },
  orders: {
    create: createOrder,
    getByNumber: getOrder,
  },
};
