# Loan EMI Calculator Web Component

A lightweight, accessible Loan EMI calculator built with **React** and packaged as a standards-based **`<loan-emi-calculator>`** Custom Element with Shadow DOM style encapsulation.

## Features

- Inputs for **loan amount**, **annual interest rate**, and **tenure** (toggle between years and months)
- Synchronized range sliders alongside numeric inputs
- Inline **input validation** with accessible error messaging (handles empty values, negatives, upper bounds, 0% interest, and fractional months)
- Live **Monthly EMI**, **Total Interest**, and **Total Payment** outputs plus a principal vs. interest breakdown bar
- Emits an `emi-change` CustomEvent whenever inputs or calculated values update
- Configurable currency, locale, heading, and default values via HTML attributes or React props

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite to view the interactive demo (`index.html`).

## Usage

### As a Web Component

Build the standalone ES module:

```bash
npm run build:wc
```

Import `dist/loan-emi-calculator.js` and drop the tag into any HTML page:

```html
<loan-emi-calculator
  amount="250000"
  rate="7.5"
  tenure="20"
  tenure-unit="years"
  currency="USD"
  locale="en-US"
></loan-emi-calculator>

<script type="module">
  import './dist/loan-emi-calculator.js';

  document
    .querySelector('loan-emi-calculator')
    .addEventListener('emi-change', (e) => console.log(e.detail));
</script>
```

| Attribute | Default | Description |
| --- | --- | --- |
| `amount` | `"250000"` | Initial principal amount |
| `rate` | `"7.5"` | Annual interest rate (%) |
| `tenure` | `"20"` | Loan duration |
| `tenure-unit` | `"years"` | `"years"` or `"months"` |
| `currency` | `"USD"` | ISO 4217 currency code (e.g. `INR`, `EUR`, `GBP`) |
| `locale` | `"en-US"` | BCP 47 locale for number formatting |
| `heading` | `"Loan EMI Calculator"` | Card title |

### As a React Component

```jsx
import { EmiCalculator } from './src/EmiCalculator.jsx';
import './src/styles.css';

<EmiCalculator amount={500000} rate={8.5} tenure={15} currency="INR" locale="en-IN" />;
```

## Formula

For principal $P$, monthly interest rate $r = \frac{\text{annualRate}}{12 \times 100}$, and tenure $N$ months:

$$\text{EMI} = P \cdot \frac{r(1 + r)^N}{(1 + r)^N - 1}$$

When the annual interest rate is `0%`, `EMI = P / N` and total interest is `0`.

## Scripts

- `npm run dev` — Start the Vite dev server
- `npm run build` — Build the demo page (`dist-demo/`)
- `npm run build:wc` — Build the standalone Web Component bundle (`dist/loan-emi-calculator.js`)
- `npm test` — Run unit tests with Node's built-in test runner
