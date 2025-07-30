import React, { useState } from 'react';
import '../styles/LoanCalculator.css';

const LoanCalculator = () => {
  const [loanData, setLoanData] = useState({
    vehiclePrice: '',
    downPayment: '',
    interestRate: '4.5',
    loanTerm: '60'
  });
  const [result, setResult] = useState(null);

  const handleChange = (e) => {
    setLoanData({
      ...loanData,
      [e.target.name]: e.target.value
    });
  };

  const calculateLoan = () => {
    const price = parseFloat(loanData.vehiclePrice);
    const down = parseFloat(loanData.downPayment) || 0;
    const rate = parseFloat(loanData.interestRate) / 100 / 12;
    const months = parseInt(loanData.loanTerm);

    if (!price || price <= 0) {
      alert('Please enter a valid vehicle price');
      return;
    }

    const principal = price - down;
    
    if (principal <= 0) {
      setResult({
        monthlyPayment: 0,
        totalPayment: down,
        totalInterest: 0,
        principal: principal
      });
      return;
    }

    const monthlyPayment = (principal * rate * Math.pow(1 + rate, months)) / (Math.pow(1 + rate, months) - 1);
    const totalPayment = monthlyPayment * months + down;
    const totalInterest = totalPayment - price;

    setResult({
      monthlyPayment,
      totalPayment,
      totalInterest,
      principal
    });
  };

  const ResultPlaceholder = () => (
    <div className="result-placeholder card-consistent">
      <div className="placeholder-icon">🧮</div>
      <h3 className="heading-consistent">Your payment breakdown will appear here</h3>
      <p className="text-consistent text-consistent-muted">
        Fill out the form on the left and click "Calculate My Payment" 
        to see your estimated monthly payment and loan details.
      </p>
    </div>
  );

  return (
    <div className="loan-calculator-page">
      <div className="container-consistent">
        <div className="page-header">
          <h1 className="page-title heading-consistent">💰 Payment Calculator</h1>
          <p className="page-subtitle text-consistent text-consistent-muted">See what your monthly payments could look like</p>
        </div>
        
        <div className="calculator-layout grid-consistent grid-consistent-2">

          <div className="calculator-form card-consistent form-consistent">
            <h3 className="heading-consistent">💰 Tell Us About Your Budget</h3>
            <p className="form-intro text-consistent text-consistent-muted">We'll help you figure out a payment plan that works for you.</p>
            
            <div className="form-group">
              <label className="text-consistent">Vehicle Price</label>
              <div className="input-group">
                <span className="input-prefix">$</span>
                <input
                  type="number"
                  name="vehiclePrice"
                  value={loanData.vehiclePrice}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="50,000"
                />
              </div>
              <small className="form-help text-consistent-muted">The total price of the car you're interested in</small>
            </div>
            
            <div className="form-group">
              <label className="text-consistent">Down Payment (Optional)</label>
              <div className="input-group">
                <span className="input-prefix">$</span>
                <input
                  type="number"
                  name="downPayment"
                  value={loanData.downPayment}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="10,000"
                />
              </div>
              <small className="form-help text-consistent-muted">How much you can put down upfront (if any)</small>
            </div>
            
            <div className="form-group">
              <label className="text-consistent">Interest Rate</label>
              <div className="input-group">
                <input
                  type="number"
                  name="interestRate"
                  value={loanData.interestRate}
                  onChange={handleChange}
                  className="form-control"
                  step="0.1"
                />
                <span className="input-suffix">%</span>
              </div>
              <small className="form-help text-consistent-muted">We'll help you get competitive rates</small>
            </div>
            
            <div className="form-group">
              <label className="text-consistent">Loan Length</label>
              <select
                name="loanTerm"
                value={loanData.loanTerm}
                onChange={handleChange}
                className="form-control"
              >
                <option value="36">36 months (3 years)</option>
                <option value="48">48 months (4 years)</option>
                <option value="60">60 months (5 years)</option>
                <option value="72">72 months (6 years)</option>
              </select>
              <small className="form-help text-consistent-muted">Longer terms = lower monthly payments</small>
            </div>
            
            <button onClick={calculateLoan} className="btn-consistent btn-primary btn-large">
              Calculate My Payment
            </button>
          </div>
          

          {result ? (
            <div className="calculator-result card-consistent">
              <h3 className="heading-consistent">📊 Your Payment Breakdown</h3>
              <div className="result-highlight">
                <div className="result-label">Monthly Payment</div>
                <div className="result-amount">${result.monthlyPayment.toFixed(2)}</div>
              </div>
              
              <div className="result-details">
                <div className="result-item">
                  <span className="text-consistent">You'll finance:</span>
                  <span className="amount text-consistent">${result.principal.toFixed(2)}</span>
                </div>
                <div className="result-item">
                  <span className="text-consistent">Total you'll pay:</span>
                  <span className="amount text-consistent">${result.totalPayment.toFixed(2)}</span>
                </div>
                <div className="result-item">
                  <span className="text-consistent">Total interest:</span>
                  <span className="amount text-consistent">${result.totalInterest.toFixed(2)}</span>
                </div>
              </div>
              
              <div className="result-cta">
                <p className="text-consistent">🚗 Ready to make it happen?</p>
                <a href="/products" className="btn-consistent btn-primary">
                  Find Your Car
                </a>
              </div>
            </div>
          ) : (
            <ResultPlaceholder />
          )}
        </div>
      </div>
    </div>
  );
};

export default LoanCalculator; 