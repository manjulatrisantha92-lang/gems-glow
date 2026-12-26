export const DEFAULT_ITEM_TERMS = `1. Prices are fixed in local currency; islandwide courier charges apply as shown at checkout.
2. Please inspect the parcel condition upon delivery and report any transit damage within 24 hours with photos.
3. Payment receipts are verified before courier dispatch (usually within 2-4 business hours).
4. Warranty claims require the original invoice/order number and undamaged warranty seals.
5. Exchanges for eligible items are accepted within 7 days in unused original packaging; courier fees for returns are borne by the buyer unless the item is defective.`;

const ALLOWED_FB_HOSTS = [
  'facebook.com',
  'www.facebook.com',
  'm.facebook.com',
  'web.facebook.com',
  'fb.com',
  'www.fb.com',
  'fb.me',
  'fb.watch'
];

export function normalizeFacebookUrl(raw?: string): string {
  if (!raw) return '';
  let trimmed = raw.trim();
  if (!trimmed) return '';

  // Reject unsafe protocols explicitly
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:')
  ) {
    return '';
  }

  if (!/^https?:\/\//i.test(trimmed)) {
    // Only auto-prefix when it looks like a domain/path
    if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) {
      trimmed = `https://${trimmed}`;
    } else {
      return '';
    }
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

export interface FacebookUrlValidation {
  valid: boolean;
  normalized: string;
  error?: string;
  warning?: string;
}

export function validateFacebookUrl(raw: string): FacebookUrlValidation {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, normalized: '' };
  }

  const normalized = normalizeFacebookUrl(trimmed);
  if (!normalized) {
    return {
      valid: false,
      normalized: '',
      error: 'Please enter a valid web link (e.g., https://www.facebook.com/yourpage).'
    };
  }

  try {
    const host = new URL(normalized).hostname.toLowerCase();
    const isFbHost = ALLOWED_FB_HOSTS.some(
      (allowed) => host === allowed || host.endsWith('.facebook.com')
    );
    if (!isFbHost) {
      return {
        valid: true,
        normalized,
        warning: 'This link is valid, though it does not point to facebook.com or fb.com.'
      };
    }
  } catch {
    return {
      valid: false,
      normalized: '',
      error: 'Please enter a valid Facebook account or page URL.'
    };
  }

  return { valid: true, normalized };
}

export function formatShortUrl(raw?: string): string {
  const normalized = normalizeFacebookUrl(raw);
  if (!normalized) return '';
  try {
    const u = new URL(normalized);
    const path = u.pathname === '/' ? '' : u.pathname.replace(/\/$/, '');
    return `${u.hostname.replace(/^www\./, '')}${path}`;
  } catch {
    return raw || '';
  }
}

const ALLOWED_WA_HOSTS = [
  'wa.me',
  'api.whatsapp.com',
  'chat.whatsapp.com',
  'whatsapp.com',
  'www.whatsapp.com',
  'web.whatsapp.com'
];

export function buildWhatsAppUrlFromPhone(phone?: string): string {
  if (!phone) return '';
  const digits = phone.replace(/[^0-9]/g, '');
  if (!digits) return '';
  return `https://wa.me/${digits}`;
}

export function normalizeWhatsAppUrl(raw?: string): string {
  // Reuse the same strict http/https safety checks (rejects javascript:, data:, etc.)
  return normalizeFacebookUrl(raw);
}

export interface WhatsAppUrlValidation {
  valid: boolean;
  normalized: string;
  error?: string;
  warning?: string;
}

export function validateWhatsAppUrl(raw: string): WhatsAppUrlValidation {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, normalized: '' };
  }

  const normalized = normalizeWhatsAppUrl(trimmed);
  if (!normalized) {
    return {
      valid: false,
      normalized: '',
      error: 'Please enter a valid WhatsApp link (e.g., https://wa.me/94771234567 or https://chat.whatsapp.com/...).'
    };
  }

  try {
    const host = new URL(normalized).hostname.toLowerCase();
    const isWaHost = ALLOWED_WA_HOSTS.some(
      (allowed) => host === allowed || host.endsWith('.whatsapp.com')
    );
    if (!isWaHost) {
      return {
        valid: true,
        normalized,
        warning: 'This link is valid, though it does not point to wa.me or whatsapp.com.'
      };
    }
  } catch {
    return {
      valid: false,
      normalized: '',
      error: 'Please enter a valid WhatsApp account, group, or channel URL.'
    };
  }

  return { valid: true, normalized };
}

export function isDirectWhatsAppChatUrl(raw?: string): boolean {
  const normalized = normalizeWhatsAppUrl(raw);
  if (!normalized) return false;
  try {
    const u = new URL(normalized);
    const host = u.hostname.toLowerCase();
    return host === 'wa.me' || host === 'api.whatsapp.com';
  } catch {
    return false;
  }
}

export function buildWhatsAppShareUrl(baseUrl?: string, text?: string): string {
  const normalized = normalizeWhatsAppUrl(baseUrl);
  if (!normalized) return '';
  if (!text || !text.trim()) return normalized;

  if (isDirectWhatsAppChatUrl(normalized)) {
    try {
      const u = new URL(normalized);
      u.searchParams.set('text', text);
      return u.toString();
    } catch {
      return normalized;
    }
  }

  // Group invites & channels do not accept ?text= prefill
  return normalized;
}

