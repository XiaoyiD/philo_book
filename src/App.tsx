import { useState } from 'react';
import { CartProvider } from './context/CartContext';
import HomePage from './pages/HomePage';
import { CheckoutPage } from './components/checkout';

type Page = 'home' | 'checkout';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');

  const navigate = (page: Page) => setCurrentPage(page);

  return (
    <CartProvider>
      {currentPage === 'checkout' ? (
        <CheckoutPage onNavigateHome={() => navigate('home')} />
      ) : (
        <HomePage onNavigateToCart={() => navigate('checkout')} />
      )}
    </CartProvider>
  );
}

export default App;
