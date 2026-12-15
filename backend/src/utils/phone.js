/**
 * Normalize a Pakistani mobile number to local format 03XXXXXXXXX.
 * Accepts: 03XXXXXXXXX, 3XXXXXXXXX, +923XXXXXXXXX, 923XXXXXXXXX
 * Returns normalized string or null if invalid.
 */
export const normalizePakistaniPhone = (value) => {
  if (!value || typeof value !== 'string') return null;
  let digits = value.replace(/[^\d+]/g, '');
  const hasPlus = digits.startsWith('+');
  digits = digits.replace(/\D/g, '');

  if (hasPlus && digits.startsWith('92')) {
    digits = '0' + digits.slice(2);
  } else if (!hasPlus && digits.startsWith('92') && digits.length === 12) {
    digits = '0' + digits.slice(2);
  } else if (digits.startsWith('3') && digits.length === 10) {
    digits = '0' + digits;
  }

  if (/^03\d{9}$/.test(digits)) {
    return digits;
  }
  return null;
};

export const isValidPakistaniPhone = (value) => normalizePakistaniPhone(value) !== null;
