/**
 * Generates a WhatsApp link for a given phone number and optional message.
 * @param {string} phone - The phone number (with or without formatting).
 * @param {string} [message] - Optional message to pre-fill.
 * @returns {string} - The formatted wa.me link.
 */
export const getWhatsappLink = (phone, message = '') => {
  if (!phone) return '#';

  const trimmed = phone.toString().trim();
  const hasLeadingPlus = trimmed.startsWith('+');

  // Remove non-digits
  const cleanPhone = trimmed.replace(/\D/g, '');

  if (!cleanPhone) return '#';

  // Explicit international E.164 numbers already include their country code
  // Default to Brazil country code (55) only for non-prefixed local numbers (8-11 digits)
  let finalPhone = cleanPhone;
  if (!hasLeadingPlus && cleanPhone.length >= 8 && cleanPhone.length <= 11 && !cleanPhone.startsWith('55')) {
    finalPhone = `55${cleanPhone}`;
  }

  const encodedMessage = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${finalPhone}${encodedMessage}`;
};
