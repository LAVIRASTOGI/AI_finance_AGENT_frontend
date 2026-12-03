/**
 * Convert API enum values into readable UI text.
 * Examples: personal_care → "Personal care", emi → "EMI", all → "All expenses"
 */
const acronyms = ['upi', 'emi', 'ppf', 'epf', 'fd', 'rd', 'nps', 'sip', 'ai', 'etf', 'scss', 'ulip', 'reits'];
const special: Record<string, string> = {
  sukanya_samriddhi: 'Sukanya Samriddhi',
  dining_out: 'Dining out',
  self_care: 'Self care',
  personal_care: 'Personal care',
  pet_care: 'Pet care',
  loan_payment: 'Loan payment',
  electricity_bill: 'Electricity bill',
  water_bill: 'Water bill',
  rental_income: 'Rental income',
  insurance_savings: 'Insurance savings',
  corporate_bonds: 'Corporate bonds',
  government_securities: 'Government securities',
  index_fund: 'Index fund',
  mutual_fund: 'Mutual fund',
  post_office: 'Post office',
  real_estate: 'Real estate',
  emergency_fund: 'Emergency fund',
  savings_account: 'Savings account',
};
export function label(value: string) {
  if (value === 'all') return 'All expenses';
  if (special[value]) return special[value];
  if (acronyms.includes(value)) return value.toUpperCase();
  return value.replace(/_/g, ' ').replace(/^./, character => character.toUpperCase());
}
