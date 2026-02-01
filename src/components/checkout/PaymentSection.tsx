import { paymentInstructions, checkoutConstants } from '@/data/mockData';

export default function PaymentSection() {
  const { PAYID, PAYEE_NAME } = checkoutConstants;

  return (
    <div className="mt-12">
      <h3 className="text-lg font-light tracking-[6px] mb-8 text-primary">
        支付方式
      </h3>

      <div className="border border-border p-8 bg-background">
        <div className="flex items-center gap-4 mb-6">
          <div className="text-4xl">🏦</div>
          <div className="flex-1">
            <div className="text-base tracking-[2px] mb-1">PayID 银行转账</div>
            <div className="text-xs text-muted tracking-[1px]">
              即时到账 | 安全可靠
            </div>
          </div>
        </div>

        <div className="bg-white p-6 mt-4 border border-border">
          {paymentInstructions.map((instruction, index) => (
            <div key={index} className="mb-5 last:mb-0 flex gap-4">
              <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs flex-shrink-0">
                {index + 1}
              </div>
              <div className="text-sm tracking-[1px] leading-relaxed text-gray-600">
                {instruction}
              </div>
            </div>
          ))}
        </div>

        <div className="bg-gray-100 p-4 mt-4 text-sm tracking-[1px] text-center">
          <div>PayID (Email):</div>
          <div className="font-semibold text-primary text-base mt-2 tracking-[2px]">
            {PAYID}
          </div>
          <div className="mt-4 text-xs text-muted">收款人：{PAYEE_NAME}</div>
        </div>
      </div>
    </div>
  );
}
