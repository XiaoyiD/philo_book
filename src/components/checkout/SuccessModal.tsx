import type { OrderDetails } from '@/types';
import { checkoutConstants } from '@/data/mockData';

interface SuccessModalProps {
  isOpen: boolean;
  orderDetails: OrderDetails | null;
  onClose: () => void;
}

export default function SuccessModal({
  isOpen,
  orderDetails,
  onClose,
}: SuccessModalProps) {
  if (!isOpen || !orderDetails) return null;

  const { PAYID } = checkoutConstants;

  return (
    <div className="fixed inset-0 bg-black/50 z-[1000] flex items-center justify-center">
      <div className="bg-white p-16 max-w-[500px] text-center">
        <div className="text-6xl mb-8">✓</div>
        <h3 className="text-2xl tracking-[4px] mb-4">订单已确认</h3>
        <p className="text-sm text-secondary tracking-[1px] leading-relaxed mb-6">
          请在15分钟内完成PayID转账
          <br />
          转账完成后我们会立即处理您的订单
        </p>

        <div className="bg-background p-6 my-6 text-left border border-border">
          <div className="flex justify-between py-2 text-sm tracking-[1px]">
            <span>订单编号</span>
            <span>{orderDetails.orderNumber}</span>
          </div>
          <div className="flex justify-between py-2 text-sm tracking-[1px]">
            <span>支付金额</span>
            <span>{orderDetails.paymentAmount}</span>
          </div>
          <div className="flex justify-between py-2 text-sm tracking-[1px]">
            <span>PayID</span>
            <span>{PAYID}</span>
          </div>
          <div className="flex justify-between py-2 text-sm tracking-[1px]">
            <span>配送方式</span>
            <span
              dangerouslySetInnerHTML={{ __html: orderDetails.deliveryMethod }}
            />
          </div>
        </div>

        <p className="text-xs text-secondary tracking-[1px] mt-4">
          订单详情和支付说明已发送至您的邮箱
        </p>

        <button
          onClick={onClose}
          className="mt-6 px-12 py-4 bg-primary text-white border-none cursor-pointer text-sm tracking-[3px] font-inherit transition-all duration-300 hover:bg-[#1a1a1a]"
        >
          返回首页
        </button>
      </div>
    </div>
  );
}
