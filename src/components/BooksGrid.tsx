import { useState, useEffect } from 'react';
import type { Book } from '@/types';
import { api, ApiBook } from '@/api/api';
import BookCard from './BookCard';
import BookDetailModal from './BookDetailModal';
import AddToCartToast from './AddToCartToast';

interface BooksGridProps {
  onNavigateToCart: () => void;
}

// Transform API book to local Book type
function transformBook(apiBook: ApiBook): Book {
  return {
    id: apiBook.id,
    title: apiBook.title,
    titleEn: apiBook.titleEn,
    author: apiBook.author,
    authorEn: apiBook.authorEn,
    price: apiBook.price,
    coverColor: apiBook.coverColor,
    onSale: apiBook.onSale,
    category: apiBook.category,
  };
}

export default function BooksGrid({ onNavigateToCart }: BooksGridProps) {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Toast state
  const [showToast, setShowToast] = useState(false);
  const [addedBookTitle, setAddedBookTitle] = useState('');

  useEffect(() => {
    async function fetchBooks() {
      try {
        setIsLoading(true);
        setError(null);
        const response = await api.books.list();
        setBooks(response.data.map(transformBook));
      } catch (err) {
        setError('Failed to load books');
        console.error('Failed to fetch books:', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchBooks();
  }, []);

  const handleBookClick = async (book: Book) => {
    try {
      // Fetch full book details (includes description, specs, stock)
      const detail = await api.books.getById(book.id);
      setSelectedBook({
        ...book,
        description: detail.description,
        specs: detail.specs,
        stock: detail.stock,
      });
      setIsModalOpen(true);
    } catch (err) {
      console.error('Failed to fetch book details:', err);
      // Fall back to basic book info
      setSelectedBook(book);
      setIsModalOpen(true);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedBook(null);
  };

  const handleAddToCartSuccess = (bookTitle: string) => {
    setAddedBookTitle(bookTitle);
    setShowToast(true);
    // Auto-hide toast after 5 seconds
    setTimeout(() => {
      setShowToast(false);
    }, 5000);
  };

  const handleViewCart = () => {
    setShowToast(false);
    onNavigateToCart();
  };

  const handleCloseToast = () => {
    setShowToast(false);
  };

  if (isLoading) {
    return (
      <section id="books" className="max-w-[1000px] mx-auto my-32 px-12">
        <h2 className="text-2xl font-light tracking-[8px] mb-16 text-center text-primary">
          精选书目
        </h2>
        <div className="text-center text-muted">Loading...</div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="books" className="max-w-[1000px] mx-auto my-32 px-12">
        <h2 className="text-2xl font-light tracking-[8px] mb-16 text-center text-primary">
          精选书目
        </h2>
        <div className="text-center text-red-500">{error}</div>
      </section>
    );
  }

  return (
    <>
      <section id="books" className="max-w-[1000px] mx-auto my-32 px-12">
        <h2 className="text-2xl font-light tracking-[8px] mb-16 text-center text-primary">
          精选书目
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-y-16 gap-x-12">
          {books.map((book) => (
            <BookCard key={book.id} book={book} onClick={handleBookClick} />
          ))}
        </div>

        <BookDetailModal
          book={selectedBook}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onAddToCartSuccess={handleAddToCartSuccess}
        />
      </section>

      <AddToCartToast
        isVisible={showToast}
        bookTitle={addedBookTitle}
        onViewCart={handleViewCart}
        onClose={handleCloseToast}
      />
    </>
  );
}
