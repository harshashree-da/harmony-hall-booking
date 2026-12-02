'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  QrCode,
  Copy,
  Check,
  ShieldCheck,
  Upload,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import {
  DEFAULT_HALL_CONFIG,
  getBookingById,
  getHallConfig,
  updateBooking,
} from '@/lib/storage';
import type { Booking, HallConfig } from '@/lib/types';
import { ADVANCE_AMOUNT, formatCurrency, formatDate, getSlotLabel } from '@/lib/utils';

function PaymentContent() {
  const { t, language } = useLanguage();
  const searchParams = useSearchParams();
  const bookingIdParam = searchParams.get('bookingId') ?? '';

  const [booking, setBooking] = useState<Booking | null>(null);
  const [config, setConfig] = useState<HallConfig>(DEFAULT_HALL_CONFIG);
  const [loaded, setLoaded] = useState(false);

  const [copied, setCopied] = useState(false);
  const [showUtrForm, setShowUtrForm] = useState(false);
  const [utrNumber, setUtrNumber] = useState('');
  const [screenshot, setScreenshot] = useState<string | undefined>(undefined);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setConfig(getHallConfig());
    if (bookingIdParam) {
      const found = getBookingById(bookingIdParam);
      setBooking(found);
      if (found?.status === 'payment_verifying' || found?.status === 'confirmed') {
        setSubmitted(true);
      }
    }
    setLoaded(true);
  }, [bookingIdParam]);

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(config.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setScreenshot(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking || !utrNumber.trim()) return;

    const updated = updateBooking(booking.bookingId, {
      utrNumber: utrNumber.trim(),
      paymentScreenshot: screenshot,
      advancePaid: ADVANCE_AMOUNT,
      balanceDue: Math.max(0, booking.totalAmount - ADVANCE_AMOUNT),
      status: 'payment_verifying',
    });

    if (updated) {
      setBooking(updated);
      setSubmitted(true);
    }
  };

  if (!loaded) {
    return (
      <div className="py-20 text-center text-hall-darkGreen font-medium">
        {t.common.loading}
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
        <h1 className="font-display text-2xl font-bold text-hall-darkGreen">
          {t.payment.notFound}
        </h1>
        <Link
          href="/book"
          className="inline-flex items-center gap-2 rounded-xl bg-hall-green px-6 py-3 text-sm font-bold text-white"
        >
          {t.nav.bookNow}
        </Link>
      </div>
    );
  }

  const balanceOnEventDay = Math.max(0, booking.totalAmount - ADVANCE_AMOUNT);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 animate-fadeIn space-y-8">
      <div className="text-center">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-hall-darkGreen">
          {t.payment.title}
        </h1>
        <div className="mx-auto mt-3 h-1.5 w-24 rounded-full bg-hall-gold" />
        <p className="mt-3 text-gray-600">{t.payment.subtitle}</p>
      </div>

      {submitted ? (
        <div className="rounded-3xl border-2 border-green-400 bg-white p-8 sm:p-10 text-center shadow-xl space-y-5">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-700">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-hall-darkGreen">
            {t.payment.paymentPendingTitle}
          </h2>
          <p className="mx-auto max-w-lg text-gray-600">
            {t.payment.paymentPendingDesc}
          </p>
          <div className="inline-block rounded-2xl border-2 border-hall-gold bg-gold-50 px-8 py-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              {t.payment.bookingId}
            </p>
            <p className="text-3xl font-extrabold text-hall-darkGreen mt-1">
              {booking.bookingId}
            </p>
          </div>
          <div className="pt-2">
            <Link
              href={`/my-booking?bookingId=${encodeURIComponent(booking.bookingId)}&phone=${encodeURIComponent(booking.phone)}`}
              className="inline-flex items-center gap-2 rounded-xl bg-hall-green px-8 py-4 text-base font-bold text-white shadow-md hover:bg-hall-darkGreen transition"
            >
              <span>{t.payment.trackBooking}</span>
              <ArrowRight className="h-5 w-5 text-hall-lightGold" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {/* Summary Card */}
          <div className="rounded-3xl border-2 border-hall-gold/50 bg-white p-6 sm:p-8 shadow-lg space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase text-gray-500">
                  {t.payment.bookingId}
                </p>
                <p className="text-2xl font-extrabold text-hall-darkGreen">
                  {booking.bookingId}
                </p>
              </div>
              <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-hall-green border border-primary-200">
                {t.eventTypes[booking.eventType]}
              </span>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">{t.myBooking.eventDate}</span>
                <span className="font-semibold text-gray-900">
                  {formatDate(booking.date)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t.myBooking.slot}</span>
                <span className="font-semibold text-gray-900 text-right">
                  {getSlotLabel(booking.timeSlot, language)}
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-100 pt-3">
                <span className="text-gray-600">{t.payment.totalAmount}</span>
                <span className="font-bold text-gray-900">
                  {formatCurrency(booking.totalAmount)}
                </span>
              </div>
              <div className="flex justify-between rounded-xl bg-green-50 p-3.5 border border-green-200">
                <span className="font-bold text-hall-green">
                  {t.payment.advanceToPay}
                </span>
                <span className="text-xl font-extrabold text-hall-green">
                  {formatCurrency(ADVANCE_AMOUNT)}
                </span>
              </div>
              <div className="flex justify-between text-gray-600 pt-1">
                <span>{t.payment.balanceOnEventDay}</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(balanceOnEventDay)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-primary-50/70 p-3 text-xs text-hall-darkGreen">
              <ShieldCheck className="h-4 w-4 text-hall-green shrink-0" />
              <span>100% Secure UPI Payment Verification by Harmony Hall Admin</span>
            </div>
          </div>

          {/* UPI & Confirmation Card */}
          <div className="rounded-3xl border-2 border-hall-gold/50 bg-white p-6 sm:p-8 shadow-lg space-y-6">
            <div className="text-center space-y-3">
              <div className="mx-auto flex h-44 w-44 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-hall-gold bg-gold-50/50 p-4">
                <QrCode className="h-24 w-24 text-hall-darkGreen" />
                <span className="mt-2 text-xs font-bold text-hall-darkGreen">
                  {t.payment.scanQr}
                </span>
              </div>
              <p className="text-xs font-medium text-gray-500">{t.payment.upiApps}</p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase text-gray-500">
                  {t.payment.upiIdLabel}
                </p>
                <p className="font-mono text-sm font-bold text-hall-darkGreen">
                  {config.upiId}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-green-600" />
                    <span>{t.payment.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>{t.payment.copyUpi}</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              {t.payment.instructions}
            </p>

            {!showUtrForm ? (
              <button
                type="button"
                onClick={() => setShowUtrForm(true)}
                className="w-full rounded-xl bg-hall-gold px-6 py-4 text-base font-bold text-hall-darkGreen shadow-md hover:bg-hall-lightGold transition"
              >
                {t.payment.iHavePaid}
              </button>
            ) : (
              <form onSubmit={handleConfirmPayment} className="space-y-4 border-t border-gray-100 pt-4 animate-fadeIn">
                <div>
                  <label className="block text-sm font-semibold text-hall-darkGreen mb-1.5">
                    {t.payment.enterUTR} *
                  </label>
                  <input
                    type="text"
                    required
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value)}
                    placeholder={t.payment.utrPlaceholder}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-hall-green focus:outline-none focus:ring-2 focus:ring-hall-green/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-hall-darkGreen mb-1.5">
                    {t.payment.uploadScreenshot}
                  </label>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-600 hover:bg-gray-50">
                    <Upload className="h-4 w-4 text-hall-green" />
                    <span>{screenshot ? 'Screenshot Attached ✓' : 'Choose Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-hall-green px-6 py-4 text-base font-bold text-white shadow-md hover:bg-hall-darkGreen transition"
                >
                  {t.payment.confirmPayment}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-hall-darkGreen font-medium">
          Loading payment details...
        </div>
      }
    >
      <PaymentContent />
    </Suspense>
  );
}
