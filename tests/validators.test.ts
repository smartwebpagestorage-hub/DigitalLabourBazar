import { describe, it, expect } from 'vitest';
import { 
  isValidIndianMobile, 
  formatIndianMobile, 
  isValidIndianPinCode, 
  isValidPassword, 
  isValidEmail 
} from '../shared/utils/validators';

describe('SMART KAAM - Input Validators', () => {
  describe('Indian Mobile Number Validation', () => {
    it('accepts standard 10-digit mobile numbers starting with 6, 7, 8, or 9', () => {
      expect(isValidIndianMobile('9811122334')).toBe(true);
      expect(isValidIndianMobile('8877665544')).toBe(true);
      expect(isValidIndianMobile('7012345678')).toBe(true);
      expect(isValidIndianMobile('6234567890')).toBe(true);
    });

    it('accepts numbers with +91 or 0 prefix', () => {
      expect(isValidIndianMobile('+919811122334')).toBe(true);
      expect(isValidIndianMobile('09811122334')).toBe(true);
      expect(isValidIndianMobile('+91 98111 22334')).toBe(true);
    });

    it('rejects invalid numbers', () => {
      expect(isValidIndianMobile('1234567890')).toBe(false); // starts with 1
      expect(isValidIndianMobile('5811122334')).toBe(false); // starts with 5
      expect(isValidIndianMobile('981112233')).toBe(false);   // 9 digits
      expect(isValidIndianMobile('98111223345')).toBe(false); // 11 digits without prefix
      expect(isValidIndianMobile('')).toBe(false);
    });

    it('formats mobile into E.164 (+91...) format', () => {
      expect(formatIndianMobile('9811122334')).toBe('+919811122334');
      expect(formatIndianMobile('+91 98111-22334')).toBe('+919811122334');
      expect(formatIndianMobile('09811122334')).toBe('+919811122334');
    });
  });

  describe('Indian PIN Code Validation', () => {
    it('accepts valid 6-digit PIN codes for Faridabad and Haryana', () => {
      expect(isValidIndianPinCode('121001')).toBe(true);
      expect(isValidIndianPinCode('121007')).toBe(true);
      expect(isValidIndianPinCode('122001')).toBe(true);
      expect(isValidIndianPinCode('110001')).toBe(true);
    });

    it('rejects invalid PIN codes', () => {
      expect(isValidIndianPinCode('021001')).toBe(false); // starts with 0
      expect(isValidIndianPinCode('12100')).toBe(false);  // 5 digits
      expect(isValidIndianPinCode('1210078')).toBe(false);// 7 digits
      expect(isValidIndianPinCode('abcdef')).toBe(false);
      expect(isValidIndianPinCode('')).toBe(false);
    });
  });

  describe('Password & Email Validation', () => {
    it('requires password to be at least 6 characters', () => {
      expect(isValidPassword('123456')).toBe(true);
      expect(isValidPassword('faridabad2026')).toBe(true);
      expect(isValidPassword('12345')).toBe(false);
    });

    it('validates email correctly', () => {
      expect(isValidEmail('rajesh@smartkaam.in')).toBe(true);
      expect(isValidEmail('test.user@gmail.com')).toBe(true);
      expect(isValidEmail('not-an-email')).toBe(false);
      expect(isValidEmail('')).toBe(false);
    });
  });
});

