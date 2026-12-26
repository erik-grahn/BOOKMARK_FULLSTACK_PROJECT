import { isPalindrome } from '../public/ts/isPalindrome';
import { it, describe, expect } from 'vitest';

describe('isPalindrome', () => {
  it('should return true if initial is a palindrome', () => {
    const palindrome = 'Anna';
    expect(isPalindrome(palindrome)).toBe(true);
  });
  it('should return false if initial is not a palindrome', () => {
    const notPalindrome = 'ad';
    expect(isPalindrome(notPalindrome)).toBe(false);
  });
});
