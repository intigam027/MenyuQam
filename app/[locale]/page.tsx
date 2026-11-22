import Link from "next/link";
import { HomeClient } from "./home-client";
import { locales, defaultLocale } from "@/i18n/routing";
import azMessages from "@/messages/az/common.json";
import ruMessages from "@/messages/ru/common.json";

const messagesByLocale: Record<string, any> = {
  az: azMessages,
  ru: ruMessages,
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale = locale ?? defaultLocale;
  const messages = messagesByLocale[resolvedLocale] ?? messagesByLocale[defaultLocale];

  return (
    <HomeClient
      locale={resolvedLocale}
      messages={messages}
      currentYear={new Date().getFullYear()}
    />
  );
}
