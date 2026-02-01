import type { CartItem } from '@/types';

interface CartItemCardProps {
  item: CartItem;
  onUpdateQuantity: (id: string, newQuantity: number) => void;
  onRemove: (id: string) => void;
}

export default function CartItemCard({
  item,
  onUpdateQuantity,
  onRemove,
}: CartItemCardProps) {
  return (
    <div className="flex gap-8 py-8 border-b border-gray-100 last:border-b-0">
      <div
        className="w-20 h-[120px] flex items-center justify-center text-xs text-muted tracking-[1px] text-center p-2"
        style={{ backgroundColor: item.coverColor || '#e8e6e1' }}
      >
        {item.titleEn.replace(/\n/g, ' ')}
      </div>

      <div className="flex-1">
        <div className="text-base mb-2 tracking-[1px]">{item.title}</div>
        <div className="text-sm text-muted mb-4 tracking-[1px]">
          {item.author}
        </div>
        <div className="text-lg text-primary tracking-[2px]">${item.price}</div>

        <div className="flex items-center gap-4 mt-4">
          <button
            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
            disabled={item.quantity <= 1}
            className="w-6 h-6 border border-gray-300 bg-white cursor-pointer transition-all duration-300 text-sm text-secondary hover:border-primary hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            -
          </button>
          <span className="text-sm text-primary min-w-5 text-center">
            {item.quantity}
          </span>
          <button
            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
            className="w-6 h-6 border border-gray-300 bg-white cursor-pointer transition-all duration-300 text-sm text-secondary hover:border-primary hover:text-primary"
          >
            +
          </button>
        </div>
      </div>

      <button
        onClick={() => onRemove(item.id)}
        className="bg-transparent border-none text-gray-400 text-xs tracking-[2px] cursor-pointer ml-auto transition-colors duration-300 hover:text-primary self-start"
      >
        移除
      </button>
    </div>
  );
}
