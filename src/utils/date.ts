import type { Period } from '../types/finance';

const monthName = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayName = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
const dateParts = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Kolkata' });

export const formatMonth = ({ year, month }: Period) => monthName.format(new Date(Date.UTC(year, month - 1, 1)));
export const formatDay = (date: string) => dayName.format(new Date(date));
export const dateInput = (value: Date | string = new Date()) => {
  const parts = dateParts.formatToParts(new Date(value));
  return ['year', 'month', 'day'].map(part => parts.find(item => item.type === part)?.value.padStart(part === 'year' ? 4 : 2, '0')).join('-');
};
export function currentPeriod(): Period {
  const [year, month] = dateInput().split('-').map(Number);
  return { year, month };
}
export function defaultDateForPeriod({ year, month }: Period) {
  const today = currentPeriod();
  return today.year === year && today.month === month ? dateInput() : `${year}-${String(month).padStart(2, '0')}-01`;
}
export function parseDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Use a date in YYYY-MM-DD format.');
  const date = new Date(`${value}T12:00:00+05:30`);
  if (!Number.isFinite(date.getTime()) || dateInput(date) !== value) throw new Error('Enter a valid calendar date.');
  return date.toISOString();
}
