/**
 * Calculates the future value of an investment using the compound interest formula.
 *
 * @param principal - The initial amount of money invested.
 * @param annualRate - The annual interest rate (e.g., 0.05 for 5%).
 * @param years - The number of years the money is invested for.
 * @param compoundsPerYear - The number of times interest is compounded per year. Defaults to 1.
 * @returns The future value of the investment.
 */
export function calculateCompoundInterest(
  principal: number,
  annualRate: number,
  years: number,
  compoundsPerYear: number = 1
): number {
  if (principal < 0 || annualRate < 0 || years < 0 || compoundsPerYear <= 0) {
    throw new Error('All parameters must be positive numbers, and compoundsPerYear must be greater than zero.');
  }

  const ratePerCompoundPeriod = annualRate / compoundsPerYear;
  const totalCompoundPeriods = years * compoundsPerYear;

  const futureValue = principal * Math.pow(1 + ratePerCompoundPeriod, totalCompoundPeriods);

  return futureValue;
}

// Example usage and expected output for testing
const investment = calculateCompoundInterest(1000, 0.05, 10, 12);
// Expected output should be approximately 1647.01:
console.log(`The future value of the investment is: $${investment.toFixed(2)}`);
