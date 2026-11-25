"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function HomeClient({
  locale,
  messages,
}: {
  locale: string;
  messages: Record<string, any>;
}) {
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentYear, setCurrentYear] = useState<number | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    fetch(`/api/restaurants?limit=6`)
      .then((r) => r.json())
      .then((data: any) => setRestaurants(data || []))
      .catch(() => setRestaurants([]))
      .finally(() => setLoading(false));
    setCurrentYear(new Date().getFullYear());
  }, []);

  const setLocale = (nextLocale: string) => {
    const base = pathname.replace(/^\/(az|ru)/, "");
    router.push(`/${nextLocale}${base}`);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-zinc-950">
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
              href="/auth/signup"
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

      {/* Restaurants */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-white">Popular restoranlar</h2>
            <Link href="/search" className="text-zinc-400 text-sm hover:text-white transition">
              Bütününü async
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {restaurants.length > 0 ? (
              restaurants.map((r) => (
                <Link
                  key={r.slug}
                  href={`/restaurant/${r.slug}`}
                  className="group block rounded-2xl border border-zinc-800 bg-zinc-900 p-4 hover:border-zinc-700 transition"
                >
                  <div className="aspect-video overflow-hidden rounded-xl mb-4 relative">
                    <img
                      src={r.banner || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80"}
                      alt={r.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    {r.packageType === "PREMIUM" && (
                      <div className="absolute top-3 right-3 px-2 py-1 rounded-full bg-amber-900/50 text-amber-400 border border-amber-500/30 text-xs font-bold">
                        VIP
                      </div>
                    )}
                  </div>
                  <div className="flex items-baseline gap-2 mb-1">
                    <h3 className="text-xl font-bold text-white group-hover:text-zinc-300 transition">
                      {r.name}
                    </h3>
                    <span className="text-sm text-zinc-400">{r.priceRange}</span>
                  </div>
                  <p className="text-sm text-zinc-500 mb-2">
                    {r.cuisineType} · {r.city}, {r.district}
                  </p>
                  <div className="flex items-center gap-1 text-sm text-amber-400">
                    <span>★</span>
                    <span>{4.8}</span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-3 text-center py-20">
                <p className="text-zinc-500">Hələ heç bir restoran yoxdur.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-10 border-t border-zinc-900/50 bg-black">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-zinc-500 text-sm">
          <span>
            MenyuQam © {currentYear ?? ""} — Rəqəmsal Restoran Menyu Platforması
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
