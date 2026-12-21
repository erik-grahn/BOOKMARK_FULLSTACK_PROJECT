import { it, describe, expect } from 'vitest';
import { calculateCompoundInterest } from '../public/ts/ex';

describe('calculateCompoundInterest', () => {
  const principal = 1000;
  const annualRate = 0.05;
  const years = 10;
  const compoundsPerYear = 12;
  it('should calculate the future value with monthly compounding', () => {
    const result = calculateCompoundInterest(principal, annualRate, years, compoundsPerYear);

    expect(result).toBeCloseTo(1647.01, 2);
  });
  it('should calculate the future value with yearly compounding', () => {
    const result = calculateCompoundInterest(principal, annualRate, years);

    expect(result).toBeCloseTo(1628.89, 2);
  });
  it('should return the principle when annual rate is zero', () => {
    const result = calculateCompoundInterest(principal, 0, years, compoundsPerYear);

    expect(result).toBe(principal);
  });
  it('should throw an error when principal is negative', () => {
    expect(() => calculateCompoundInterest(-1, annualRate, years, compoundsPerYear)).toThrow();
  });
  it('should throw an error when annualRate is negative', () => {
    expect(() => calculateCompoundInterest(principal, -1, years, compoundsPerYear)).toThrow();
  });
  it('should throw an error when years is negative', () => {
    expect(() => calculateCompoundInterest(principal, annualRate, -1, compoundsPerYear)).toThrow();
  });
  it('should throw an error when compundsPerYear is 0', () => {
    expect(() => calculateCompoundInterest(principal, annualRate, years, 0)).toThrow();
  });
  it('should throw an error when compoundsPerYear is negative', () => {
    expect(() => calculateCompoundInterest(principal, annualRate, years, -1)).toThrow();
  });
});
