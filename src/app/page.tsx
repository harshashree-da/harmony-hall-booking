'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  IndianRupee,
  Calendar,
  Sparkles,
  ArrowRight,
  Clock,
  MapPin,
  CheckCircle2,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { getBookings } from '@/lib/storage';
import type { Booking } from '@/lib/types';
import { formatDate, getSlotLabel, toISODateString } from '@/lib/utils';

export default function HomePage() {
  const { t, language } = useLanguage();
  const [upcomingEvents, setUpcomingEvents] = useState<Booking[]>([]);

  useEffect(() => {
    const today = toISODateString(new Date());
    const confirmed = getBookings()
      .filter((b) => b.status === 'confirmed' && b.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 3);
    setUpcomingEvents(confirmed);
  }, []);

  return (
    <div className="animate-fadeIn">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-hall-darkGreen via-hall-green to-primary-900 text-white">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#d4a017_1.5px,transparent_1.5px)] [background-size:28px_28px]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            {/* Left Content */}
            <div className="space-y-6 animate-slideUp">
              <div className="inline-flex items-center gap-2 rounded-full border border-hall-gold/40 bg-white/10 px-4 py-1.5 text-sm font-medium text-hall-lightGold backdrop-blur-sm">
                <MapPin className="h-4 w-4 text-hall-gold" />
                <span>{t.home.badge}</span>
              </div>

              <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-5xl">
                <span className="text-hall-lightGold">Harmony Hall</span>
                <span className="block mt-2 text-2xl sm:text-3xl lg:text-4xl font-semibold text-green-50">
                  {t.home.heroTitle.replace('Harmony Hall - ', '').replace('ಹಾರ್ಮನಿ ಹಾಲ್ - ', '')}
                </span>
              </h1>

              <p className="max-w-xl text-base sm:text-lg leading-relaxed text-green-100/90">
                {t.home.heroSubtitle}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <Link
                  href="/book"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-hall-gold px-7 py-4 text-base font-bold text-hall-darkGreen shadow-lg shadow-black/20 transition hover:bg-hall-lightGold hover:-translate-y-0.5"
                >
                  <span>{t.home.bookNow}</span>
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/availability"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-hall-gold/60 bg-white/10 px-7 py-4 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 hover:-translate-y-0.5"
                >
                  <Calendar className="h-5 w-5 text-hall-lightGold" />
                  <span>{t.home.checkAvailability}</span>
                </Link>
              </div>
            </div>

            {/* Right Hall Visual Card */}
            <div className="relative">
              <div className="relative overflow-hidden rounded-3xl border-2 border-hall-gold/50 bg-gradient-to-br from-primary-800 via-hall-green to-primary-700 p-8 sm:p-10 shadow-2xl">
                <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-hall-gold/20 blur-2xl" />
                <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-hall-gold/15 blur-2xl" />

                <div className="relative flex flex-col items-center justify-center text-center py-8 sm:py-12 space-y-4">
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-hall-gold/50 bg-hall-darkGreen/60 text-5xl shadow-lg">
                    🏛️
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-hall-lightGold">
                    Harmony Hall, Mandya
                  </h2>
                  <p className="text-sm text-green-100/85 max-w-xs">
                    Grand Stage • 500 Seating • AC & Power Backup • 100+ Vehicle Parking
                  </p>
                  <div className="pt-2 flex flex-wrap justify-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-hall-lightGold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Weddings
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-hall-lightGold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Receptions
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-hall-lightGold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Cultural Events
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Highlight Cards */}
      <section className="mx-auto -mt-8 max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Card 1 */}
          <div className="group rounded-2xl border-2 border-hall-gold/40 bg-white p-7 shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:border-hall-gold hover:shadow-xl">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary-50 text-hall-green border border-primary-200 group-hover:bg-hall-green group-hover:text-hall-lightGold transition">
              <Users className="h-7 w-7" />
            </div>
            <h3 className="font-display text-xl font-bold text-hall-darkGreen">
              {t.home.capacityTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              {t.home.capacityDesc}
            </p>
          </div>

          {/* Card 2 */}
          <div className="group rounded-2xl border-2 border-hall-gold/40 bg-white p-7 shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:border-hall-gold hover:shadow-xl">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-gold-50 text-gold-600 border border-gold-200 group-hover:bg-hall-gold group-hover:text-hall-darkGreen transition">
              <IndianRupee className="h-7 w-7" />
            </div>
            <h3 className="font-display text-xl font-bold text-hall-darkGreen">
              {t.home.priceTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              {t.home.priceDesc}
            </p>
          </div>

          {/* Card 3 */}
          <div className="group rounded-2xl border-2 border-hall-gold/40 bg-white p-7 shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:border-hall-gold hover:shadow-xl">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary-50 text-hall-green border border-primary-200 group-hover:bg-hall-green group-hover:text-hall-lightGold transition">
              <Calendar className="h-7 w-7" />
            </div>
            <h3 className="font-display text-xl font-bold text-hall-darkGreen">
              {t.home.easyBookingTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              {t.home.easyBookingDesc}
            </p>
          </div>
        </div>
      </section>

      {/* Upcoming Events Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-100 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-600">
            <Sparkles className="h-3.5 w-3.5" />
            Harmony Hall
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-hall-darkGreen sm:text-4xl">
            {t.home.upcomingEvents}
          </h2>
          <p className="mt-2 text-gray-600">{t.home.upcomingSubtitle}</p>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="rounded-2xl border border-hall-gold/30 bg-white p-10 text-center shadow-sm">
            <Calendar className="mx-auto h-12 w-12 text-hall-gold mb-3" />
            <p className="text-lg font-medium text-hall-darkGreen">{t.home.noUpcoming}</p>
            <Link
              href="/availability"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-hall-green px-6 py-3 text-sm font-semibold text-white hover:bg-hall-darkGreen transition"
            >
              {t.home.checkAvailability}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {upcomingEvents.map((ev) => (
              <div
                key={ev.id}
                className="rounded-2xl border border-hall-gold/40 bg-white p-6 shadow-md transition hover:shadow-lg"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-hall-green border border-primary-200">
                    <Sparkles className="h-3.5 w-3.5 text-hall-gold" />
                    {t.eventTypes[ev.eventType]}
                  </span>
                  <span className="text-xs font-semibold text-green-700 bg-green-100 px-2.5 py-1 rounded-full">
                    {t.statuses.confirmed}
                  </span>
                </div>
                <div className="space-y-2 text-sm text-gray-700">
                  <div className="flex items-center gap-2 font-semibold text-base text-hall-darkGreen">
                    <Calendar className="h-4 w-4 text-hall-gold" />
                    <span>{formatDate(ev.date)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="h-4 w-4 text-hall-green" />
                    <span>{getSlotLabel(ev.timeSlot, language)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Call to Action */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-hall-darkGreen to-hall-green p-8 sm:p-12 text-center text-white shadow-xl border border-hall-gold/40">
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-hall-lightGold">
            {t.home.ctaTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-green-100/90 text-sm sm:text-base">
            {t.home.ctaDesc}
          </p>
          <div className="mt-7 flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/book"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-hall-gold px-8 py-4 text-base font-bold text-hall-darkGreen shadow-lg hover:bg-hall-lightGold transition"
            >
              <span>{t.home.bookNow}</span>
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/our-hall"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-8 py-4 text-base font-semibold text-white hover:bg-white/20 transition"
            >
              {t.home.viewGallery}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
