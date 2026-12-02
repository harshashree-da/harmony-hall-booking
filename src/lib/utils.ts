import type { BookingStatus, ExtraNeeds, HallConfig, Language, TimeSlot } from './types';

export type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassValue[]
  | Record<string, boolean | null | undefined>;

export const ADVANCE_AMOUNT = 5000;

export const EXTRA_SERVICE_PRICES: Record<keyof ExtraNeeds, number> = {
  decoration: 5000,
  sound: 2500,
  kitchen: 3000,
};

/**
 * Merges conditional Tailwind / CSS class names without external dependencies.
 */
export function cn(...classes: ClassValue[]): string {
  const result: string[] = [];

  const append = (value: ClassValue): void => {
    if (!value) return;

    if (typeof value === 'string' || typeof value === 'number') {
      const trimmed = String(value).trim();
      if (trimmed) result.push(trimmed);
      return;
    }

    if (Array.isArray(value)) {
      for (const item of value) {
        append(item);
      }
      return;
    }

    if (typeof value === 'object') {
      for (const [key, enabled] of Object.entries(value)) {
        if (enabled) {
          const trimmed = key.trim();
          if (trimmed) result.push(trimmed);
        }
      }
    }
  };

  for (const cls of classes) {
    append(cls);
  }

  return result.join(' ');
}

/**
 * Formats an amount in Indian Rupees (e.g., ₹25,000).
 */
export function formatCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Math.abs(safeAmount));

  return safeAmount < 0 ? `-₹${formatted}` : `₹${formatted}`;
}

/**
 * Formats a YYYY-MM-DD string or Date object into DD/MM/YYYY format.
 */
export function formatDate(date: string | Date): string {
  if (!date) return '';

  if (typeof date === 'string') {
    const isoDateMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(date.trim());
    if (isoDateMatch) {
      const [, year, month, day] = isoDateMatch;
      return `${day}/${month}/${year}`;
    }
  }

  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return typeof date === 'string' ? date : '';
  }

  const day = String(parsed.getDate()).padStart(2, '0');
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const year = parsed.getFullYear();

  return `${day}/${month}/${year}`;
}

/**
 * Generates a booking ID in HH-1001 format.
 * Supports both 1-based sequence numbers (1 -> HH-1001) and 1001+ numbers (1001 -> HH-1001).
 */
export function generateBookingId(seq: number): string {
  const safeSeq = Number.isFinite(seq) && seq > 0 ? Math.floor(seq) : 1;
  const numericCode = safeSeq >= 1000 ? safeSeq : 1000 + safeSeq;
  return `HH-${numericCode}`;
}

/**
 * Returns a human-readable time slot label in the requested language.
 */
export function getSlotLabel(slot: TimeSlot, lang: Language = 'en'): string {
  const labels: Record<Language, Record<TimeSlot, string>> = {
    en: {
      full: 'Full Day (8:00 AM - 10:00 PM)',
      morning: 'Morning Slot (8:00 AM - 2:00 PM)',
      evening: 'Evening Slot (3:00 PM - 10:00 PM)',
    },
    kn: {
      full: 'ಪೂರ್ಣ ದಿನ (ಬೆಳಿಗ್ಗೆ 8:00 - ರಾತ್ರಿ 10:00)',
      morning: 'ಬೆಳಗಿನ ಅವಧಿ (ಬೆಳಿಗ್ಗೆ 8:00 - ಮಧ್ಯಾಹ್ನ 2:00)',
      evening: 'ಸಂಜೆಯ ಅವಧಿ (ಮಧ್ಯಾಹ್ನ 3:00 - ರಾತ್ರಿ 10:00)',
    },
  };

  return labels[lang]?.[slot] ?? labels.en[slot];
}

/**
 * Returns the base hall rent for the given slot from HallConfig.
 */
export function getSlotPrice(slot: TimeSlot, config: HallConfig): number {
  return slot === 'full' ? config.fullDayPrice : config.halfDayPrice;
}

/**
 * Calculates total amount including base slot price and optional extra services.
 */
export function calculateBookingTotal(
  slot: TimeSlot,
  extraNeeds: ExtraNeeds,
  config: HallConfig
): number {
  let total = getSlotPrice(slot, config);
  if (extraNeeds.decoration) total += EXTRA_SERVICE_PRICES.decoration;
  if (extraNeeds.sound) total += EXTRA_SERVICE_PRICES.sound;
  if (extraNeeds.kitchen) total += EXTRA_SERVICE_PRICES.kitchen;
  return total;
}

/**
 * Returns Tailwind CSS classes representing the visual badge color for a booking status.
 */
export function getStatusColor(status: BookingStatus): string {
  switch (status) {
    case 'confirmed':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'rejected':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'payment_verifying':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'pending':
    default:
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
  }
}

/**
 * Validates that a YYYY-MM-DD (or Date) is at least 3 calendar days ahead of today.
 */
export function isDateAtLeast3DaysAhead(date: string | Date): boolean {
  let target: Date;

  if (typeof date === 'string') {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
    if (!match) return false;
    const [, y, m, d] = match;
    target = new Date(Number(y), Number(m) - 1, Number(d));
  } else {
    target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  if (Number.isNaN(target.getTime())) return false;

  const now = new Date();
  const minAllowed = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3);

  return target.getTime() >= minAllowed.getTime();
}

/**
 * Formats a Date into local YYYY-MM-DD format.
 */
export function toISODateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Normalizes a phone number string to its last 10 digits for flexible lookup.
 */
export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}
