/**
 * SMART KAAM - Input Validators for Indian Marketplace
 */

/**
 * Validates Indian 10-digit mobile number (allows optional +91 or 0 prefix)
 */
export function isValidIndianMobile(phone: string): boolean {
  if (!phone) return false;
  // Strip spaces, dashes, parentheses
  const cleaned = phone.replace(/[\s\-()]/g, '');
  // Matches +91 followed by 10 digits (starting 6-9), or 10 digits starting 6-9, or 0 followed by 10 digits
  const indianMobileRegex = /^(?:\+91|91|0)?[6-9]\d{9}$/;
  return indianMobileRegex.test(cleaned);
}

/**
 * Standardizes mobile to E.164 format (+919876543210)
 */
export function formatIndianMobile(phone: string): string {
  const digitsOnly = phone.replace(/\D/g, '');
  const last10 = digitsOnly.slice(-10);
  return `+91${last10}`;
}

/**
 * Validates 6-digit Indian PIN code
 */
export function isValidIndianPinCode(pin: string): boolean {
  if (!pin) return false;
  const cleaned = pin.trim();
  // 6 digits, first digit between 1-9
  return /^[1-9]\d{5}$/.test(cleaned);
}

/**
 * Validates email format
 */
export function isValidEmail(email: string): boolean {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Validates minimum password security
 */
export function isValidPassword(password: string): boolean {
  return typeof password === 'string' && password.length >= 6;
}

