import { checkoutSteps } from '@/data/mockData';

interface CheckoutHeaderProps {
  onLogoClick: () => void;
}

export default function CheckoutHeader({ onLogoClick }: CheckoutHeaderProps) {
  return (
    <header className="bg-white border-b border-border py-8">
      <nav className="max-w-[1000px] mx-auto flex justify-between items-center px-12 md:px-8">
        <div
          className="text-2xl text-primary tracking-[8px] font-light cursor-pointer"
          onClick={onLogoClick}
        >
          哲思
        </div>

        <div className="hidden md:flex gap-8 items-center">
          {checkoutSteps.map((step, index) => (
            <span
              key={step.id}
              className={`text-sm tracking-[2px] relative ${
                step.active ? 'text-primary font-normal' : 'text-gray-300'
              }`}
            >
              {step.label}
              {index < checkoutSteps.length - 1 && (
                <span className="absolute -right-5 text-border">→</span>
              )}
            </span>
          ))}
        </div>
      </nav>
    </header>
  );
}
