interface AddToCartToastProps {
  isVisible: boolean;
  bookTitle: string;
  onViewCart: () => void;
  onClose: () => void;
}

export default function AddToCartToast({
  isVisible,
  bookTitle,
  onViewCart,
  onClose,
}: AddToCartToastProps) {
  if (!isVisible) return null;

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[1100] animate-slide-up">
      <div className="bg-white border border-border shadow-lg px-6 py-4 flex items-center gap-6 min-w-[300px]">
        <div className="flex-1">
          <div className="flex items-center gap-2 text-[#4a7c59] text-sm mb-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="tracking-[1px]">已加入购物车</span>
          </div>
          <div className="text-xs text-muted tracking-[1px] truncate max-w-[180px]">
            {bookTitle}
          </div>
        </div>
        <button
          onClick={onViewCart}
          className="px-4 py-2 bg-primary text-white text-xs tracking-[2px] hover:bg-[#1a1a1a] transition-colors"
        >
          查看购物车
        </button>
        <button
          onClick={onClose}
          className="text-muted hover:text-primary transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
