import { useEffect, useId, useMemo, useState } from 'react';
import {
  calculateEmi,
  formatCurrency,
  getCurrencySymbol,
  validateLoanInputs,
} from './emi.js';

function getSliderFill(value, min, max) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0%';
  const clamped = Math.min(max, Math.max(min, num));
  return `${((clamped - min) / (max - min)) * 100}%`;
}

export function EmiCalculator({
  amount: initialAmount = '250000',
  rate: initialRate = '7.5',
  tenure: initialTenure = '20',
  tenureUnit: initialTenureUnit = 'years',
  currency = 'USD',
  locale = 'en-US',
  heading = 'Loan EMI Calculator',
  onChange,
}) {
  const normalizedInitialUnit = initialTenureUnit === 'months' ? 'months' : 'years';

  const [amount, setAmount] = useState(String(initialAmount));
  const [rate, setRate] = useState(String(initialRate));
  const [tenure, setTenure] = useState(String(initialTenure));
  const [tenureUnit, setTenureUnit] = useState(normalizedInitialUnit);

  useEffect(() => {
    setAmount(String(initialAmount));
  }, [initialAmount]);

  useEffect(() => {
    setRate(String(initialRate));
  }, [initialRate]);

  useEffect(() => {
    setTenure(String(initialTenure));
  }, [initialTenure]);

  useEffect(() => {
    setTenureUnit(normalizedInitialUnit);
  }, [normalizedInitialUnit]);

  const idPrefix = useId();
  const amountId = `${idPrefix}-amount`;
  const amountErrId = `${idPrefix}-amount-error`;
  const rateId = `${idPrefix}-rate`;
  const rateErrId = `${idPrefix}-rate-error`;
  const tenureId = `${idPrefix}-tenure`;
  const tenureErrId = `${idPrefix}-tenure-error`;

  const currencySymbol = useMemo(
    () => getCurrencySymbol({ currency, locale }),
    [currency, locale]
  );

  const validation = useMemo(
    () => validateLoanInputs({ amount, rate, tenure, tenureUnit }),
    [amount, rate, tenure, tenureUnit]
  );

  const result = useMemo(() => {
    if (!validation.valid || !validation.values) return null;
    return calculateEmi(validation.values);
  }, [validation]);

  useEffect(() => {
    if (typeof onChange === 'function') {
      onChange({
        valid: validation.valid,
        errors: validation.errors,
        inputs: { amount, rate, tenure, tenureUnit },
        result,
      });
    }
  }, [amount, rate, tenure, tenureUnit, validation, result, onChange]);

  const handleUnitChange = (nextUnit) => {
    if (nextUnit === tenureUnit) return;
    const numeric = Number(String(tenure).trim().replaceAll(',', ''));
    if (Number.isFinite(numeric) && numeric > 0) {
      if (nextUnit === 'months') {
        setTenure(String(Math.round(numeric * 12)));
      } else {
        setTenure(String(Number((numeric / 12).toFixed(2))));
      }
    }
    setTenureUnit(nextUnit);
  };

  const handleReset = () => {
    setAmount(String(initialAmount));
    setRate(String(initialRate));
    setTenure(String(initialTenure));
    setTenureUnit(normalizedInitialUnit);
  };

  const fmt = (val) => formatCurrency(val, { currency, locale, maximumFractionDigits: 2 });

  const tenureSliderMin = 1;
  const tenureSliderMax = tenureUnit === 'years' ? 40 : 480;
  const amountSliderMin = 1000;
  const amountSliderMax = 2000000;
  const rateSliderMin = 0;
  const rateSliderMax = 30;

  return (
    <section className="emi-card" aria-label={heading}>
      <header className="emi-header">
        <div>
          <h2 className="emi-title">{heading}</h2>
          <p className="emi-subtitle">Estimate your monthly installment and total interest.</p>
        </div>
        <button type="button" className="emi-reset-btn" onClick={handleReset}>
          Reset
        </button>
      </header>

      <div className="emi-body">
        <div className="emi-inputs">
          <div className="emi-field">
            <div className="emi-label-row">
              <label className="emi-label" htmlFor={amountId}>
                Loan Amount
              </label>
            </div>
            <div className={`emi-input-wrap ${validation.errors.amount ? 'has-error' : ''}`}>
              <span className="emi-affix" aria-hidden="true">
                {currencySymbol}
              </span>
              <input
                id={amountId}
                className="emi-input has-prefix"
                type="number"
                inputMode="decimal"
                min="1"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                aria-invalid={Boolean(validation.errors.amount)}
                aria-describedby={validation.errors.amount ? amountErrId : undefined}
                placeholder="e.g. 250000"
              />
            </div>
            <input
              className="emi-slider"
              type="range"
              aria-label="Loan Amount slider"
              min={amountSliderMin}
              max={amountSliderMax}
              step="1000"
              value={
                Number.isFinite(Number(amount))
                  ? Math.min(amountSliderMax, Math.max(amountSliderMin, Number(amount)))
                  : amountSliderMin
              }
              style={{ '--fill': getSliderFill(amount, amountSliderMin, amountSliderMax) }}
              onChange={(e) => setAmount(e.target.value)}
            />
            <div className="emi-hint-row" aria-hidden="true">
              <span>{currencySymbol}1K</span>
              <span>{currencySymbol}2M+</span>
            </div>
            {validation.errors.amount && (
              <p id={amountErrId} className="emi-error" role="alert">
                {validation.errors.amount}
              </p>
            )}
          </div>

          <div className="emi-field">
            <div className="emi-label-row">
              <label className="emi-label" htmlFor={rateId}>
                Annual Interest Rate
              </label>
            </div>
            <div className={`emi-input-wrap ${validation.errors.rate ? 'has-error' : ''}`}>
              <input
                id={rateId}
                className="emi-input has-suffix"
                type="number"
                inputMode="decimal"
                min="0"
                max="100"
                step="0.05"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                aria-invalid={Boolean(validation.errors.rate)}
                aria-describedby={validation.errors.rate ? rateErrId : undefined}
                placeholder="e.g. 7.5"
              />
              <span className="emi-affix" aria-hidden="true">
                % / yr
              </span>
            </div>
            <input
              className="emi-slider"
              type="range"
              aria-label="Annual Interest Rate slider"
              min={rateSliderMin}
              max={rateSliderMax}
              step="0.1"
              value={
                Number.isFinite(Number(rate))
                  ? Math.min(rateSliderMax, Math.max(rateSliderMin, Number(rate)))
                  : rateSliderMin
              }
              style={{ '--fill': getSliderFill(rate, rateSliderMin, rateSliderMax) }}
              onChange={(e) => setRate(e.target.value)}
            />
            <div className="emi-hint-row" aria-hidden="true">
              <span>0%</span>
              <span>30%+</span>
            </div>
            {validation.errors.rate && (
              <p id={rateErrId} className="emi-error" role="alert">
                {validation.errors.rate}
              </p>
            )}
          </div>

          <div className="emi-field">
            <div className="emi-label-row">
              <label className="emi-label" htmlFor={tenureId}>
                Loan Tenure
              </label>
              <div className="emi-unit-toggle" role="group" aria-label="Tenure unit">
                <button
                  type="button"
                  className={`emi-unit-btn ${tenureUnit === 'years' ? 'is-active' : ''}`}
                  aria-pressed={tenureUnit === 'years'}
                  onClick={() => handleUnitChange('years')}
                >
                  Years
                </button>
                <button
                  type="button"
                  className={`emi-unit-btn ${tenureUnit === 'months' ? 'is-active' : ''}`}
                  aria-pressed={tenureUnit === 'months'}
                  onClick={() => handleUnitChange('months')}
                >
                  Months
                </button>
              </div>
            </div>
            <div className={`emi-input-wrap ${validation.errors.tenure ? 'has-error' : ''}`}>
              <input
                id={tenureId}
                className="emi-input has-suffix"
                type="number"
                inputMode="decimal"
                min="1"
                step={tenureUnit === 'years' ? '0.5' : '1'}
                value={tenure}
                onChange={(e) => setTenure(e.target.value)}
                aria-invalid={Boolean(validation.errors.tenure)}
                aria-describedby={validation.errors.tenure ? tenureErrId : undefined}
                placeholder={tenureUnit === 'years' ? 'e.g. 20' : 'e.g. 240'}
              />
              <span className="emi-affix" aria-hidden="true">
                {tenureUnit}
              </span>
            </div>
            <input
              className="emi-slider"
              type="range"
              aria-label="Loan Tenure slider"
              min={tenureSliderMin}
              max={tenureSliderMax}
              step="1"
              value={
                Number.isFinite(Number(tenure))
                  ? Math.min(tenureSliderMax, Math.max(tenureSliderMin, Number(tenure)))
                  : tenureSliderMin
              }
              style={{ '--fill': getSliderFill(tenure, tenureSliderMin, tenureSliderMax) }}
              onChange={(e) => setTenure(e.target.value)}
            />
            <div className="emi-hint-row" aria-hidden="true">
              <span>{tenureUnit === 'years' ? '1 yr' : '1 mo'}</span>
              <span>{tenureUnit === 'years' ? '40+ yrs' : '480+ mos'}</span>
            </div>
            {validation.errors.tenure && (
              <p id={tenureErrId} className="emi-error" role="alert">
                {validation.errors.tenure}
              </p>
            )}
          </div>
        </div>

        <aside className="emi-summary" aria-live="polite">
          <div className={`emi-hero ${result ? '' : 'is-invalid'}`}>
            <p className="emi-hero-label">Monthly EMI</p>
            <p className="emi-hero-value">{result ? fmt(result.emi) : '—'}</p>
            <p className="emi-hero-sub">
              {result
                ? `Over ${result.tenureMonths} monthly payments`
                : 'Fix the highlighted input values to calculate.'}
            </p>
          </div>

          <dl className="emi-stats">
            <div className="emi-stat-row">
              <dt>
                <span className="emi-dot is-principal" aria-hidden="true" />
                Principal
              </dt>
              <dd>{result ? fmt(result.principal) : '—'}</dd>
            </div>
            <div className="emi-stat-row">
              <dt>
                <span className="emi-dot is-interest" aria-hidden="true" />
                Total Interest
              </dt>
              <dd>{result ? fmt(result.totalInterest) : '—'}</dd>
            </div>
            <div className="emi-stat-row is-total">
              <dt>Total Payment</dt>
              <dd>{result ? fmt(result.totalPayment) : '—'}</dd>
            </div>
          </dl>

          <div className="emi-breakdown" aria-label="Principal vs interest breakdown">
            <div className="emi-bar" aria-hidden="true">
              <div
                className="emi-bar-principal"
                style={{ width: `${result ? result.principalShare : 0}%` }}
              />
              <div
                className="emi-bar-interest"
                style={{ width: `${result ? result.interestShare : 0}%` }}
              />
            </div>
            <div className="emi-bar-legend">
              <span>Principal {result ? `${result.principalShare.toFixed(1)}%` : '—'}</span>
              <span>Interest {result ? `${result.interestShare.toFixed(1)}%` : '—'}</span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default EmiCalculator;
