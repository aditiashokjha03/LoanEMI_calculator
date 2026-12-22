export const LIMITS = {
  maxAmount: 1_000_000_000,
  maxRate: 100,
  maxTenureYears: 50,
  maxTenureMonths: 600,
};

function parseFiniteNumber(raw) {
  if (raw === '' || raw === null || raw === undefined) {
    return NaN;
  }
  const normalized = typeof raw === 'string' ? raw.trim().replaceAll(',', '') : raw;
  if (normalized === '') {
    return NaN;
  }
  const num = Number(normalized);
  return Number.isFinite(num) ? num : NaN;
}

/**
 * Validates raw loan inputs and returns normalized numeric values plus field errors.
 *
 * @param {{ amount: string|number, rate: string|number, tenure: string|number, tenureUnit?: 'years'|'months' }} input
 */
export function validateLoanInputs({ amount, rate, tenure, tenureUnit = 'years' }) {
  const errors = {};
  const unit = tenureUnit === 'months' ? 'months' : 'years';

  const parsedAmount = parseFiniteNumber(amount);
  if (Number.isNaN(parsedAmount)) {
    errors.amount = 'Enter a valid loan amount.';
  } else if (parsedAmount <= 0) {
    errors.amount = 'Loan amount must be greater than 0.';
  } else if (parsedAmount > LIMITS.maxAmount) {
    errors.amount = `Loan amount cannot exceed ${LIMITS.maxAmount.toLocaleString('en-US')}.`;
  }

  const parsedRate = parseFiniteNumber(rate);
  if (Number.isNaN(parsedRate)) {
    errors.rate = 'Enter a valid annual interest rate.';
  } else if (parsedRate < 0) {
    errors.rate = 'Interest rate cannot be negative.';
  } else if (parsedRate > LIMITS.maxRate) {
    errors.rate = `Interest rate cannot exceed ${LIMITS.maxRate}%.`;
  }

  const parsedTenure = parseFiniteNumber(tenure);
  let tenureMonths = NaN;

  if (Number.isNaN(parsedTenure)) {
    errors.tenure = 'Enter a valid loan tenure.';
  } else if (parsedTenure <= 0) {
    errors.tenure = 'Tenure must be greater than 0.';
  } else if (unit === 'years') {
    if (parsedTenure > LIMITS.maxTenureYears) {
      errors.tenure = `Tenure cannot exceed ${LIMITS.maxTenureYears} years.`;
    } else {
      const rawMonths = parsedTenure * 12;
      if (Math.abs(rawMonths - Math.round(rawMonths)) > 1e-6) {
        errors.tenure = 'Years must equal a whole number of months (e.g., 1, 1.5, 2).';
      } else {
        tenureMonths = Math.round(rawMonths);
      }
    }
  } else {
    if (parsedTenure > LIMITS.maxTenureMonths) {
      errors.tenure = `Tenure cannot exceed ${LIMITS.maxTenureMonths} months.`;
    } else if (!Number.isInteger(parsedTenure)) {
      errors.tenure = 'Tenure in months must be a whole number.';
    } else {
      tenureMonths = parsedTenure;
    }
  }

  const valid = Object.keys(errors).length === 0;

  return {
    valid,
    errors,
    values: valid
      ? {
          amount: parsedAmount,
          annualRate: parsedRate,
          tenure: parsedTenure,
          tenureUnit: unit,
          tenureMonths,
        }
      : null,
  };
}

/**
 * Calculates monthly EMI, total interest, total payment, and principal/interest shares.
 *
 * @param {{ amount: number, annualRate: number, tenureMonths: number }} params
 */
export function calculateEmi({ amount, annualRate, tenureMonths }) {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new RangeError('Loan amount must be a positive number.');
  }
  if (!Number.isFinite(annualRate) || annualRate < 0) {
    throw new RangeError('Annual interest rate must be non-negative.');
  }
  if (!Number.isInteger(tenureMonths) || tenureMonths < 1) {
    throw new RangeError('Tenure in months must be a positive integer.');
  }

  let emi;
  if (annualRate === 0) {
    emi = amount / tenureMonths;
  } else {
    const monthlyRate = annualRate / (12 * 100);
    const factor = Math.pow(1 + monthlyRate, tenureMonths);
    emi = (amount * monthlyRate * factor) / (factor - 1);
  }

  const totalPayment = emi * tenureMonths;
  const totalInterest = Math.max(0, totalPayment - amount);
  const principalShare = totalPayment > 0 ? (amount / totalPayment) * 100 : 100;
  const interestShare = Math.max(0, 100 - principalShare);

  return {
    emi,
    principal: amount,
    totalInterest,
    totalPayment,
    tenureMonths,
    principalShare,
    interestShare,
  };
}

export function formatCurrency(value, { currency = 'USD', locale = 'en-US', maximumFractionDigits = 2 } = {}) {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: maximumFractionDigits,
      maximumFractionDigits: maximumFractionDigits,
    }).format(value);
  } catch {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: maximumFractionDigits,
      maximumFractionDigits: maximumFractionDigits,
    }).format(value);
  }
}

export function getCurrencySymbol({ currency = 'USD', locale = 'en-US' } = {}) {
  try {
    const part = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
    })
      .formatToParts(0)
      .find((p) => p.type === 'currency');
    return part ? part.value : currency;
  } catch {
    return '$';
  }
}
