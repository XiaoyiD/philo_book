import { navLinks } from '@/data/mockData';
import { useCart } from '@/context/CartContext';
import SearchIcon from './icons/SearchIcon';
import CartIcon from './icons/CartIcon';

interface HeaderProps {
  onCartClick?: () => void;
}

export default function Header({ onCartClick }: HeaderProps) {
  const { cartCount } = useCart();

  return (
    <header className="bg-white border-b border-border py-8">
      <nav className="max-w-[1000px] mx-auto flex justify-between items-center px-12">
        <div className="text-2xl text-primary tracking-[8px] font-light cursor-pointer">
          哲思
        </div>

        <ul className="hidden md:flex gap-12 list-none">
          {navLinks.map((link) => (
            <li key={link.id}>
              <a
                href={link.href}
                className="text-secondary text-sm tracking-[2px] font-light no-underline transition-colors duration-300 hover:text-primary"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex gap-8 items-center">
          <div className="group">
            <SearchIcon />
          </div>
          <div className="group" onClick={onCartClick}>
            <CartIcon count={cartCount} />
          </div>
        </div>
      </nav>
    </header>
  );
}
