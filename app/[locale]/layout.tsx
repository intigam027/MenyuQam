import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { locales } from "@/i18n/routing";
import azMessages from "@/messages/az/common.json";
import ruMessages from "@/messages/ru/common.json";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const messagesByLocale: Record<string, any> = {
  az: azMessages,
  ru: ruMessages,
};

export const metadata: Metadata = {
  title: "MenyuQam – Rəqəmsal Restoran Menyu Platforması",
  description:
    "Kafe və restoranların menyularını kəşf edin, pulsuz və qeydiyyatsız. Azərbaycan | Ру́сский",
};

export default function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const locale = params.locale;
  const messages = messagesByLocale[locale] ?? messagesByLocale["az"];

  if (!locales.includes(locale as (typeof locales)[number])) {
    return null;
  }

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <html
        lang={locale}
        className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
      >
        <body className="min-h-full flex flex-col">{children}</body>
      </html>
    </NextIntlClientProvider>
  );
}
