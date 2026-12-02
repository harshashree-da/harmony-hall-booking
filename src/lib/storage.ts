import type {
  AdminCredentials,
  BlockedDate,
  Booking,
  DashboardStats,
  HallConfig,
  NewBookingInput,
  TimeSlot,
} from './types';
import {
  ADVANCE_AMOUNT,
  generateBookingId,
  normalizePhone,
  toISODateString,
} from './utils';

const STORAGE_KEYS = {
  BOOKINGS: 'harmony_hall_bookings',
  BLOCKED_DATES: 'harmony_hall_blocked_dates',
  HALL_CONFIG: 'harmony_hall_config',
  INITIALIZED: 'harmony_hall_initialized',
} as const;

export const DEFAULT_HALL_CONFIG: HallConfig = {
  fullDayPrice: 25000,
  halfDayPrice: 15000,
  upiId: 'harmonyhall@okhdfc',
  phone: '+91 98450 67890',
  email: 'bookings@harmonyhall.com',
};

export const DEFAULT_ADMIN_CREDENTIALS: AdminCredentials = {
  email: 'admin@harmonyhall.com',
  password: 'admin123',
};

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function addDaysFromToday(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toISODateString(d);
}

function createSeedBookings(): Booking[] {
  const now = new Date();
  const daysAgoIso = (days: number): string => {
    const d = new Date(now);
    d.setDate(d.getDate() - days);
    return d.toISOString();
  };

  return [
    {
      id: 'seed-1',
      bookingId: 'HH-1001',
      fullName: 'Raghavendra Gowda',
      phone: '9845123456',
      email: 'raghavendra.gowda@example.com',
      eventType: 'wedding',
      date: addDaysFromToday(0),
      timeSlot: 'full',
      expectedGuests: 450,
      extraNeeds: {
        decoration: true,
        sound: true,
        kitchen: true,
      },
      totalAmount: 35500,
      advancePaid: ADVANCE_AMOUNT,
      balanceDue: 30500,
      status: 'confirmed',
      utrNumber: '431209876543',
      createdAt: daysAgoIso(18),
      adminNotes: 'Main stage floral mandapam confirmed. Balance settled at venue.',
    },
    {
      id: 'seed-2',
      bookingId: 'HH-1002',
      fullName: 'Kavitha Nagaraj',
      phone: '9900234567',
      email: 'kavitha.n@example.com',
      eventType: 'engagement',
      date: addDaysFromToday(5),
      timeSlot: 'morning',
      expectedGuests: 220,
      extraNeeds: {
        decoration: true,
        sound: true,
        kitchen: false,
      },
      totalAmount: 22500,
      advancePaid: ADVANCE_AMOUNT,
      balanceDue: 17500,
      status: 'confirmed',
      utrNumber: '431554321098',
      createdAt: daysAgoIso(10),
      adminNotes: 'Morning slot verified via UPI.',
    },
    {
      id: 'seed-3',
      bookingId: 'HH-1003',
      fullName: 'Mahesh Kumar M',
      phone: '9740345678',
      email: 'mahesh.mandya@example.com',
      eventType: 'birthday',
      date: addDaysFromToday(5),
      timeSlot: 'evening',
      expectedGuests: 140,
      extraNeeds: {
        decoration: false,
        sound: true,
        kitchen: false,
      },
      totalAmount: 17500,
      advancePaid: ADVANCE_AMOUNT,
      balanceDue: 12500,
      status: 'payment_verifying',
      utrNumber: '432811223344',
      createdAt: daysAgoIso(2),
      adminNotes: 'UTR submitted by customer; awaiting bank statement check.',
    },
    {
      id: 'seed-4',
      bookingId: 'HH-1004',
      fullName: 'Suresh Babu K S',
      phone: '9448456789',
      email: 'suresh.ks@example.com',
      eventType: 'cultural',
      date: addDaysFromToday(11),
      timeSlot: 'full',
      expectedGuests: 380,
      extraNeeds: {
        decoration: false,
        sound: true,
        kitchen: true,
      },
      totalAmount: 30500,
      advancePaid: ADVANCE_AMOUNT,
      balanceDue: 25500,
      status: 'pending',
      createdAt: daysAgoIso(1),
    },
    {
      id: 'seed-5',
      bookingId: 'HH-1005',
      fullName: 'Deepak Raj',
      phone: '9611567890',
      email: 'deepak.raj@example.com',
      eventType: 'meeting',
      date: addDaysFromToday(16),
      timeSlot: 'morning',
      expectedGuests: 100,
      extraNeeds: {
        decoration: false,
        sound: false,
        kitchen: false,
      },
      totalAmount: 15000,
      advancePaid: ADVANCE_AMOUNT,
      balanceDue: 10000,
      status: 'rejected',
      createdAt: daysAgoIso(6),
      adminNotes: 'Cancelled by applicant due to change in event schedule.',
    },
  ];
}

