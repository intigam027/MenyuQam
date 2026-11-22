import type { Metadata } from "next";
import { locales } from "@/i18n/routing";
import azMessages from "@/messages/az/common.json";
import ruMessages from "@/messages/ru/common.json";

const messagesByLocale: Record<string, any> = {
  az: azMessages,
  ru: ruMessages,
};

export const metadata: Metadata = {
  title: "MenyuQam – Rəqəmsal Restoran Menyu Platforması",
  description:
    "Kafe və restoranların menyularını kəşf edin, pulsuz və qeydiyyatsız. Azərbaycan | Ру́сский",
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = messagesByLocale[locale] ?? messagesByLocale["az"];

  if (!locales.includes(locale as (typeof locales)[number])) {
    return null;
  }

  return (
    <div className="min-h-full flex flex-col" data-locale={locale}>
      {children}
    </div>
  );
}
