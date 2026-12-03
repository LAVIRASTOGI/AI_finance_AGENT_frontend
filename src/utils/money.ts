const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const money = (amount: number) => rupees.format(amount);
export const paise = (amount: number) => money(amount / 100);

export function parseMoney(value: string, allowZero = false) {
  const trimmed = value.trim();
  const [whole, fraction = ''] = trimmed.split('.');
  const amount = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed) || !Number.isSafeInteger(amount) || amount < (allowZero ? 0 : 1)) {
    throw new Error(`Enter a ${allowZero ? 'non-negative' : 'positive'} amount with up to two decimal places.`);
  }
  return amount / 100;
}
