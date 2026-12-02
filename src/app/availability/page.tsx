'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import {
  DEFAULT_HALL_CONFIG,
  getBlockedDates,
  getBookings,
  getHallConfig,
} from '@/lib/storage';
import type { BlockedDate, Booking, HallConfig, TimeSlot } from '@/lib/types';
import {
  cn,
  formatCurrency,
  formatDate,
  isDateAtLeast3DaysAhead,
  toISODateString,
} from '@/lib/utils';

type DayStatus = 'past' | 'blocked' | 'available' | 'booked' | 'pending';

export default function AvailabilityPage() {
  const { t } = useLanguage();
  const today = new Date();
  const todayStr = toISODateString(today);

  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [config, setConfig] = useState<HallConfig>(DEFAULT_HALL_CONFIG);

  useEffect(() => {
    setBookings(getBookings());
    setBlockedDates(getBlockedDates());
    setConfig(getHallConfig());
  }, []);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const getDateStr = (day: number) => {
    const m = String(currentMonth + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${currentYear}-${m}-${d}`;
  };

  const getDayStatus = (dateStr: string): DayStatus => {
    if (dateStr < todayStr) return 'past';
    if (blockedDates.some((b) => b.date === dateStr)) return 'blocked';

    const active = bookings.filter(
      (b) => b.date === dateStr && b.status !== 'rejected'
    );
    if (active.length === 0) return 'available';

    const confirmedFull = active.some(
      (b) => b.timeSlot === 'full' && b.status === 'confirmed'
    );
    const confirmedMorning = active.some(
      (b) => b.timeSlot === 'morning' && b.status === 'confirmed'
    );
    const confirmedEvening = active.some(
      (b) => b.timeSlot === 'evening' && b.status === 'confirmed'
    );

    if (confirmedFull || (confirmedMorning && confirmedEvening)) {
      return 'booked';
    }

    return 'pending';
  };

  const isSlotBooked = (dateStr: string, slot: TimeSlot): boolean => {
    if (blockedDates.some((b) => b.date === dateStr)) return true;
    const active = bookings.filter(
      (b) => b.date === dateStr && b.status !== 'rejected'
    );
    if (active.some((b) => b.timeSlot === 'full')) return true;
    if (slot === 'full') return active.length > 0;
    return active.some((b) => b.timeSlot === slot);
  };

  const statusStyles: Record<DayStatus, string> = {
    past: 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed',
    blocked: 'bg-red-100 text-red-800 border-red-400 hover:bg-red-200',
    booked: 'bg-red-100 text-red-800 border-red-400 hover:bg-red-200',
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-400 hover:bg-yellow-200',
    available: 'bg-green-100 text-green-800 border-green-400 hover:bg-green-200',
  };

  const selectedBlocked = selectedDate
    ? blockedDates.find((b) => b.date === selectedDate)
    : undefined;
  const selectedIsPast = selectedDate ? selectedDate < todayStr : false;
  const selectedMeets3Days = selectedDate
    ? isDateAtLeast3DaysAhead(selectedDate)
    : false;

  const slots: { key: TimeSlot; label: string; price: number }[] = [
    { key: 'full', label: t.calendar.fullDay, price: config.fullDayPrice },
    { key: 'morning', label: t.calendar.morning, price: config.halfDayPrice },
    { key: 'evening', label: t.calendar.evening, price: config.halfDayPrice },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 animate-fadeIn">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-hall-darkGreen">
          {t.calendar.title}
        </h1>
        <div className="mx-auto mt-3 h-1.5 w-24 rounded-full bg-hall-gold" />
        <p className="mt-3 text-gray-600">{t.calendar.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Calendar Card */}
        <div className="lg:col-span-2 rounded-3xl border-2 border-hall-gold/40 bg-white p-5 sm:p-8 shadow-lg">
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-6">
            <button
              type="button"
              onClick={prevMonth}
              className="rounded-xl border border-gray-200 p-2.5 text-hall-darkGreen hover:bg-primary-50 transition"
              aria-label="Previous Month"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-hall-darkGreen">
              {monthNames[currentMonth]} {currentYear}
            </h2>
            <button
              type="button"
              onClick={nextMonth}
              className="rounded-xl border border-gray-200 p-2.5 text-hall-darkGreen hover:bg-primary-50 transition"
              aria-label="Next Month"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-2 mb-2 text-center">
            {dayNames.map((d) => (
              <div
                key={d}
                className="py-2 text-xs sm:text-sm font-bold uppercase tracking-wider text-gray-500"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-12 sm:h-16" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dateStr = getDateStr(day);
              const status = getDayStatus(dateStr);
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedDate;

              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => setSelectedDate(dateStr)}
                  className={cn(
                    'flex h-12 sm:h-16 flex-col items-center justify-center rounded-xl border text-sm sm:text-base font-bold transition-all',
                    statusStyles[status],
                    isToday && 'ring-2 ring-hall-gold ring-offset-1',
                    isSelected && 'ring-2 ring-hall-darkGreen scale-105 shadow-md'
                  )}
                >
                  <span>{day}</span>
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 border-t border-gray-100 pt-5 text-xs sm:text-sm font-medium">
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 rounded border border-green-500 bg-green-100" />
              <span>{t.calendar.available}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 rounded border border-red-500 bg-red-100" />
              <span>{t.calendar.booked}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 rounded border border-yellow-500 bg-yellow-100" />
              <span>{t.calendar.pending}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 rounded border border-gray-300 bg-gray-100" />
              <span>{t.calendar.past}</span>
            </div>
          </div>
        </div>

        {/* Date Detail Panel */}
        <div className="rounded-3xl border-2 border-hall-gold/40 bg-white p-6 shadow-lg h-fit">
          {!selectedDate ? (
            <div className="py-12 text-center space-y-3">
              <CalendarIcon className="mx-auto h-12 w-12 text-hall-gold" />
              <p className="text-sm font-medium text-gray-600">
                {t.calendar.selectDate}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="border-b border-gray-100 pb-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  {t.calendar.slotsFor}
                </p>
                <h3 className="font-display text-2xl font-bold text-hall-darkGreen mt-1">
                  {formatDate(selectedDate)}
                </h3>
              </div>

              {selectedIsPast || selectedBlocked ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-center space-y-2">
                  <XCircle className="mx-auto h-8 w-8 text-red-600" />
                  <p className="font-bold text-red-800">{t.calendar.notAvailable}</p>
                  {selectedBlocked && (
                    <p className="text-xs text-red-700">{selectedBlocked.reason}</p>
                  )}
                </div>
              ) : (
                <>
                  {!selectedMeets3Days && (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-800">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{t.calendar.advanceNoticeError}</span>
                    </div>
                  )}

                  <div className="space-y-3.5">
                    {slots.map((slot) => {
                      const booked = isSlotBooked(selectedDate, slot.key);
                      return (
                        <div
                          key={slot.key}
                          className={cn(
                            'rounded-2xl border p-4 transition',
                            booked
                              ? 'border-red-200 bg-red-50/70'
                              : 'border-green-200 bg-green-50/60'
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-1.5 font-bold text-hall-darkGreen text-sm">
                                <Clock className="h-4 w-4 text-hall-green" />
                                <span>{slot.label}</span>
                              </div>
                              <p className="mt-1 text-lg font-extrabold text-hall-green">
                                {formatCurrency(slot.price)}
                              </p>
                            </div>

                            {booked ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1.5 text-xs font-bold text-red-700">
                                <XCircle className="h-3.5 w-3.5" />
                                {t.calendar.slotBooked}
                              </span>
                            ) : selectedMeets3Days ? (
                              <Link
                                href={`/book?date=${selectedDate}&slot=${slot.key}`}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-hall-green px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-hall-darkGreen transition"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 text-hall-lightGold" />
                                {t.calendar.bookSlot}
                              </Link>
                            ) : (
                              <span className="text-xs font-semibold text-amber-700">
                                3+ Days Req.
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
