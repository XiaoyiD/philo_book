import type { DeliveryType } from '@/types';
import { checkoutConstants } from '@/data/mockData';

interface DeliveryOptionsProps {
  deliveryType: DeliveryType;
  onDeliveryTypeChange: (type: DeliveryType) => void;
  subtotal: number;
}

export default function DeliveryOptions({
  deliveryType,
  onDeliveryTypeChange,
  subtotal,
}: DeliveryOptionsProps) {
  const { FREE_SHIPPING_THRESHOLD, DELIVERY_FEE, STORE_ADDRESS } = checkoutConstants;
  const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;

  return (
    <div className="mt-12">
      <h3 className="text-lg font-light tracking-[6px] mb-8 text-primary">
        配送方式
      </h3>

      <div
        className={`border p-6 mb-4 cursor-pointer transition-all duration-300 flex items-start gap-4 ${
          deliveryType === 'pickup'
            ? 'border-primary bg-background'
            : 'border-border hover:border-primary'
        }`}
        onClick={() => onDeliveryTypeChange('pickup')}
      >
        <input
          type="radio"
          name="delivery"
          checked={deliveryType === 'pickup'}
          onChange={() => onDeliveryTypeChange('pickup')}
          className="w-[18px] h-[18px] cursor-pointer mt-1"
        />
        <div className="flex-1">
          <div className="text-base tracking-[2px] mb-2 font-normal">
            门店自取
          </div>
          <div className="text-xs text-muted tracking-[1px] leading-relaxed">
            可在订单确认后2小时内到店取书
            <br />
            地址：{STORE_ADDRESS}
          </div>
        </div>
        <div className="text-base tracking-[2px] font-normal text-[#4a7c59]">
          免费
        </div>
      </div>

      <div
        className={`border p-6 cursor-pointer transition-all duration-300 flex items-start gap-4 ${
          deliveryType === 'delivery'
            ? 'border-primary bg-background'
            : 'border-border hover:border-primary'
        }`}
        onClick={() => onDeliveryTypeChange('delivery')}
      >
        <input
          type="radio"
          name="delivery"
          checked={deliveryType === 'delivery'}
          onChange={() => onDeliveryTypeChange('delivery')}
          className="w-[18px] h-[18px] cursor-pointer mt-1"
        />
        <div className="flex-1">
          <div className="text-base tracking-[2px] mb-2 font-normal">
            配送到家
          </div>
          <div className="text-xs text-muted tracking-[1px] leading-relaxed">
            标准配送 5-7个工作日
            <br />
            <span>满${FREE_SHIPPING_THRESHOLD}免运费</span>
          </div>
        </div>
        <div
          className={`text-base tracking-[2px] font-normal ${
            isFreeShipping ? 'text-[#4a7c59]' : ''
          }`}
        >
          {isFreeShipping ? '免费' : `$${DELIVERY_FEE.toFixed(2)}`}
        </div>
      </div>
    </div>
  );
}
