'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Theater,
  Volume2,
  Armchair,
  ChefHat,
  UtensilsCrossed,
  Car,
  Zap,
  Wind,
  Sparkles,
  AlertTriangle,
  Building2,
  ArrowRight,
  IndianRupee,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { DEFAULT_HALL_CONFIG, getHallConfig } from '@/lib/storage';
import type { HallConfig } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';

export default function OurHallPage() {
  const { t } = useLanguage();
  const [config, setConfig] = useState<HallConfig>(DEFAULT_HALL_CONFIG);

  useEffect(() => {
    setConfig(getHallConfig());
  }, []);

  const galleryItems = [
    {
      label: t.hall.galleryLabels.mainHall,
      icon: Building2,
      gradient: 'from-hall-darkGreen via-hall-green to-primary-700',
    },
    {
      label: t.hall.galleryLabels.stageArea,
      icon: Theater,
      gradient: 'from-primary-800 via-hall-darkGreen to-gold-600',
    },
    {
      label: t.hall.galleryLabels.diningHall,
      icon: UtensilsCrossed,
      gradient: 'from-hall-green via-primary-700 to-primary-900',
    },
    {
      label: t.hall.galleryLabels.kitchen,
      icon: ChefHat,
      gradient: 'from-primary-900 via-hall-green to-gold-500',
    },
    {
      label: t.hall.galleryLabels.parking,
      icon: Car,
      gradient: 'from-hall-darkGreen via-primary-800 to-hall-green',
    },
    {
      label: t.hall.galleryLabels.entrance,
      icon: Sparkles,
      gradient: 'from-gold-600 via-hall-green to-hall-darkGreen',
    },
  ];

  const facilities = [
    { icon: Theater, ...t.hall.facilitiesList.stage },
    { icon: Volume2, ...t.hall.facilitiesList.sound },
    { icon: Armchair, ...t.hall.facilitiesList.chairs },
    { icon: ChefHat, ...t.hall.facilitiesList.kitchen },
    { icon: UtensilsCrossed, ...t.hall.facilitiesList.dining },
    { icon: Car, ...t.hall.facilitiesList.parking },
    { icon: Zap, ...t.hall.facilitiesList.power },
    { icon: Wind, ...t.hall.facilitiesList.ac },
    { icon: Sparkles, ...t.hall.facilitiesList.decoration },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-16 animate-fadeIn">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-hall-darkGreen">
          {t.hall.title}
        </h1>
        <div className="mx-auto mt-3 h-1.5 w-24 rounded-full bg-hall-gold" />
        <p className="mt-4 text-base sm:text-lg text-gray-600">{t.hall.subtitle}</p>
      </div>

      {/* Photo Gallery (6 Photos) */}
      <section>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-hall-darkGreen mb-6">
          {t.hall.photoGallery}
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {galleryItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="group relative overflow-hidden rounded-2xl border-2 border-hall-gold/40 shadow-md transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
              >
                <div
                  className={`flex h-56 flex-col items-center justify-center bg-gradient-to-br ${item.gradient} p-6 text-white`}
                >
                  <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border border-hall-gold/50 bg-white/10 backdrop-blur-sm transition group-hover:scale-110">
                    <Icon className="h-8 w-8 text-hall-lightGold" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-hall-lightGold text-center">
                    {item.label}
                  </h3>
                  <span className="mt-1 text-xs uppercase tracking-widest text-green-100/75">
                    Harmony Hall • Mandya
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Facilities List */}
      <section>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-hall-darkGreen mb-6">
          {t.hall.facilities}
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {facilities.map((fac, idx) => {
            const Icon = fac.icon;
            return (
              <div
                key={idx}
                className="flex items-start gap-4 rounded-2xl border border-hall-gold/30 bg-white p-5 shadow-sm transition hover:border-hall-gold hover:shadow-md"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-hall-green border border-primary-200">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-bold text-hall-darkGreen">{fac.title}</h3>
                  <p className="mt-1 text-sm text-gray-600 leading-relaxed">{fac.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Price Table */}
      <section>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-hall-darkGreen mb-6">
          {t.hall.priceTable}
        </h2>
        <div className="overflow-hidden rounded-3xl border-2 border-hall-gold/50 bg-white shadow-lg">
          <div className="bg-hall-darkGreen px-6 py-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <IndianRupee className="h-5 w-5 text-hall-gold" />
              <span className="font-display text-lg font-bold text-hall-lightGold">
                Harmony Hall Tariff
              </span>
            </div>
            <span className="text-xs font-medium text-green-200">500 Guests Max</span>
          </div>
          <div className="divide-y divide-gray-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-6 py-5 hover:bg-primary-50/40">
              <div>
                <h3 className="text-lg font-bold text-hall-darkGreen">{t.hall.fullDay}</h3>
                <p className="text-sm text-gray-600">{t.hall.fullDayTime}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-2xl font-extrabold text-hall-green">
                  {formatCurrency(config.fullDayPrice)}
                </span>
                <Link
                  href="/book?slot=full"
                  className="rounded-xl bg-hall-gold px-4 py-2 text-sm font-bold text-hall-darkGreen hover:bg-hall-lightGold transition"
                >
                  {t.home.bookNow}
                </Link>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-6 py-5 hover:bg-primary-50/40">
              <div>
                <h3 className="text-lg font-bold text-hall-darkGreen">{t.hall.halfDayMorning}</h3>
                <p className="text-sm text-gray-600">{t.hall.morningTime}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-2xl font-extrabold text-hall-green">
                  {formatCurrency(config.halfDayPrice)}
                </span>
                <Link
                  href="/book?slot=morning"
                  className="rounded-xl bg-hall-gold px-4 py-2 text-sm font-bold text-hall-darkGreen hover:bg-hall-lightGold transition"
                >
                  {t.home.bookNow}
                </Link>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-6 py-5 hover:bg-primary-50/40">
              <div>
                <h3 className="text-lg font-bold text-hall-darkGreen">{t.hall.halfDayEvening}</h3>
                <p className="text-sm text-gray-600">{t.hall.eveningTime}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-2xl font-extrabold text-hall-green">
                  {formatCurrency(config.halfDayPrice)}
                </span>
                <Link
                  href="/book?slot=evening"
                  className="rounded-xl bg-hall-gold px-4 py-2 text-sm font-bold text-hall-darkGreen hover:bg-hall-lightGold transition"
                >
                  {t.home.bookNow}
                </Link>
              </div>
            </div>
          </div>
          <div className="bg-gold-50 px-6 py-3.5 text-sm font-medium text-gold-600 border-t border-gold-200">
            {t.hall.advanceNote}
          </div>
        </div>
      </section>

      {/* Rules List */}
      <section>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-hall-darkGreen mb-6">
          {t.hall.rules}
        </h2>
        <div className="rounded-2xl border-2 border-amber-200 bg-white p-6 sm:p-8 shadow-sm">
          <ul className="space-y-4">
            {t.hall.rulesList.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-3.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <span className="text-base text-gray-800 font-medium">{rule}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/availability"
              className="inline-flex items-center gap-2 rounded-xl bg-hall-green px-6 py-3.5 text-sm font-bold text-white hover:bg-hall-darkGreen transition"
            >
              <span>{t.home.checkAvailability}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
