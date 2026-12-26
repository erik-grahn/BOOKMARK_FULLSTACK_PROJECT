export function isPalindrome(str: string) {
  const reversedStr = str.split('').reverse().join('');
  return str.toLowerCase() === reversedStr.toLowerCase();
}
