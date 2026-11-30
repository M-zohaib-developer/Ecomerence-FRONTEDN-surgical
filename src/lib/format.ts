let _currency = 'USD';
let _symbol = '$';

export function setCurrencyConfig(code: string, symbol: string) {
  _currency = code || 'USD';
  _symbol = symbol || '$';
}

export function formatPrice(value: number): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: _currency,
      minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    }).format(value);
  } catch {
    const dec = value % 1 === 0 ? value.toString() : value.toFixed(2);
    return `${_symbol}${dec}`;
  }
}

export function getCurrencySymbol(): string {
  return _symbol;
}
