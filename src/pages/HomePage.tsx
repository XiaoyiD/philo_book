import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Categories from '@/components/Categories';
import BooksGrid from '@/components/BooksGrid';
import Quote from '@/components/Quote';
import Footer from '@/components/Footer';

interface HomePageProps {
  onNavigateToCart: () => void;
}

export default function HomePage({ onNavigateToCart }: HomePageProps) {
  return (
    <div className="min-h-screen">
      <Header onCartClick={onNavigateToCart} />
      <main>
        <Hero />
        <Categories />
        <BooksGrid onNavigateToCart={onNavigateToCart} />
        <Quote />
      </main>
      <Footer />
    </div>
  );
}
