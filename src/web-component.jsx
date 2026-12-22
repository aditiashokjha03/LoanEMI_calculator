import { createRoot } from 'react-dom/client';
import { EmiCalculator } from './EmiCalculator.jsx';
import styles from './styles.css?inline';

const OBSERVED_ATTRIBUTES = [
  'amount',
  'rate',
  'tenure',
  'tenure-unit',
  'currency',
  'locale',
  'heading',
];

export class LoanEmiCalculatorElement extends HTMLElement {
  static get observedAttributes() {
    return OBSERVED_ATTRIBUTES;
  }

  constructor() {
    super();
    this._shadowRoot = this.attachShadow({ mode: 'open' });
    this._styleEl = document.createElement('style');
    this._styleEl.textContent = styles;
    this._mountEl = document.createElement('div');
    this._shadowRoot.append(this._styleEl, this._mountEl);
    this._root = null;
    this._handleChange = (detail) => {
      this.dispatchEvent(
        new CustomEvent('emi-change', {
          detail,
          bubbles: true,
          composed: true,
        })
      );
    };
  }

  connectedCallback() {
    if (!this._root) {
      this._root = createRoot(this._mountEl);
    }
    this._render();
  }

  attributeChangedCallback() {
    if (this._root) {
      this._render();
    }
  }

  disconnectedCallback() {
    if (this._root) {
      this._root.unmount();
      this._root = null;
    }
  }

  _readProps() {
    return {
      amount: this.getAttribute('amount') ?? '250000',
      rate: this.getAttribute('rate') ?? '7.5',
      tenure: this.getAttribute('tenure') ?? '20',
      tenureUnit: this.getAttribute('tenure-unit') ?? 'years',
      currency: this.getAttribute('currency') ?? 'USD',
      locale: this.getAttribute('locale') ?? 'en-US',
      heading: this.getAttribute('heading') ?? 'Loan EMI Calculator',
      onChange: this._handleChange,
    };
  }

  _render() {
    this._root?.render(<EmiCalculator {...this._readProps()} />);
  }
}

export function registerLoanEmiCalculator(tagName = 'loan-emi-calculator') {
  if (!customElements.get(tagName)) {
    customElements.define(tagName, LoanEmiCalculatorElement);
  }
}

registerLoanEmiCalculator();

export { EmiCalculator };
