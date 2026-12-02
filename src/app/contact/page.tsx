'use client';

import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Clock,
  Navigation,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export default function ContactPage() {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const existing = JSON.parse(
        window.localStorage.getItem('harmony_hall_inquiries') ?? '[]'
      );
      existing.unshift({
        id: Date.now(),
        name,
        phone,
        message,
        createdAt: new Date().toISOString(),
      });
      window.localStorage.setItem(
        'harmony_hall_inquiries',
        JSON.stringify(existing)
      );
    } catch {
      // ignore
    }
    setSent(true);
    setName('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 animate-fadeIn space-y-12">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-hall-darkGreen">
          {t.contact.title}
        </h1>
        <div className="mx-auto mt-3 h-1.5 w-24 rounded-full bg-hall-gold" />
        <p className="mt-3 text-gray-600">{t.contact.subtitle}</p>
      </div>

      {/* Contact Info Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border-2 border-hall-gold/30 bg-white p-6 shadow-sm">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-hall-green">
            <MapPin className="h-6 w-6" />
          </div>
          <h3 className="font-bold text-hall-darkGreen">{t.contact.addressTitle}</h3>
          <p className="mt-2 text-sm font-semibold text-gray-800">
            {t.contact.addressLine1}
          </p>
          <p className="text-sm text-gray-600">{t.contact.addressLine2}</p>
          <p className="text-xs text-gray-500 mt-1">{t.contact.addressLandmark}</p>
        </div>

        <div className="rounded-2xl border-2 border-hall-gold/30 bg-white p-6 shadow-sm">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-hall-green">
            <Phone className="h-6 w-6" />
          </div>
          <h3 className="font-bold text-hall-darkGreen">{t.contact.phoneTitle}</h3>
          <a
            href="tel:+919845067890"
            className="mt-2 inline-block text-base font-bold text-hall-green hover:underline"
          >
            +91 98450 67890
          </a>
          <p className="text-xs text-gray-500 mt-1">Call for bookings &amp; visits</p>
        </div>

        <div className="rounded-2xl border-2 border-hall-gold/30 bg-white p-6 shadow-sm">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-hall-green">
            <Mail className="h-6 w-6" />
          </div>
          <h3 className="font-bold text-hall-darkGreen">{t.contact.emailTitle}</h3>
          <a
            href="mailto:bookings@harmonyhall.com"
            className="mt-2 inline-block text-sm font-bold text-hall-green hover:underline break-all"
          >
            bookings@harmonyhall.com
          </a>
        </div>

        <div className="rounded-2xl border-2 border-hall-gold/30 bg-white p-6 shadow-sm">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gold-50 text-gold-600">
            <Clock className="h-6 w-6" />
          </div>
          <h3 className="font-bold text-hall-darkGreen">{t.contact.hoursTitle}</h3>
          <p className="mt-2 text-sm font-medium text-gray-700">
            {t.contact.hoursValue}
          </p>
        </div>
      </div>

      {/* WhatsApp CTA */}
      <div className="flex justify-center">
        <a
          href="https://wa.me/919845067890?text=Hello%20Harmony%20Hall%20Mandya%2C%20I%20would%20like%20to%20inquire%20about%20booking."
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-3 rounded-2xl bg-[#25D366] px-8 py-4 text-lg font-bold text-white shadow-lg transition hover:bg-[#1ebe5d] hover:-translate-y-0.5"
        >
          <MessageCircle className="h-6 w-6" />
          <span>{t.contact.whatsapp}</span>
        </a>
      </div>

      {/* Map + Inquiry Form */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Map Placeholder */}
        <div className="overflow-hidden rounded-3xl border-2 border-hall-gold/40 bg-white shadow-lg flex flex-col">
          <div className="relative flex-1 min-h-[300px] bg-gradient-to-br from-primary-100 via-green-50 to-gold-100 flex flex-col items-center justify-center p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-hall-darkGreen text-hall-lightGold shadow-lg mb-4">
              <MapPin className="h-8 w-8" />
            </div>
            <h3 className="font-display text-2xl font-bold text-hall-darkGreen">
              Harmony Hall, Mandya
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              Mandya, Karnataka - 571401
            </p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Mandya+Karnataka"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-hall-green px-6 py-3 text-sm font-bold text-white shadow hover:bg-hall-darkGreen transition"
            >
              <Navigation className="h-4 w-4 text-hall-lightGold" />
              <span>{t.contact.viewOnMap}</span>
            </a>
          </div>
        </div>

        {/* Quick Inquiry Form */}
        <div className="rounded-3xl border-2 border-hall-gold/40 bg-white p-6 sm:p-8 shadow-lg">
          <h2 className="font-display text-2xl font-bold text-hall-darkGreen mb-5">
            {t.contact.inquiryTitle}
          </h2>

          {sent ? (
            <div className="rounded-2xl border border-green-200 bg-green-50 p-6 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-10 w-10 text-green-600" />
              <p className="font-semibold text-green-800">
                {t.contact.inquirySuccess}
              </p>
            </div>
          ) : (
            <form onSubmit={handleInquirySubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-hall-darkGreen mb-1">
                  {t.contact.inquiryName} *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-hall-green focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-hall-darkGreen mb-1">
                  {t.contact.inquiryPhone} *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-hall-green focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-hall-darkGreen mb-1">
                  {t.contact.inquiryMessage} *
                </label>
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-hall-green focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-hall-gold px-6 py-3.5 text-base font-bold text-hall-darkGreen shadow-md hover:bg-hall-lightGold transition"
              >
                <Send className="h-4 w-4" />
                <span>{t.contact.inquirySubmit}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
