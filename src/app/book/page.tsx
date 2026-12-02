'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Calendar,
  Clock,
  Users,
  Sparkles,
  IndianRupee,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import {
  addBooking,
  DEFAULT_HALL_CONFIG,
  getHallConfig,
  getNextBookingId,
  isDateAvailable,
} from '@/lib/storage';
import type { EventType, ExtraNeeds, HallConfig, TimeSlot } from '@/lib/types';
import {
  ADVANCE_AMOUNT,
  calculateBookingTotal,
  EXTRA_SERVICE_PRICES,
  formatCurrency,
  getSlotPrice,
  isDateAtLeast3DaysAhead,
  normalizePhone,
} from '@/lib/utils';

function BookingFormContent() {
  const { t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [config, setConfig] = useState<HallConfig>(DEFAULT_HALL_CONFIG);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [eventType, setEventType] = useState<EventType>('wedding');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState<TimeSlot>('full');
  const [expectedGuests, setExpectedGuests] = useState(250);
  const [extraNeeds, setExtraNeeds] = useState<ExtraNeeds>({
    decoration: false,
    sound: false,
    kitchen: false,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    setConfig(getHallConfig());
    const qDate = searchParams.get('date');
    const qSlot = searchParams.get('slot');
    if (qDate) setDate(qDate);
    if (qSlot === 'full' || qSlot === 'morning' || qSlot === 'evening') {
      setTimeSlot(qSlot);
    }
  }, [searchParams]);

  const baseRent = getSlotPrice(timeSlot, config);
  const totalAmount = calculateBookingTotal(timeSlot, extraNeeds, config);
  const extrasTotal = totalAmount - baseRent;
  const balanceOnEventDay = Math.max(0, totalAmount - ADVANCE_AMOUNT);

  const handleExtraToggle = (key: keyof ExtraNeeds) => {
    setExtraNeeds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanPhone = normalizePhone(phone);
    if (cleanPhone.length !== 10) {
      setError(t.booking.invalidPhone);
      return;
    }

    if (!isDateAtLeast3DaysAhead(date)) {
      setError(t.booking.dateTooSoon);
      return;
    }

    if (expectedGuests < 1 || expectedGuests > 500) {
      setError(t.booking.invalidGuests);
      return;
    }

    if (!isDateAvailable(date, timeSlot)) {
      setError(t.booking.slotUnavailable);
      return;
    }

    const bookingId = getNextBookingId();
    addBooking({
      bookingId,
      fullName,
      phone: cleanPhone,
      email,
      eventType,
      date,
      timeSlot,
      expectedGuests,
      extraNeeds,
      totalAmount,
      advancePaid: 0,
      balanceDue: totalAmount,
      status: 'pending',
    });

    router.push(`/payment?bookingId=${encodeURIComponent(bookingId)}`);
  };

  const eventOptions: { value: EventType; label: string }[] = [
    { value: 'wedding', label: t.eventTypes.wedding },
    { value: 'engagement', label: t.eventTypes.engagement },
    { value: 'birthday', label: t.eventTypes.birthday },
    { value: 'meeting', label: t.eventTypes.meeting },
    { value: 'cultural', label: t.eventTypes.cultural },
    { value: 'other', label: t.eventTypes.other },
  ];

  const slotOptions: { value: TimeSlot; label: string; price: number }[] = [
    { value: 'full', label: t.calendar.fullDay, price: config.fullDayPrice },
    { value: 'morning', label: t.calendar.morning, price: config.halfDayPrice },
    { value: 'evening', label: t.calendar.evening, price: config.halfDayPrice },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 animate-fadeIn">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-hall-darkGreen">
          {t.booking.title}
        </h1>
        <div className="mx-auto mt-3 h-1.5 w-24 rounded-full bg-hall-gold" />
        <p className="mt-3 text-gray-600">{t.booking.subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left: Form Inputs */}
        <div className="lg:col-span-2 space-y-6 rounded-3xl border-2 border-hall-gold/40 bg-white p-6 sm:p-8 shadow-lg">
          {error && (
            <div className="flex items-center gap-2.5 rounded-xl border border-red-300 bg-red-50 p-4 text-sm font-semibold text-red-700">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-hall-darkGreen mb-1.5">
                {t.booking.fullName} *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Rajesh Kumar"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-hall-green focus:outline-none focus:ring-2 focus:ring-hall-green/20"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-hall-darkGreen mb-1.5">
                {t.booking.phone} *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-hall-green focus:outline-none focus:ring-2 focus:ring-hall-green/20"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-hall-darkGreen mb-1.5">
                {t.booking.email} *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-hall-green focus:outline-none focus:ring-2 focus:ring-hall-green/20"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-hall-darkGreen mb-1.5">
                {t.booking.eventType} *
              </label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value as EventType)}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm focus:border-hall-green focus:outline-none focus:ring-2 focus:ring-hall-green/20"
              >
                {eventOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-hall-darkGreen mb-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-hall-gold" />
                  {t.booking.date} *
                </span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-hall-green focus:outline-none focus:ring-2 focus:ring-hall-green/20"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-hall-darkGreen mb-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-hall-gold" />
                  {t.booking.expectedGuests} *
                </span>
              </label>
              <input
                type="number"
                required
                min={1}
                max={500}
                value={expectedGuests}
                onChange={(e) => setExpectedGuests(Number(e.target.value))}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-hall-green focus:outline-none focus:ring-2 focus:ring-hall-green/20"
              />
            </div>
          </div>

          {/* Time Slot Selection */}
          <div>
            <label className="block text-sm font-semibold text-hall-darkGreen mb-2.5">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-hall-gold" />
                {t.booking.timeSlot} *
              </span>
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {slotOptions.map((opt) => (
                <label
                  key={opt.value}
                  className={`cursor-pointer rounded-2xl border-2 p-4 transition ${
                    timeSlot === opt.value
                      ? 'border-hall-green bg-primary-50 shadow-sm'
                      : 'border-gray-200 hover:border-hall-gold/60'
                  }`}
                >
                  <input
                    type="radio"
                    name="timeSlot"
                    value={opt.value}
                    checked={timeSlot === opt.value}
                    onChange={() => setTimeSlot(opt.value)}
                    className="sr-only"
                  />
                  <div className="text-sm font-bold text-hall-darkGreen">{opt.label}</div>
                  <div className="mt-1 text-base font-extrabold text-hall-green">
                    {formatCurrency(opt.price)}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Extra Needs */}
          <div>
            <label className="block text-sm font-semibold text-hall-darkGreen mb-2.5">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-hall-gold" />
                {t.booking.extraNeeds}
              </span>
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-3.5 hover:bg-primary-50/40">
                <input
                  type="checkbox"
                  checked={extraNeeds.decoration}
                  onChange={() => handleExtraToggle('decoration')}
                  className="h-4 w-4 accent-hall-green"
                />
                <span className="text-sm font-medium text-gray-800">
                  {t.booking.decoration}
                </span>
              </label>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-3.5 hover:bg-primary-50/40">
                <input
                  type="checkbox"
                  checked={extraNeeds.sound}
                  onChange={() => handleExtraToggle('sound')}
                  className="h-4 w-4 accent-hall-green"
                />
                <span className="text-sm font-medium text-gray-800">
                  {t.booking.sound}
                </span>
              </label>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-3.5 hover:bg-primary-50/40">
                <input
                  type="checkbox"
                  checked={extraNeeds.kitchen}
                  onChange={() => handleExtraToggle('kitchen')}
                  className="h-4 w-4 accent-hall-green"
                />
                <span className="text-sm font-medium text-gray-800">
                  {t.booking.kitchen}
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Auto Price Summary */}
        <div className="rounded-3xl border-2 border-hall-gold bg-white p-6 sm:p-8 shadow-lg h-fit sticky top-24">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-4 mb-5">
            <IndianRupee className="h-5 w-5 text-hall-gold" />
            <h2 className="font-display text-xl font-bold text-hall-darkGreen">
              {t.booking.priceSummary}
            </h2>
          </div>

          <div className="space-y-3.5 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>{t.booking.baseRent}</span>
              <span className="font-semibold text-gray-900">
                {formatCurrency(baseRent)}
              </span>
            </div>

            {extrasTotal > 0 && (
              <div className="flex justify-between text-gray-600">
                <span>{t.booking.extrasTotal}</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(extrasTotal)}
                </span>
              </div>
            )}

            {extraNeeds.decoration && (
              <div className="flex justify-between text-xs text-gray-500 pl-2">
                <span>• Decoration</span>
                <span>{formatCurrency(EXTRA_SERVICE_PRICES.decoration)}</span>
              </div>
            )}
            {extraNeeds.sound && (
              <div className="flex justify-between text-xs text-gray-500 pl-2">
                <span>• Sound System</span>
                <span>{formatCurrency(EXTRA_SERVICE_PRICES.sound)}</span>
              </div>
            )}
            {extraNeeds.kitchen && (
              <div className="flex justify-between text-xs text-gray-500 pl-2">
                <span>• Kitchen</span>
                <span>{formatCurrency(EXTRA_SERVICE_PRICES.kitchen)}</span>
              </div>
            )}

            <div className="border-t border-gray-200 pt-3.5 flex justify-between text-base font-bold text-hall-darkGreen">
              <span>{t.booking.totalAmount}</span>
              <span className="text-xl text-hall-green">
                {formatCurrency(totalAmount)}
              </span>
            </div>

            <div className="rounded-2xl bg-gold-50 border border-gold-200 p-4 space-y-2 mt-4">
              <div className="flex justify-between text-sm font-bold text-gold-600">
                <span>{t.booking.advanceNow}</span>
                <span>{formatCurrency(ADVANCE_AMOUNT)}</span>
              </div>
              <div className="flex justify-between text-xs font-medium text-gray-600">
                <span>{t.booking.balanceLater}</span>
                <span>{formatCurrency(balanceOnEventDay)}</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-hall-green px-6 py-4 text-base font-bold text-white shadow-md hover:bg-hall-darkGreen transition"
          >
            <span>{t.booking.submit}</span>
            <ArrowRight className="h-5 w-5 text-hall-lightGold" />
          </button>
        </div>
      </form>
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-hall-darkGreen font-medium">
          Loading booking form...
        </div>
      }
    >
      <BookingFormContent />
    </Suspense>
  );
}