function createSeedBlockedDates(): BlockedDate[] {
  return [
    {
      date: addDaysFromToday(9),
      reason: 'Annual Hall Maintenance & Deep Cleaning',
    },
    {
      date: addDaysFromToday(22),
      reason: 'Private Community Trust Annual Event',
    },
  ];
}

function readJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

/**
 * Ensures demo seed data is initialized on first load in the browser.
 */
export function initializeStorage(): void {
  if (!isBrowser()) return;

  const alreadyInitialized = window.localStorage.getItem(STORAGE_KEYS.INITIALIZED);
  if (alreadyInitialized) return;

  if (!window.localStorage.getItem(STORAGE_KEYS.BOOKINGS)) {
    writeJson(STORAGE_KEYS.BOOKINGS, createSeedBookings());
  }
  if (!window.localStorage.getItem(STORAGE_KEYS.BLOCKED_DATES)) {
    writeJson(STORAGE_KEYS.BLOCKED_DATES, createSeedBlockedDates());
  }
  if (!window.localStorage.getItem(STORAGE_KEYS.HALL_CONFIG)) {
    writeJson(STORAGE_KEYS.HALL_CONFIG, DEFAULT_HALL_CONFIG);
  }

  window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
}

/**
 * Resets all localStorage data back to the initial demo seed state.
 */
export function resetStorageToSeed(): void {
  if (!isBrowser()) return;
  writeJson(STORAGE_KEYS.BOOKINGS, createSeedBookings());
  writeJson(STORAGE_KEYS.BLOCKED_DATES, createSeedBlockedDates());
  writeJson(STORAGE_KEYS.HALL_CONFIG, DEFAULT_HALL_CONFIG);
  window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
}

/**
 * Returns all bookings sorted newest-first by creation timestamp.
 */
