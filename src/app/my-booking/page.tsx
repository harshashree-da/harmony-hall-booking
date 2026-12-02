'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  Calendar,
  Clock,
  Download,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { getBookingById } from '@/lib/storage';
import type { Booking } from '@/lib/types';
import {
  cn,
  formatCurrency,
  formatDate,
  getSlotLabel,
  normalizePhone,
} from '@/lib/utils';
import StatusBadge from '@/components/StatusBadge';

function MyBookingContent() {
  const { t, language } = useLanguage();
  const searchParams = useSearchParams();
  const receiptRef = useRef<HTMLDivElement>(null);

  const [phone, setPhone] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [searched, setSearched] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const runSearch = (targetId: string, targetPhone: string) => {
    const found = getBookingById(targetId);
    setSearched(true);
    if (
      found &&
      normalizePhone(found.phone) === normalizePhone(targetPhone)
    ) {
      setBooking(found);
    } else {
      setBooking(null);
    }
  };

  useEffect(() => {
    const qId = searchParams.get('bookingId');
    const qPhone = searchParams.get('phone');
    if (qId && qPhone) {
      setBookingId(qId);
      setPhone(qPhone);
      runSearch(qId, qPhone);
    }
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(bookingId, phone);
  };

  const handleDownloadReceipt = async () => {
    if (!booking || !receiptRef.current) return;
    setDownloading(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');
      const canvas = await html2canvas(receiptRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const width = pdf.internal.pageSize.getWidth();
      const height = (canvas.height * width) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 10, width, height);
      pdf.save(`${booking.bookingId}-receipt.pdf`);
    } catch {
      window.print();
    } finally {
      setDownloading(false);
    }
  };

  const getStepIndex = (status: Booking['status']) => {
    switch (status) {
      case 'pending':
        return 1;
      case 'payment_verifying':
        return 2;
      case 'confirmed':
        return 4;
      case 'rejected':
      default:
        return 0;
    }
  };

  const steps = [
    t.myBooking.steps.booked,
    t.myBooking.steps.payment,
    t.myBooking.steps.verification,
    t.myBooking.steps.confirmed,
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 animate-fadeIn space-y-10">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-hall-darkGreen">
          {t.myBooking.title}
        </h1>
        <div className="mx-auto mt-3 h-1.5 w-24 rounded-full bg-hall-gold" />
        <p className="mt-3 text-gray-600">{t.myBooking.subtitle}</p>
      </div>

      {/* Search Form */}
      <form
        onSubmit={handleSubmit}
        className="no-print rounded-3xl border-2 border-hall-gold/40 bg-white p-6 sm:p-8 shadow-lg"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-end">
          <div>
            <label className="block text-sm font-semibold text-hall-darkGreen mb-1.5">
              {t.myBooking.enterPhone}
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 9845123456"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-hall-green focus:outline-none focus:ring-2 focus:ring-hall-green/20"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-hall-darkGreen mb-1.5">
              {t.myBooking.enterBookingId}
            </label>
            <input
              type="text"
              required
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
              placeholder="e.g. HH-1001"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm uppercase focus:border-hall-green focus:outline-none focus:ring-2 focus:ring-hall-green/20"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-hall-green px-6 py-3.5 text-sm font-bold text-white shadow-md hover:bg-hall-darkGreen transition"
          >
            <Search className="h-4 w-4 text-hall-lightGold" />
            <span>{t.myBooking.search}</span>
          </button>
        </div>
        <p className="mt-3 text-xs text-gray-500">
          Demo hint: Try Phone <span className="font-mono font-semibold">9845123456</span> &amp; ID{' '}
          <span className="font-mono font-semibold">HH-1001</span>
        </p>
      </form>

      {/* Result */}
      {searched && !booking && (
        <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm space-y-2">
          <AlertCircle className="mx-auto h-10 w-10 text-red-500" />
          <p className="font-bold text-red-800">{t.myBooking.notFound}</p>
          <p className="text-sm text-gray-600">{t.myBooking.tryAgain}</p>
        </div>
      )}

      {booking && (
        <div className="space-y-6">
          {/* Progress Timeline */}
          {booking.status !== 'rejected' && (
            <div className="no-print rounded-3xl border border-hall-gold/30 bg-white p-6 shadow-sm">
              <div className="grid grid-cols-4 gap-2">
                {steps.map((label, idx) => {
                  const activeIdx = getStepIndex(booking.status);
                  const completed = idx < activeIdx;
                  return (
                    <div key={label} className="flex flex-col items-center text-center">
                      <div
                        className={cn(
                          'flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold transition',
                          completed
                            ? 'border-hall-green bg-hall-green text-white'
                            : 'border-gray-300 bg-gray-50 text-gray-400'
                        )}
                      >
                        {completed ? <CheckCircle2 className="h-5 w-5" /> : idx + 1}
                      </div>
                      <span
                        className={cn(
                          'mt-2 text-xs font-semibold',
                          completed ? 'text-hall-darkGreen' : 'text-gray-400'
                        )}
                      >
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Receipt / Details Card */}
          <div
            ref={receiptRef}
            className="rounded-3xl border-2 border-hall-gold bg-white p-6 sm:p-10 shadow-xl space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-hall-gold">
                  🏛️ Harmony Hall • Mandya
                </p>
                <h2 className="mt-1 font-display text-3xl font-extrabold text-hall-darkGreen">
                  {booking.bookingId}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {booking.fullName} • {booking.phone}
                </p>
              </div>
              <StatusBadge status={booking.status} className="text-sm px-4 py-1.5" />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 text-sm">
              <div className="rounded-2xl bg-primary-50/50 p-4 space-y-2 border border-primary-100">
                <div className="flex items-center gap-2 text-hall-green font-bold">
                  <Sparkles className="h-4 w-4 text-hall-gold" />
                  <span>{t.eventTypes[booking.eventType]}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <Calendar className="h-4 w-4 text-hall-green" />
                  <span>
                    {t.myBooking.eventDate}: <strong>{formatDate(booking.date)}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <Clock className="h-4 w-4 text-hall-green" />
                  <span>{getSlotLabel(booking.timeSlot, language)}</span>
                </div>
              </div>

              <div className="rounded-2xl bg-gold-50/60 p-4 space-y-2 border border-gold-200">
                <div className="flex justify-between">
                  <span className="text-gray-600">{t.myBooking.amount}</span>
                  <span className="font-bold text-gray-900">
                    {formatCurrency(booking.totalAmount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{t.myBooking.advancePaid}</span>
                  <span className="font-bold text-green-700">
                    {formatCurrency(booking.advancePaid)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-gold-200 pt-2">
                  <span className="font-semibold text-hall-darkGreen">
                    {t.myBooking.balance}
                  </span>
                  <span className="font-extrabold text-hall-darkGreen">
                    {formatCurrency(booking.balanceDue)}
                  </span>
                </div>
              </div>
            </div>

            {booking.utrNumber && (
              <div className="text-xs text-gray-600">
                <span className="font-semibold">{t.myBooking.utrNumber}:</span>{' '}
                <span className="font-mono">{booking.utrNumber}</span>
              </div>
            )}

            {booking.adminNotes && (
              <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 text-sm text-gray-700">
                <span className="font-semibold text-hall-darkGreen">
                  {t.myBooking.adminNotes}:{' '}
                </span>
                {booking.adminNotes}
              </div>
            )}

            {booking.status === 'confirmed' && (
              <div className="pt-2 flex items-center justify-between border-t border-gray-100">
                <span className="inline-block rounded-lg border-2 border-green-600 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-green-700">
                  CONFIRMED RECEIPT
                </span>
                <button
                  type="button"
                  onClick={handleDownloadReceipt}
                  disabled={downloading}
                  className="no-print inline-flex items-center gap-2 rounded-xl bg-hall-gold px-6 py-3 text-sm font-bold text-hall-darkGreen shadow-md hover:bg-hall-lightGold transition disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  <span>{t.myBooking.downloadReceipt}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function MyBookingPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-hall-darkGreen font-medium">
          Loading...
        </div>
      }
    >
      <MyBookingContent />
    </Suspense>
  );
}
