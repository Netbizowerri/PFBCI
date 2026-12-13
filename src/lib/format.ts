import { SITE_CONFIG } from '@/src/content/site';

/**
 * Generates an applicant reference number formatted as PFBCI-YYYYMMDD-XXXX.
 */
export function generateReferenceNumber(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const randomDigits = String(Math.floor(1000 + Math.random() * 9000));
  return `PFBCI-${year}${month}${day}-${randomDigits}`;
}

export function formatNGN(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildWhatsAppUrl(customMessage?: string): string {
  const message = encodeURIComponent(customMessage || SITE_CONFIG.contact.whatsappDefaultMessage);
  return `https://wa.me/${SITE_CONFIG.contact.whatsappNumber}?text=${message}`;
}
