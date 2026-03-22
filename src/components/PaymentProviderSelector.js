'use client';

import { CreditCard, DollarSign, Wallet, Building, Truck, Lock } from 'lucide-react';

export const PaymentProviderSelector = ({ selectedProvider, onSelect }) => {
  const providers = [
    {
      id: 'cod',
      name: 'Cash on Delivery',
      description: 'Pay when order arrives',
      icon: Truck,
      color: 'from-indigo-600 to-indigo-700',
      comingSoon: false,
    },
    {
      id: 'esewa',
      name: 'eSewa',
      description: 'Pay with eSewa Wallet',
      icon: Wallet,
      color: 'from-green-600 to-green-700',
      comingSoon: true,
    },
    {
      id: 'khalti',
      name: 'Khalti',
      description: 'Pay with Khalti Wallet',
      icon: Wallet,
      color: 'from-purple-600 to-purple-700',
      comingSoon: true,
    },
    {
      id: 'card',
      name: 'Debit/Credit Card',
      description: 'Visa, Mastercard, etc.',
      icon: CreditCard,
      color: 'from-blue-600 to-blue-700',
      comingSoon: true,
    },
    {
      id: 'bank_transfer',
      name: 'Bank Transfer',
      description: 'Direct bank transfer',
      icon: Building,
      color: 'from-orange-600 to-orange-700',
      comingSoon: true,
    },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-amber-300">Select Payment Method</h3>
      <div className="grid md:grid-cols-2 gap-3">
        {providers.map((provider) => {
          const Icon = provider.icon;
          const isSelected = selectedProvider === provider.id;
          const isComingSoon = provider.comingSoon;

          return (
            <button
              key={provider.id}
              onClick={() => !isComingSoon && onSelect(provider.id)}
              disabled={isComingSoon}
              className={`p-4 rounded-lg border-2 transition-all flex items-start gap-3 relative ${
                isComingSoon
                  ? 'border-gray-600/30 bg-gray-900/20 opacity-60 cursor-not-allowed'
                  : isSelected
                  ? `border-amber-600 bg-amber-600/10`
                  : `border-amber-700/30 bg-amber-900/5 hover:bg-amber-900/10`
              }`}
            >
              <div
                className={`p-2 rounded bg-gradient-to-br ${provider.color}`}
              >
                <Icon size={20} className="text-white" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-amber-100">{provider.name}</p>
                <p className="text-xs text-gray-400">{provider.description}</p>
              </div>
              {isComingSoon && (
                <div className="ml-auto flex flex-col items-center gap-1">
                  <div className="bg-gray-700 text-white text-xs font-semibold px-2 py-1 rounded-full whitespace-nowrap">
                    Coming Soon
                  </div>
                  <Lock size={14} className="text-gray-500" />
                </div>
              )}
              {!isComingSoon && isSelected && (
                <div className="ml-auto">
                  <div className="w-5 h-5 rounded-full bg-amber-600 flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default PaymentProviderSelector;
