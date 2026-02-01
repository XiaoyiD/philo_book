import { useState } from 'react';
import type { Book } from '@/types';
import { useCart } from '@/context/CartContext';

interface BookDetailModalProps {
  book: Book | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCartSuccess: (bookTitle: string) => void;
}

export default function BookDetailModal({
  book,
  isOpen,
  onClose,
  onAddToCartSuccess,
}: BookDetailModalProps) {
  const { addToCart } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  if (!isOpen || !book) return null;

  const handleAddToCart = async () => {
    if (isAdding) return;

    setIsAdding(true);
    try {
      await addToCart(book);
      setJustAdded(true);
      onAddToCartSuccess(book.title);
      setTimeout(() => {
        setJustAdded(false);
      }, 2000);
    } catch (err) {
      console.error('Failed to add to cart:', err);
      alert('添加失败，请重试');
    } finally {
      setIsAdding(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 z-[1000] flex items-center justify-center p-4 md:p-8"
      onClick={handleBackdropClick}
    >
      <div className="bg-white max-w-[720px] w-full max-h-[90vh] overflow-y-auto relative rounded-sm shadow-xl">
        {/* Close button */}
        <button
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center z-10 group hover:bg-gray-100 rounded-full transition-colors"
          onClick={onClose}
          aria-label="关闭"
        >
          <svg
            className="w-5 h-5 text-secondary group-hover:text-primary transition-colors"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {/* Book Cover */}
          <div
            className="w-full aspect-[3/4] flex flex-col items-center justify-center p-8 md:p-10"
            style={{ backgroundColor: book.coverColor }}
          >
            <div className="text-lg md:text-xl font-light tracking-[3px] text-primary text-center leading-relaxed whitespace-pre-line">
              {book.titleEn}
            </div>
          </div>

          {/* Book Info */}
          <div className="p-6 md:p-8 flex flex-col">
            <h2 className="text-2xl md:text-3xl font-light tracking-[3px] mb-3">
              {book.title}
            </h2>
            <p className="text-base text-muted tracking-[2px] mb-4">
              {book.author}
            </p>
            <p className="text-xl md:text-2xl tracking-[2px] mb-6 text-primary font-medium">
              ${book.price.toFixed(2)}
            </p>

            {book.description && (
              <div className="border-t border-border pt-5 mb-5">
                <p className="text-sm md:text-base leading-relaxed text-secondary tracking-[0.5px]">
                  {book.description}
                </p>
              </div>
            )}

            {book.specs && (
              <div className="text-xs md:text-sm text-muted leading-loose tracking-[0.5px] mb-6 whitespace-pre-line">
                {book.specs}
              </div>
            )}

            <div className="mt-auto">
              <button
                onClick={handleAddToCart}
                disabled={isAdding}
                className={`w-full py-3.5 border-none text-sm tracking-[2px] cursor-pointer transition-all duration-300 font-medium text-white rounded-sm ${
                  justAdded
                    ? 'bg-[#4a7c59]'
                    : isAdding
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-primary hover:bg-[#1a1a1a]'
                }`}
              >
                {justAdded ? '已加入购物车 ✓' : isAdding ? '添加中...' : '加入购物车'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