export function getBookings(): Booking[] {
  if (!isBrowser()) return createSeedBookings();
  initializeStorage();
  const bookings = readJson<Booking[]>(STORAGE_KEYS.BOOKINGS, []);
  return [...bookings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/**
 * Computes the next sequential booking ID (e.g., HH-1001, HH-1002).
 */
export function getNextBookingId(): string {
  const bookings = isBrowser() ? readJson<Booking[]>(STORAGE_KEYS.BOOKINGS, []) : [];
  if (!isBrowser()) {
    return generateBookingId(createSeedBookings().length + 1);
  }

  initializeStorage();
  const currentBookings = readJson<Booking[]>(STORAGE_KEYS.BOOKINGS, []);
  const source = currentBookings.length > 0 ? currentBookings : bookings;

  let maxNum = 1000;
  for (const booking of source) {
    const match = /^HH-(\d+)$/i.exec(booking.bookingId?.trim() ?? '');
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }

  return generateBookingId(maxNum + 1);
}

/**
 * Creates and persists a new booking.
 */
export function addBooking(input: NewBookingInput): Booking {
  initializeStorage();
  const existing = readJson<Booking[]>(STORAGE_KEYS.BOOKINGS, []);

  const advancePaid = input.advancePaid ?? ADVANCE_AMOUNT;
  const balanceDue =
    input.balanceDue ?? Math.max(0, input.totalAmount - advancePaid);

  const newBooking: Booking = {
    id:
      input.id ??
      (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `bk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`),
    bookingId: input.bookingId ?? getNextBookingId(),
    fullName: input.fullName.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    eventType: input.eventType,
    date: input.date,
    timeSlot: input.timeSlot,
    expectedGuests: input.expectedGuests,
    extraNeeds: { ...input.extraNeeds },
    totalAmount: input.totalAmount,
    advancePaid,
    balanceDue,
    status: input.status ?? 'pending',
    utrNumber: input.utrNumber?.trim() || undefined,
    paymentScreenshot: input.paymentScreenshot,
    createdAt: input.createdAt ?? new Date().toISOString(),
    adminNotes: input.adminNotes?.trim() || undefined,
  };

  writeJson(STORAGE_KEYS.BOOKINGS, [newBooking, ...existing]);
  return newBooking;
}

/**
 * Updates an existing booking matched by internal id or public bookingId (e.g., HH-1001).
 */
export function updateBooking(
  id: string,
  updates: Partial<Booking>
): Booking | null {
  initializeStorage();
  const bookings = readJson<Booking[]>(STORAGE_KEYS.BOOKINGS, []);
  const targetKey = id.trim().toLowerCase();

  const index = bookings.findIndex(
    (b) =>
      b.id.toLowerCase() === targetKey ||
      b.bookingId.toLowerCase() === targetKey
  );

  if (index === -1) return null;

  const current = bookings[index];
  const nextTotal = updates.totalAmount ?? current.totalAmount;
  const nextAdvance = updates.advancePaid ?? current.advancePaid;
  const nextBalance =
    updates.balanceDue !== undefined
      ? updates.balanceDue
      : Math.max(0, nextTotal - nextAdvance);

  const updated: Booking = {
    ...current,
    ...updates,
    balanceDue: nextBalance,
    extraNeeds: updates.extraNeeds
      ? { ...current.extraNeeds, ...updates.extraNeeds }
      : current.extraNeeds,
  };

  const nextBookings = [...bookings];
  nextBookings[index] = updated;
  writeJson(STORAGE_KEYS.BOOKINGS, nextBookings);

  return updated;
}

/**
 * Finds a single booking by public bookingId (e.g., HH-1001) or internal id.
 */
export function getBookingById(bookingId: string): Booking | null {
  const query = bookingId.trim().toLowerCase();
  if (!query) return null;

  const bookings = getBookings();
  return (
    bookings.find(
      (b) =>
        b.bookingId.toLowerCase() === query || b.id.toLowerCase() === query
    ) ?? null
  );
}

/**
 * Finds all bookings matching a phone number (matches normalized last 10 digits).
 */
export function getBookingsByPhone(phone: string): Booking[] {
  const target = normalizePhone(phone);
  if (!target) return [];

  const bookings = getBookings();
  return bookings.filter((b) => {
    const candidate = normalizePhone(b.phone);
    return candidate === target || candidate.endsWith(target);
  });
}

/**
 * Returns all admin-blocked dates sorted chronologically.
 */
export function getBlockedDates(): BlockedDate[] {
  if (!isBrowser()) return createSeedBlockedDates();
  initializeStorage();
  const dates = readJson<BlockedDate[]>(STORAGE_KEYS.BLOCKED_DATES, []);
  return [...dates].sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Blocks a specific YYYY-MM-DD date with a reason (updates reason if already blocked).
 */
export function addBlockedDate(date: string, reason: string): BlockedDate[] {
  initializeStorage();
  const cleanDate = date.trim();
  const cleanReason = reason.trim() || 'Blocked by admin';
  const current = readJson<BlockedDate[]>(STORAGE_KEYS.BLOCKED_DATES, []);

  const filtered = current.filter((d) => d.date !== cleanDate);
  const updated = [...filtered, { date: cleanDate, reason: cleanReason }].sort(
    (a, b) => a.date.localeCompare(b.date)
  );

  writeJson(STORAGE_KEYS.BLOCKED_DATES, updated);
  return updated;
}

/**
 * Unblocks a previously blocked YYYY-MM-DD date.
 */
export function removeBlockedDate(date: string): BlockedDate[] {
  initializeStorage();
  const cleanDate = date.trim();
  const current = readJson<BlockedDate[]>(STORAGE_KEYS.BLOCKED_DATES, []);
  const updated = current.filter((d) => d.date !== cleanDate);
  writeJson(STORAGE_KEYS.BLOCKED_DATES, updated);
  return updated;
}

/**
 * Returns the hall pricing and contact configuration.
 */
export function getHallConfig(): HallConfig {
  if (!isBrowser()) return DEFAULT_HALL_CONFIG;
  initializeStorage();
  const stored = readJson<Partial<HallConfig>>(
    STORAGE_KEYS.HALL_CONFIG,
    DEFAULT_HALL_CONFIG
  );
  return {
    ...DEFAULT_HALL_CONFIG,
    ...stored,
  };
}

/**
 * Updates and returns the persisted hall configuration.
 */
export function updateHallConfig(config: Partial<HallConfig>): HallConfig {
  initializeStorage();
  const current = getHallConfig();
  const updated: HallConfig = {
    ...current,
    ...config,
  };
  writeJson(STORAGE_KEYS.HALL_CONFIG, updated);
  return updated;
}

/**
 * Returns all non-rejected bookings for a given YYYY-MM-DD date.
 */
export function getBookingsForDate(date: string): Booking[] {
  const cleanDate = date.trim();
  return getBookings().filter(
    (b) => b.date === cleanDate && b.status !== 'rejected'
  );
}

/**
 * Checks if a specific date + timeSlot is available (considering blocked dates and active bookings).
 */
export function isDateAvailable(date: string, slot: TimeSlot): boolean {
  const cleanDate = date.trim();
  if (!cleanDate) return false;

  const blocked = getBlockedDates().some((b) => b.date === cleanDate);
  if (blocked) return false;

  const activeBookings = getBookingsForDate(cleanDate);
  if (activeBookings.length === 0) return true;

  const hasFullDay = activeBookings.some((b) => b.timeSlot === 'full');
  if (hasFullDay) return false;

  if (slot === 'full') {
    return false;
  }

  return !activeBookings.some((b) => b.timeSlot === slot);
}

/**
 * Computes summary metrics for the admin dashboard.
 */
export function getDashboardStats(): DashboardStats {
  const bookings = getBookings();
  const today = toISODateString(new Date());
  const currentMonthPrefix = today.slice(0, 7); // YYYY-MM

  const totalBookings = bookings.length;

  const pendingApprovals = bookings.filter(
    (b) => b.status === 'pending' || b.status === 'payment_verifying'
  ).length;

  const todaysEvents = bookings.filter(
    (b) => b.date === today && b.status === 'confirmed'
  ).length;

  const monthRevenue = bookings
    .filter(
      (b) => b.status === 'confirmed' && b.date.startsWith(currentMonthPrefix)
    )
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const advanceCollected = bookings
    .filter((b) => b.status === 'confirmed')
    .reduce((sum, b) => sum + b.advancePaid, 0);

  return {
    totalBookings,
    pendingApprovals,
    todaysEvents,
    monthRevenue,
    advanceCollected,
  };
}

/**
 * Validates admin login credentials against the configured admin account.
 */
export function verifyAdminCredentials(credentials: AdminCredentials): boolean {
  return (
    credentials.email.trim().toLowerCase() ===
      DEFAULT_ADMIN_CREDENTIALS.email.toLowerCase() &&
    credentials.password === DEFAULT_ADMIN_CREDENTIALS.password
  );
}
