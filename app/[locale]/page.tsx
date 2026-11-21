"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { locales, defaultLocale } from "@/i18n/routing";
import azMessages from "@/messages/az/common.json";
import ruMessages from "@/messages/ru/common.json";

const messagesByLocale: Record<string, any> = {
  az: azMessages,
  ru: ruMessages,
};

export default function Home() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = (pathname.split("/")[1] ?? defaultLocale) as string;
  const t = messagesByLocale[locale] ?? messagesByLocale[defaultLocale];

  const setLocale = (nextLocale: string) => {
    const base = pathname.replace(/^\/(az|ru)/, "");
    router.push(`/${nextLocale}${base}`);
  };

  return (
    <div className="flex flex-col flex-1 min-h-screen">
      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center px-4 py-12 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(255,255,255,0.06),transparent)]" />
        <div className="relative z-10 max-w-4xl text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-6">
            MenyuQam — restoranları kəşf edin
          </h1>
          <p className="text-lg md:text-xl text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Qeydiyyat olmadan, pulsuz və mobil-friendly şəkillə Azərbaycanın
            ən yaxşı kafelor və restoranlarının menyularına baxın.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/search"
              className="flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-zinc-900 font-semibold hover:bg-zinc-100 transition"
            >
              Axtarış başlat
            </Link>
            <Link
              href="/restaurant-owner/signup"
              className="flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-zinc-700 px-6 py-3 text-zinc-300 font-medium hover:bg-white/5 transition"
            >
              Restoran sahibi olun
            </Link>
          </div>
          <div className="mt-8 flex gap-2 justify-center">
            {["az", "ru"].map((l) => (
              <button
                key={l}
                onClick={() => setLocale(l)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  locale === l
                    ? "bg-white text-zinc-900"
                    : "border border-zinc-800 text-zinc-400 hover:bg-white/5"
                }`}
              >
                {l === "az" ? "AZ" : "RU"}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 border-y border-zinc-900/50 bg-zinc-950/30">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-white mb-10 text-center">
            Nəyə kömək edəcəyik?
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <FeatureCard
              icon="🔍"
              title="Sadə axtarış"
              description="Şəhəd, rayon, mətbəx növü və qiymət aralığı ilə restoran tapa bilərsiniz."
            />
            <FeatureCard
              icon="📱"
              title="QR menyu"
              description="Hər restoranın profil və menyusu üçün unikal QR kod yükləyin və masada çap edin."
            />
            <FeatureCard
              icon="🌙"
              title="Tünd tema"
              description="Göz yormayan dark mode dizayn, mobil cihazlara tam uyğun."
            />
          </div>
        </div>
      </section>

      {/* Mock restaurants */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-white">Popular restoranlar</h2>
            <Link href="/search" className="text-zinc-400 text-sm hover:text-white transition">
              Bütününü async
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: "Baku Grill House",
                cuisine: "Milli mətbəx · Baku, Nəsimi",
                price: "$$",
                rating: 4.8,
                image:
                  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80",
              },
              {
                name: "Coffee Roasters",
                cuisine: "Kofe · Baku, Mirsəbəzi",
                price: "$",
                rating: 4.6,
                image:
                  "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600&q=80",
              },
              {
                name: "Asia Wok",
                cuisine: "Asiya mətbəxi · Baku, Xəzər",
                price: "$$",
                rating: 4.7,
                image:
                  "https://images.unsplash.com/photo-1527841168937-e04b2d8933b3?w=600&q=80",
              },
            ].map((r) => (
              <Link
                key={r.name}
                href="/restaurant/[slug]"
                className="group block rounded-2xl border border-zinc-800 bg-zinc-950 p-4 hover:border-zinc-700 transition"
              >
                <div className="aspect-video overflow-hidden rounded-xl mb-4 relative">
                  <img
                    src={r.image}
                    alt={r.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
                <div className="flex items-baseline gap-2 mb-1">
                  <h3 className="text-xl font-bold text-white group-hover:text-zinc-300 transition">
                    {r.name}
                  </h3>
                  <span className="text-sm text-zinc-400">{r.price}</span>
                </div>
                <p className="text-sm text-zinc-500 mb-3">{r.cuisine}</p>
                <div className="flex items-center gap-1 text-sm text-amber-400">
                  <span>★</span>
                  <span>{r.rating}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-10 border-t border-zinc-900/50 bg-black">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-zinc-500 text-sm">
          <span>
            MenyuQam © {new Date().getFullYear()} — Rəqəmsal Restoran Menyu Platforması
          </span>
          <div className="flex gap-4">
            <button onClick={() => setLocale("az")} className="hover:text-white transition">
              AZ
            </button>
            <button onClick={() => setLocale("ru")} className="hover:text-white transition">
              RU
            </button>
            <Link href="#" className="hover:text-white transition">
              Əlaqə
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
      <div className="text-2xl mb-4">{icon}</div>
      <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
      <p className="text-sm text-zinc-400 leading-relaxed">{description}</p>
    </div>
  );
}
