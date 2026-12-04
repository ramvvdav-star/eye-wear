export function sanitizeWhatsappDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits || '919717001091';
}

export function buildWhatsappUrl(whatsappNumber: string, message: string): string {
  const cleanNumber = sanitizeWhatsappDigits(whatsappNumber);
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsappMessage(productName: string, productUrl: string): string {
  return `Hello Maggo Optics, I am interested in ${productName}. Please share the available options and details. (${productUrl})`;
}

export function formatPhoneHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}
