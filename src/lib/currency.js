// Centralized currency formatting utility
export const formatCurrency = (amount, currency = 'NPR') => {
  if (amount === null || amount === undefined) return 'Rs. 0';
  
  const num = parseFloat(amount);
  if (isNaN(num)) return 'Rs. 0';

  switch (currency) {
    case 'NPR':
      return `Rs. ${num.toFixed(2)}`;
    case 'USD':
      return `$${num.toFixed(2)}`;
    case 'INR':
      return `₹${num.toFixed(2)}`;
    default:
      return `${currency} ${num.toFixed(2)}`;
  }
};

export const getCurrencySymbol = (currency = 'NPR') => {
  const symbols = {
    NPR: 'Rs.',
    USD: '$',
    INR: '₹',
  };
  return symbols[currency] || currency;
};

export const parseCurrency = (amount) => {
  const num = parseFloat(amount);
  return isNaN(num) ? 0 : Math.round(num * 100) / 100;
};
