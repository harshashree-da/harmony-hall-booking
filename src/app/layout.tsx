import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from '@/lib/i18n';
import ClientLayout from '@/components/ClientLayout';

export const metadata: Metadata = {
  title: 'Harmony Hall - Community Hall Booking, Mandya',
  description:
    'Book Harmony Hall in Mandya, Karnataka for weddings, engagements, birthdays, cultural programs, and community events. 500 guest capacity.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-hall-cream text-hall-darkGreen antialiased">
        <LanguageProvider>
          <ClientLayout>{children}</ClientLayout>
        </LanguageProvider>
      </body>
    </html>
  );
}
