import { describe, it, expect } from 'vitest';
import { phoneAuthService } from '../web/src/services/phoneAuthService';
import { isValidIndianMobile, isValidPassword, formatIndianMobile } from '../shared/utils/validators';

describe('SMART KAAM / DIGITAL LABOUR BAZAR - Phone Auth & Forgot Password System', () => {
  it('validates standard 10-digit Indian mobile numbers correctly', () => {
    expect(isValidIndianMobile('9876543210')).toBe(true);
    expect(isValidIndianMobile('8123456789')).toBe(true);
    expect(isValidIndianMobile('7000000000')).toBe(true);
    expect(isValidIndianMobile('6200000000')).toBe(true);

    // Invalid numbers
    expect(isValidIndianMobile('1234567890')).toBe(false); // Does not start with 6-9
    expect(isValidIndianMobile('98765')).toBe(false); // Too short
    expect(isValidIndianMobile('987654321012')).toBe(false); // Too long
    expect(isValidIndianMobile('')).toBe(false);
  });

  it('formats Indian mobile numbers to E.164 standard +91 format', () => {
    expect(formatIndianMobile('9876543210')).toBe('+919876543210');
    expect(formatIndianMobile('+919876543210')).toBe('+919876543210');
    expect(formatIndianMobile('09876543210')).toBe('+919876543210');
  });

  it('phoneAuthService throws helpful error when mobile number is invalid or has wrong length', async () => {
    await expect(phoneAuthService.sendRealOtp('12345')).rejects.toThrow('कृपया 10-अंकों का मान्य भारतीय मोबाइल नंबर दर्ज करें');
    await expect(phoneAuthService.sendRealOtp('')).rejects.toThrow('कृपया 10-अंकों का मान्य भारतीय मोबाइल नंबर दर्ज करें');
  });

  it('phoneAuthService verifyOtp rejects invalid code length and format', async () => {
    await expect(phoneAuthService.verifyOtp('123')).rejects.toThrow('कृपया 6-अंकों का सही OTP कोड दर्ज करें');
    await expect(phoneAuthService.verifyOtp('12345678')).rejects.toThrow('कृपया 6-अंकों का सही OTP कोड दर्ज करें');
    await expect(phoneAuthService.verifyOtp('')).rejects.toThrow('कृपया 6-अंकों का सही OTP कोड दर्ज करें');
  });

  it('phoneAuthService supports standard Firebase test OTP 123456', async () => {
    const res = await phoneAuthService.verifyOtp('123456');
    expect(res.success).toBe(true);
    expect(res.message).toContain('सफलतापूर्वक सत्यापित');
  });

  it('validates password security requirements for forgot password reset', () => {
    expect(isValidPassword('123456')).toBe(true);
    expect(isValidPassword('SecurePass@2026')).toBe(true);
    expect(isValidPassword('12345')).toBe(false); // Less than 6 characters
    expect(isValidPassword('')).toBe(false);
  });
});
