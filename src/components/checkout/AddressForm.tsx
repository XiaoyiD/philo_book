import { useState } from 'react';
import type { Address } from '@/types';
import { australianStates } from '@/data/mockData';

interface AddressFormProps {
  postalAddress: Address;
  invoiceAddress: Address;
  email: string;
  onPostalAddressChange: (address: Address) => void;
  onInvoiceAddressChange: (address: Address) => void;
  onEmailChange: (email: string) => void;
  errors: Record<string, boolean>;
}

export default function AddressForm({
  postalAddress,
  invoiceAddress,
  email,
  onPostalAddressChange,
  onInvoiceAddressChange,
  onEmailChange,
  errors,
}: AddressFormProps) {
  const [sameAsPostal, setSameAsPostal] = useState(false);

  const handleSameAsPostalChange = (checked: boolean) => {
    setSameAsPostal(checked);
    if (checked) {
      onInvoiceAddressChange({ ...postalAddress });
    }
  };

  const handlePostalChange = (field: keyof Address, value: string) => {
    const newAddress = { ...postalAddress, [field]: value };
    onPostalAddressChange(newAddress);
    if (sameAsPostal) {
      onInvoiceAddressChange(newAddress);
    }
  };

  const inputClass = (fieldName: string, isInvoice = false) =>
    `w-full p-3 border text-sm font-inherit tracking-[1px] bg-background transition-colors duration-300 focus:outline-none focus:border-primary focus:bg-white ${
      errors[`${isInvoice ? 'invoice_' : 'postal_'}${fieldName}`]
        ? 'border-red-600'
        : 'border-border'
    }`;

  return (
    <div className="mt-8 animate-slideDown">
      <h3 className="text-lg font-light tracking-[6px] mb-8 text-primary">
        配送信息
      </h3>

      {/* Postal Address */}
      <div className="bg-white p-8 border border-border">
        <div className="text-base tracking-[2px] mb-6 font-normal text-primary">
          配送地址 (Postal Address)
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="mb-4">
            <label className="block text-sm tracking-[1px] mb-2 text-secondary">
              名 (First Name) *
            </label>
            <input
              type="text"
              value={postalAddress.firstName}
              onChange={(e) => handlePostalChange('firstName', e.target.value)}
              className={inputClass('firstName')}
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm tracking-[1px] mb-2 text-secondary">
              姓 (Last Name) *
            </label>
            <input
              type="text"
              value={postalAddress.lastName}
              onChange={(e) => handlePostalChange('lastName', e.target.value)}
              className={inputClass('lastName')}
            />
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm tracking-[1px] mb-2 text-secondary">
            联系电话 (Phone) *
          </label>
          <input
            type="tel"
            value={postalAddress.phone}
            onChange={(e) => handlePostalChange('phone', e.target.value)}
            placeholder="0412 345 678"
            className={inputClass('phone')}
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm tracking-[1px] mb-2 text-secondary">
            地址行1 (Address Line 1) *
          </label>
          <input
            type="text"
            value={postalAddress.address1}
            onChange={(e) => handlePostalChange('address1', e.target.value)}
            placeholder="Street address"
            className={inputClass('address1')}
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm tracking-[1px] mb-2 text-secondary">
            地址行2 (Address Line 2)
          </label>
          <input
            type="text"
            value={postalAddress.address2 || ''}
            onChange={(e) => handlePostalChange('address2', e.target.value)}
            placeholder="Apartment, suite, unit, etc. (optional)"
            className="w-full p-3 border border-border text-sm font-inherit tracking-[1px] bg-background transition-colors duration-300 focus:outline-none focus:border-primary focus:bg-white"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="mb-4">
            <label className="block text-sm tracking-[1px] mb-2 text-secondary">
              城市 (Suburb) *
            </label>
            <input
              type="text"
              value={postalAddress.suburb}
              onChange={(e) => handlePostalChange('suburb', e.target.value)}
              className={inputClass('suburb')}
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm tracking-[1px] mb-2 text-secondary">
              州 (State) *
            </label>
            <select
              value={postalAddress.state}
              onChange={(e) => handlePostalChange('state', e.target.value)}
              className={inputClass('state')}
            >
              {australianStates.map((state) => (
                <option key={state.value} value={state.value}>
                  {state.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="mb-4">
            <label className="block text-sm tracking-[1px] mb-2 text-secondary">
              邮编 (Postcode) *
            </label>
            <input
              type="text"
              value={postalAddress.postcode}
              onChange={(e) => handlePostalChange('postcode', e.target.value)}
              placeholder="2000"
              maxLength={4}
              className={inputClass('postcode')}
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm tracking-[1px] mb-2 text-secondary">
              国家 (Country) *
            </label>
            <input
              type="text"
              value={postalAddress.country}
              readOnly
              className="w-full p-3 border border-border text-sm font-inherit tracking-[1px] bg-gray-100 text-muted"
            />
          </div>
        </div>
      </div>

      {/* Invoice Address */}
      <div className="bg-white p-8 border border-border mt-8">
        <div className="flex justify-between items-center mb-6">
          <div className="text-base tracking-[2px] font-normal text-primary">
            账单地址 (Invoice Address)
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer text-secondary text-sm">
            <input
              type="checkbox"
              checked={sameAsPostal}
              onChange={(e) => handleSameAsPostalChange(e.target.checked)}
              className="w-4 h-4 cursor-pointer"
            />
            与配送地址相同
          </label>
        </div>

        {!sameAsPostal && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="mb-4">
                <label className="block text-sm tracking-[1px] mb-2 text-secondary">
                  名 (First Name) *
                </label>
                <input
                  type="text"
                  value={invoiceAddress.firstName}
                  onChange={(e) =>
                    onInvoiceAddressChange({
                      ...invoiceAddress,
                      firstName: e.target.value,
                    })
                  }
                  className={inputClass('firstName', true)}
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm tracking-[1px] mb-2 text-secondary">
                  姓 (Last Name) *
                </label>
                <input
                  type="text"
                  value={invoiceAddress.lastName}
                  onChange={(e) =>
                    onInvoiceAddressChange({
                      ...invoiceAddress,
                      lastName: e.target.value,
                    })
                  }
                  className={inputClass('lastName', true)}
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm tracking-[1px] mb-2 text-secondary">
                联系电话 (Phone) *
              </label>
              <input
                type="tel"
                value={invoiceAddress.phone}
                onChange={(e) =>
                  onInvoiceAddressChange({
                    ...invoiceAddress,
                    phone: e.target.value,
                  })
                }
                placeholder="0412 345 678"
                className={inputClass('phone', true)}
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm tracking-[1px] mb-2 text-secondary">
                地址行1 (Address Line 1) *
              </label>
              <input
                type="text"
                value={invoiceAddress.address1}
                onChange={(e) =>
                  onInvoiceAddressChange({
                    ...invoiceAddress,
                    address1: e.target.value,
                  })
                }
                placeholder="Street address"
                className={inputClass('address1', true)}
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm tracking-[1px] mb-2 text-secondary">
                地址行2 (Address Line 2)
              </label>
              <input
                type="text"
                value={invoiceAddress.address2 || ''}
                onChange={(e) =>
                  onInvoiceAddressChange({
                    ...invoiceAddress,
                    address2: e.target.value,
                  })
                }
                placeholder="Apartment, suite, unit, etc. (optional)"
                className="w-full p-3 border border-border text-sm font-inherit tracking-[1px] bg-background transition-colors duration-300 focus:outline-none focus:border-primary focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="mb-4">
                <label className="block text-sm tracking-[1px] mb-2 text-secondary">
                  城市 (Suburb) *
                </label>
                <input
                  type="text"
                  value={invoiceAddress.suburb}
                  onChange={(e) =>
                    onInvoiceAddressChange({
                      ...invoiceAddress,
                      suburb: e.target.value,
                    })
                  }
                  className={inputClass('suburb', true)}
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm tracking-[1px] mb-2 text-secondary">
                  州 (State) *
                </label>
                <select
                  value={invoiceAddress.state}
                  onChange={(e) =>
                    onInvoiceAddressChange({
                      ...invoiceAddress,
                      state: e.target.value,
                    })
                  }
                  className={inputClass('state', true)}
                >
                  {australianStates.map((state) => (
                    <option key={state.value} value={state.value}>
                      {state.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="mb-4">
                <label className="block text-sm tracking-[1px] mb-2 text-secondary">
                  邮编 (Postcode) *
                </label>
                <input
                  type="text"
                  value={invoiceAddress.postcode}
                  onChange={(e) =>
                    onInvoiceAddressChange({
                      ...invoiceAddress,
                      postcode: e.target.value,
                    })
                  }
                  placeholder="2000"
                  maxLength={4}
                  className={inputClass('postcode', true)}
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm tracking-[1px] mb-2 text-secondary">
                  国家 (Country) *
                </label>
                <input
                  type="text"
                  value={invoiceAddress.country}
                  readOnly
                  className="w-full p-3 border border-border text-sm font-inherit tracking-[1px] bg-gray-100 text-muted"
                />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Email */}
      <div className="bg-white p-8 border border-border mt-8">
        <div className="text-base tracking-[2px] mb-6 font-normal text-primary">
          联系方式
        </div>
        <div className="mb-4">
          <label className="block text-sm tracking-[1px] mb-2 text-secondary">
            电子邮箱 (Email) *
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="your@email.com"
            className={`w-full p-3 border text-sm font-inherit tracking-[1px] bg-background transition-colors duration-300 focus:outline-none focus:border-primary focus:bg-white ${
              errors['email'] ? 'border-red-600' : 'border-border'
            }`}
          />
          <div className="text-xs text-muted mt-2 tracking-[1px]">
            订单确认和发票将发送至此邮箱
          </div>
        </div>
      </div>
    </div>
  );
}
