import { useState } from 'react';
import type { DeliveryType, Address, OrderDetails } from '@/types';
import { useCart } from '@/context/CartContext';
import { api, ApiOrder, ApiRequestError } from '@/api/api';
import CheckoutHeader from './CheckoutHeader';
import CartItemCard from './CartItemCard';
import DeliveryOptions from './DeliveryOptions';
import AddressForm from './AddressForm';
import PaymentSection from './PaymentSection';
import OrderSummary from './OrderSummary';
import SuccessModal from './SuccessModal';

interface CheckoutPageProps {
  onNavigateHome: () => void;
}

const emptyAddress: Address = {
  firstName: '',
  lastName: '',
  phone: '',
  address1: '',
  address2: '',
  suburb: '',
  state: '',
  postcode: '',
  country: 'Australia',
};

export default function CheckoutPage({ onNavigateHome }: CheckoutPageProps) {
  const { cartItems, subtotal, updateQuantity, removeFromCart, refreshCart, isLoading: cartLoading } = useCart();
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('pickup');
  const [postalAddress, setPostalAddress] = useState<Address>(emptyAddress);
  const [invoiceAddress, setInvoiceAddress] = useState<Address>(emptyAddress);
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);

  const handleUpdateQuantity = async (id: string, newQuantity: number) => {
    await updateQuantity(id, newQuantity);
  };

  const handleRemoveItem = async (id: string) => {
    await removeFromCart(id);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, boolean> = {};

    // Validate email for all orders
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      newErrors['email'] = true;
    }

    if (deliveryType === 'delivery') {
      const requiredPostalFields: (keyof Address)[] = [
        'firstName',
        'lastName',
        'phone',
        'address1',
        'suburb',
        'state',
        'postcode',
      ];

      requiredPostalFields.forEach((field) => {
        if (!postalAddress[field]?.trim()) {
          newErrors[`postal_${field}`] = true;
        }
      });

      // Validate postcode
      if (!/^\d{4}$/.test(postalAddress.postcode)) {
        newErrors['postal_postcode'] = true;
      }
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      alert('请填写所有必填项并确保格式正确');
      return false;
    }

    return true;
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      alert('购物车为空');
      return;
    }

    if (!validateForm()) return;

    setIsProcessing(true);

    try {
      const orderInput = {
        deliveryType,
        email,
        ...(deliveryType === 'delivery' && {
          shippingAddress: postalAddress,
        }),
        sameAsShipping: true,
      };

      const order: ApiOrder = await api.orders.create(orderInput);

      // Format delivery method for display
      let deliveryMethod = '';
      if (order.deliveryType === 'pickup') {
        deliveryMethod = '门店自取';
      } else if (order.shippingAddress) {
        const addr = order.shippingAddress;
        const address = `${addr.address1}, ${addr.suburb} ${addr.state} ${addr.postcode}`;
        deliveryMethod = `配送到家<br><span style="font-size: 0.8rem; color: #888;">${address}</span>`;
      }

      setOrderDetails({
        orderNumber: order.orderNumber,
        paymentAmount: `$${order.total.toFixed(2)}`,
        deliveryMethod,
      });
      setShowModal(true);

      // Refresh cart to clear it (the backend clears cart after order)
      await refreshCart();
    } catch (err) {
      console.error('Failed to create order:', err);
      if (err instanceof ApiRequestError) {
        alert(`创建订单失败: ${err.message}`);
      } else {
        alert('创建订单失败，请重试');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    onNavigateHome();
  };

  if (cartLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted tracking-[2px]">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <CheckoutHeader onLogoClick={onNavigateHome} />

      <div className="max-w-[1000px] mx-auto my-16 px-12 md:px-8 grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-16">
        {/* Cart Section */}
        <div className="bg-white p-12 border border-border">
          <h2 className="text-xl font-light tracking-[6px] mb-8 text-primary">
            购物车
          </h2>

          {cartItems.length === 0 ? (
            <div className="text-center py-16 text-muted">
              <p className="text-lg tracking-[2px] mb-4">购物车为空</p>
              <button
                onClick={onNavigateHome}
                className="text-sm tracking-[2px] border-b border-secondary pb-1 hover:text-primary hover:border-primary transition-colors"
              >
                继续购物
              </button>
            </div>
          ) : (
            <div>
              {cartItems.map((item) => (
                <CartItemCard
                  key={item.id}
                  item={item}
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemove={handleRemoveItem}
                />
              ))}
            </div>
          )}

          <DeliveryOptions
            deliveryType={deliveryType}
            onDeliveryTypeChange={setDeliveryType}
            subtotal={subtotal}
          />

          {deliveryType === 'delivery' && (
            <AddressForm
              postalAddress={postalAddress}
              invoiceAddress={invoiceAddress}
              email={email}
              onPostalAddressChange={setPostalAddress}
              onInvoiceAddressChange={setInvoiceAddress}
              onEmailChange={setEmail}
              errors={errors}
            />
          )}

          {/* Email for pickup orders */}
          {deliveryType === 'pickup' && (
            <div className="border-t border-border pt-8 mt-8">
              <h3 className="text-base font-light tracking-[4px] mb-6 text-primary">
                联系信息
              </h3>
              <div>
                <label className="block text-sm text-muted mb-2 tracking-[1px]">
                  电子邮箱 *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className={`w-full px-4 py-3 border text-sm tracking-[1px] transition-colors focus:outline-none focus:border-primary ${
                    errors['email'] ? 'border-red-400' : 'border-border'
                  }`}
                />
                <p className="text-xs text-muted mt-2">订单确认将发送至此邮箱</p>
              </div>
            </div>
          )}

          <PaymentSection />
        </div>

        {/* Order Summary */}
        <OrderSummary
          subtotal={subtotal}
          deliveryType={deliveryType}
          onCheckout={handleCheckout}
          isProcessing={isProcessing}
        />
      </div>

      <SuccessModal
        isOpen={showModal}
        orderDetails={orderDetails}
        onClose={handleCloseModal}
      />
    </div>
  );
}
