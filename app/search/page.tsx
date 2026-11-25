"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

const CITIES = ["Bakı", "Sumqayıt", "Gəncə", "Xəzər"];
const CUISINES = [
  "Milli mətbəx",
  "Fast food",
  "Kofe",
  "Asiya mətbəxi",
  "Şirniyyat",
  "İtalyan",
  "Türk",
];
const PRICE_RANGES = ["$", "$$", "$$$"];

export default function SearchPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [city, setCity] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [price, setPrice] = useState("");
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const locale = pathname.split("/")[1] || "az";

  const setLocale = (l: string) => {
    router.push(`/${l}${pathname.replace(/^\/(az|ru)/, "")}`);
  };

  useEffect(() => {
    const params = new URLSearchParams();
    if (city) params.set("city", city);
    if (cuisine) params.set("cuisine", cuisine);
    if (price) params.set("price", price);

    setLoading(true);
    fetch(`/api/restaurants?${params.toString()}`)
      .then((r) => r.json())
      .then((data: any) => setRestaurants(data || []))
      .catch(() => setRestaurants([]))
      .finally(() => setLoading(false));
  }, [city, cuisine, price]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-zinc-950">
      <header className="border-b border-zinc-900 bg-black/50 sticky top-0 z-50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-white">MenyuQam</span>
          </div>
          <div className="flex gap-2">
            {["az", "ru"].map((l) => (
              <button
                key={l}
                onClick={() => setLocale(l)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  locale === l ? "bg-white text-zinc-900" : "border border-zinc-800 text-zinc-400 hover:bg-white/10"
                }`}
              >
                {l === "az" ? "AZ" : "RU"}
              </button>
            ))}
            <Link href="/" className="px-4 py-2 text-zinc-400 hover:text-white transition">
              → Ağa səhifə
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-end">
          <h1 className="text-3xl font-bold text-white md:text-4xl">
            Restoran axtarış
          </h1>
          <div className="flex w-full md:w-auto gap-2">
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="h-11 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <option value="">Bütün şəhərlər</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
              className="h-11 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <option value="">Bütün mətbəxlər</option>
              {CUISINES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="h-11 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <option value="">Bütün qiymətlər</option>
              {PRICE_RANGES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {restaurants.length > 0 ? (
            restaurants.map((r) => (
              <Link
                key={r.slug}
                href={`/restaurant/${r.slug}`}
                className="block rounded-2xl border border-zinc-800 bg-zinc-900 p-4 hover:border-zinc-700 transition group"
              >
                <div className="aspect-video overflow-hidden rounded-xl mb-3 relative">
                  <img
                    src={r.banner || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80"}
                    alt={r.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
                <div className="flex items-baseline gap-2 mb-1">
                  <h3 className="text-lg font-bold text-white group-hover:text-zinc-300 transition">
                    {r.name}
                  </h3>
                  <span className="text-sm text-zinc-400">{r.priceRange}</span>
                </div>
                <p className="text-sm text-zinc-500 mb-2">
                  {r.cuisineType} · {r.city}, {r.district}
                </p>
                <div className="flex items-center gap-1 text-sm text-amber-400 mb-2">
                  <span>★</span>
                  <span>{4.8}</span>
                </div>
                <div className="flex gap-1">
                  {r.features?.map((f: string) => (
                    <span
                      key={f}
                      className="px-2 py-1 rounded text-[10px] font-medium bg-zinc-800 text-zinc-300 border border-zinc-700"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </Link>
            ))
          ) : (
            <div className="col-span-3 text-center py-20">
              <p className="text-zinc-500">Heç bir restoran tapılmadı.</p>
            </div>
          )}
        </div>

        <div className="mt-4 text-sm text-zinc-500">
          {restaurants.length} nəticə tapıldı
        </div>
      </main>
    </div>
  );
}
