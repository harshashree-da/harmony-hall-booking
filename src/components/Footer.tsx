'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="no-print mt-auto border-t-4 border-hall-gold bg-hall-darkGreen text-green-100">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* Column 1: About */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <span className="text-2xl">🏛️</span>
              <h3 className="font-display text-2xl font-bold text-hall-lightGold">
                Harmony Hall
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-green-200/90">
              {t.home.heroSubtitle}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-hall-green/80 border border-hall-gold/30 px-3.5 py-1 text-xs font-medium text-hall-lightGold">
              <Clock className="h-3.5 w-3.5" />
              <span>8:00 AM – 10:00 PM</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-hall-gold">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-hall-lightGold transition">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link href="/our-hall" className="hover:text-hall-lightGold transition">
                  {t.nav.ourHall}
                </Link>
              </li>
              <li>
                <Link href="/availability" className="hover:text-hall-lightGold transition">
                  {t.nav.availability}
                </Link>
              </li>
              <li>
                <Link href="/book" className="hover:text-hall-lightGold transition">
                  {t.nav.bookNow}
                </Link>
              </li>
              <li>
                <Link href="/my-booking" className="hover:text-hall-lightGold transition">
                  {t.nav.myBooking}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-hall-lightGold transition">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact Info */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-hall-gold">
              {t.nav.contact}
            </h4>
            <ul className="space-y-3 text-sm text-green-200/90">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-hall-gold" />
                <span>Harmony Hall, Mandya, Karnataka - 571401</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-hall-gold" />
                <a href="tel:+919845067890" className="hover:text-hall-lightGold">
                  +91 98450 67890
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-hall-gold" />
                <a href="mailto:bookings@harmonyhall.com" className="hover:text-hall-lightGold">
                  bookings@harmonyhall.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-green-200/70">
          <p>© {new Date().getFullYear()} Harmony Hall, Mandya. All rights reserved.</p>
          <Link href="/admin" className="hover:text-hall-lightGold transition">
            {t.nav.admin} Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
