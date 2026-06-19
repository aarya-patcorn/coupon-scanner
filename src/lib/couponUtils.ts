export interface ProductInfo {
  product: string;
  points: number;
}

const COUPON_CODE_PATTERN = /^CPN-(K40|K60|K80|K100)-\d{5}$/;

export function getProductInfo(code: string): ProductInfo {
  if (code.includes('K60')) return { product: 'K60 Tile Adhesive', points: 60 };
  if (code.includes('K40')) return { product: 'K40 Adhesive', points: 40 };
  if (code.includes('K80')) return { product: 'K80 Premium', points: 80 };
  if (code.includes('K100')) return { product: 'K100 Pro', points: 100 };
  return { product: 'Product', points: 0 };
}

export function generateCodes(product: string, start: number, count: number): string[] {
  return Array.from({ length: count }, (_, i) => `CPN-${product}-${String(start + i).padStart(5, '0')}`);
}

export function sanitizeCouponInput(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9-:?&/=._]/g, '').trim();
}

export function extractCodeFromUrl(raw: string): string {
  const normalized = sanitizeCouponInput(raw);
  if (!/^HTTPS?:\/\//i.test(normalized)) return normalized;

  try {
    const url = new URL(normalized);
    return sanitizeCouponInput(url.searchParams.get('code') || url.searchParams.get('id') || normalized);
  } catch {
    return normalized;
  }
}

export function isValidCouponCode(code: string): boolean {
  return COUPON_CODE_PATTERN.test(code);
}
