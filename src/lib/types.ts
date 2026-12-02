export type EventType =
  | 'wedding'
  | 'engagement'
  | 'birthday'
  | 'meeting'
  | 'cultural'
  | 'other';

export type TimeSlot = 'full' | 'morning' | 'evening';

export type BookingStatus =
  | 'pending'
  | 'payment_verifying'
  | 'confirmed'
  | 'rejected';

export type Language = 'en' | 'kn';

export interface ExtraNeeds {
  decoration: boolean;
  sound: boolean;
  kitchen: boolean;
}

export interface Booking {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  eventType: EventType;
  date: string; // YYYY-MM-DD
  timeSlot: TimeSlot;
  expectedGuests: number;
  extraNeeds: ExtraNeeds;
  totalAmount: number;
  advancePaid: number;
  balanceDue: number;
  status: BookingStatus;
  bookingId: string; // e.g., HH-1001
  utrNumber?: string;
  paymentScreenshot?: string;
  createdAt: string; // ISO timestamp
  adminNotes?: string;
}

export interface NewBookingInput {
  id?: string;
  bookingId?: string;
  createdAt?: string;
  fullName: string;
  phone: string;
  email: string;
  eventType: EventType;
  date: string;
  timeSlot: TimeSlot;
  expectedGuests: number;
  extraNeeds: ExtraNeeds;
  totalAmount: number;
  advancePaid?: number;
  balanceDue?: number;
  status?: BookingStatus;
  utrNumber?: string;
  paymentScreenshot?: string;
  adminNotes?: string;
}

export interface BlockedDate {
  date: string; // YYYY-MM-DD
  reason: string;
}

export interface HallConfig {
  fullDayPrice: number;
  halfDayPrice: number;
  upiId: string;
  phone: string;
  email: string;
}

export interface AdminCredentials {
  email: string;
  password: string;
}

export interface DashboardStats {
  totalBookings: number;
  pendingApprovals: number;
  todaysEvents: number;
  monthRevenue: number;
  advanceCollected: number;
}
