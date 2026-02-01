import type { Book } from '@/types';

interface BookCardProps {
  book: Book;
  onClick?: (book: Book) => void;
}

export default function BookCard({ book, onClick }: BookCardProps) {
  const handleClick = () => {
    onClick?.(book);
  };

  return (
    <div
      onClick={handleClick}
      className="cursor-pointer transition-transform duration-400 hover:-translate-y-2"
    >
      <div
        className="w-full aspect-[2/3] mb-6 flex flex-col items-center justify-center p-8 relative overflow-hidden"
        style={{ backgroundColor: book.coverColor }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-black/5 to-transparent" />

        {book.onSale && (
          <span className="absolute top-4 right-4 text-xs text-muted tracking-[2px] z-10">
            特惠
          </span>
        )}

        <div className="text-xl font-light tracking-[3px] text-primary text-center z-10 leading-relaxed whitespace-pre-line">
          {book.titleEn}
        </div>
        <div className="text-xs text-muted mt-4 tracking-[2px] z-10">
          {book.authorEn}
        </div>
      </div>

      <div className="text-center">
        <h3 className="text-lg font-light mb-2 text-primary tracking-[2px]">
          {book.title}
        </h3>
        <p className="text-muted text-sm mb-4 tracking-[1px]">{book.author}</p>
        <p className="text-base text-secondary tracking-[2px] mb-4">
          ¥ {book.price}
        </p>
        <span className="inline-block text-secondary text-sm tracking-[2px] border-b border-gray-300 pb-0.5 transition-all duration-300 hover:text-primary hover:border-primary">
          查看详情
        </span>
      </div>
    </div>
  );
}
