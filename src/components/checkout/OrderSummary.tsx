import type { DeliveryType } from '@/types';
import { checkoutConstants } from '@/data/mockData';

interface OrderSummaryProps {
  subtotal: number;
  deliveryType: DeliveryType;
  onCheckout: () => void;
  isProcessing: boolean;
}

export default function OrderSummary({
  subtotal,
  deliveryType,
  onCheckout,
  isProcessing,
}: OrderSummaryProps) {
  const { FREE_SHIPPING_THRESHOLD, DELIVERY_FEE } = checkoutConstants;

  const calculateShipping = () => {
    if (deliveryType === 'pickup') return 0;
    if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
    return DELIVERY_FEE;
  };

  const shipping = calculateShipping();
  // 价格已含GST，无需另算
  const total = subtotal + shipping;

  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
  const progress = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);
  const showFreeShippingNotice = deliveryType === 'delivery';

  return (
    <div className="bg-white p-12 border border-border h-fit sticky top-8">
      <h3 className="text-xl font-light tracking-[6px] mb-8 text-primary">
        订单摘要
      </h3>

      <div className="flex justify-between py-4 text-sm tracking-[1px]">
        <span>商品总计</span>
        <span>${subtotal.toFixed(2)}</span>
      </div>

      <div className="flex justify-between py-4 text-sm tracking-[1px]">
        <span>配送费用</span>
        <span>{shipping === 0 ? '免费' : `$${shipping.toFixed(2)}`}</span>
      </div>

      <div className="flex justify-between py-4 text-xs text-muted tracking-[1px]">
        <span>（价格已含GST）</span>
        <span></span>
      </div>

      {showFreeShippingNotice && (
        <div className="bg-[#f0f7f0] p-4 my-4 text-xs text-[#4a7c59] tracking-[1px] text-center border border-[#d4e5d4]">
          <div>
            {subtotal >= FREE_SHIPPING_THRESHOLD
              ? '已享受免运费'
              : `再购买 $${remaining.toFixed(2)} 即可享受免运费`}
          </div>
          <div className="mt-2">
            <div className="w-full h-1 bg-border mt-2 relative">
              <div
                className="h-full bg-[#4a7c59] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between pt-6 mt-4 border-t border-border text-xl font-normal">
        <span>总计</span>
        <span>${total.toFixed(2)}</span>
      </div>

      <button
        onClick={onCheckout}
        disabled={isProcessing}
        className="w-full py-5 bg-primary text-white border-none text-sm tracking-[3px] cursor-pointer mt-8 transition-all duration-300 font-inherit hover:bg-[#1a1a1a] disabled:bg-gray-300 disabled:cursor-not-allowed"
      >
        {isProcessing ? '处理中...' : '确认订单'}
      </button>

      <div className="text-center text-xs text-muted mt-4 tracking-[1px]">
        PayID支付由澳洲银行系统保障
      </div>
    </div>
  );
}
