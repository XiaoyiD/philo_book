import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import type { CartItem, Book } from '@/types';
import { api, ApiCart, ApiRequestError } from '@/api/api';

interface CartContextType {
  cartItems: CartItem[];
  cartCount: number;
  subtotal: number;
  isLoading: boolean;
  error: string | null;
  addToCart: (book: Book) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, newQuantity: number) => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Transform API cart response to local state
function transformCart(apiCart: ApiCart): CartItem[] {
  return apiCart.items.map((item) => ({
    id: item.id,
    bookId: item.bookId,
    title: item.book.title,
    titleEn: item.book.titleEn,
    author: item.book.author,
    price: item.book.price,
    coverColor: item.book.coverColor,
    quantity: item.quantity,
    subtotal: item.subtotal,
  }));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [subtotal, setSubtotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Fetch cart from API
  const refreshCart = useCallback(async () => {
    try {
      setError(null);
      const cart = await api.cart.get();
      setCartItems(transformCart(cart));
      setSubtotal(cart.subtotal);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
      } else {
        setError('Failed to load cart');
      }
      console.error('Failed to fetch cart:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load cart on mount
  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback(async (book: Book) => {
    try {
      setError(null);
      const cart = await api.cart.addItem(book.id, 1);
      setCartItems(transformCart(cart));
      setSubtotal(cart.subtotal);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
        throw err; // Re-throw so caller can handle
      }
      throw err;
    }
  }, []);

  const removeFromCart = useCallback(async (itemId: string) => {
    try {
      setError(null);
      const cart = await api.cart.removeItem(itemId);
      setCartItems(transformCart(cart));
      setSubtotal(cart.subtotal);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
      }
      console.error('Failed to remove item:', err);
    }
  }, []);

  const updateQuantity = useCallback(async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    try {
      setError(null);
      const cart = await api.cart.updateItem(itemId, newQuantity);
      setCartItems(transformCart(cart));
      setSubtotal(cart.subtotal);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
      }
      console.error('Failed to update quantity:', err);
    }
  }, []);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        subtotal,
        isLoading,
        error,
        addToCart,
        removeFromCart,
        updateQuantity,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
