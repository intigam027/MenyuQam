"use client";

import Link from "next/link";
import dynamic from "next/dynamic";

const DynamicMapLeaflet = dynamic(
  () => import("@/components/ui/map-leaflet").then((mod) => mod.MapLeaflet),
  { ssr: false }
);

const MOCK_RESTAURANT = {
  slug: "baku-grill-house",
  name: "Baku Grill House",
  description:
    "Bakının mərkəzində yerləşən, Azərbaycan milli mətbəxinin ən yaxşı nümunələrini təqdim edən restoranımız.",
  address: "Bakı, Nəsimi rayonu, Nizami küçəsi 45",
  city: "Bakı",
  district: "Nəsimi",
  phone: "+994 12 345 67 89",
  email: "info@bakughill.az",
  website: "www.bakughill.az",
  instagram: "@bakughill",
  facebook: "BakuGrillHouse",
  whatsapp: "+994501234567",
  openingHours: {
    monday: "09:00-22:00",
    tuesday: "09:00-22:00",
    wednesday: "09:00-22:00",
    thursday: "09:00-23:00",
    friday: "09:00-23:00",
    saturday: "10:00-23:00",
    sunday: "10:00-22:00",
  },
  features: ["Açıq hava", "Wi-Fi", "Parkinq", "Aile uygun"],
  cuisineType: "Milli mətbəx",
  priceRange: "$$",
  logo: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=200&q=80",
  banner: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
  lat: 40.3701,
  lng: 49.8327,
  packageType: "PREMIUM",
  menuItems: [
    { id: "1", name: "Dolma", description: "Uzum dolması", price: 12, category: "Yemək", image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=300&q=80", isAvailable: true },
    { id: "2", name: "Plov", description: "Afğan plovu", price: 15, category: "Yemək", image: "https://images.unsplash.com/photo-1563329409-9d9021e904d9?w=300&q=80", isAvailable: true },
    { id: "3", name: "Çay", description: "Ərəndən çayı", price: 3, category: "İçki", image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=300&q=80", isAvailable: true },
    { id: "4", name: "Baklava", description: "Düşbə independent", price: 8, category: "Şirniyyat", image: "https://images.unsplash.com/photo-1558961237-e23b9425927f?w=300&q=80", isAvailable: true },
  ],
  campaigns: [
    { id: "1", title: "Hafta sonu endirimi", description: "Bütün yemələrdə %20 endirim", image: "https://images.unsplash.com/photo-1544035143-8272624e8dcf?w=300&q=80", isActive: true },
  ],
  qrCodeUrl: `/api/qr/generate?data=https://menyuQam.az/restaurant/baku-grill-house&size=300`,
};

export default function RestaurantPage() {
  const r = MOCK_RESTAURANT;
  const isActive = r.packageType === "PREMIUM";

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-900 bg-black/50 sticky top-0 z-50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition"
          >
            ← Geri
          </Link>
          <div className="flex gap-2">
            {isActive && (
              <span className="px-2 py-1 rounded text-[10px] font-bold bg-amber-900/50 text-amber-400 border border-amber-500/30">
                VIP
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="relative h-64">
        <img
          src={r.banner}
          alt={r.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-1 rounded-full bg-zinc-800 text-zinc-300 text-xs border border-zinc-700">
              {r.cuisineType}
            </span>
            <span className="px-2 py-1 rounded-full bg-zinc-800 text-zinc-300 text-xs border border-zinc-700">
              {r.priceRange}
            </span>
            {isActive && (
              <span className="ml-auto px-2 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs">VIP — Önə Çıxarılan</span>
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{r.name}</h1>
          <p className="text-zinc-400 text-sm">{r.address}</p>
          <div className="flex items-center gap-3 mt-3 text-zinc-400 text-sm">
            <span>📞 {r.phone}</span>
            <span>⭐ 4.8</span>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
        {/* Left: Menu */}
        <div className="flex-1 lg:w-2/3 space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Menyu</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {r.menuItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 hover:border-zinc-700 transition group"
                >
                  <div className="aspect-square overflow-hidden rounded-lg mb-3 relative bg-zinc-800">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition"
                    />
                    {!item.isAvailable && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="text-xs font-bold text-white">Tükenib</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-baseline justify-between mb-1">
                    <h3 className="text-lg font-bold text-white group-hover:text-zinc-300 transition">
                      {item.name}
                    </h3>
                    <span className="text-zinc-400">{item.price} AZN</span>
                  </div>
                  <p className="text-sm text-zinc-500 mb-2">{item.description}</p>
                  <span className="text-xs text-zinc-500 uppercase tracking-wider">
                    {item.category}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="border-t border-zinc-800 pt-6">
            <h2 className="text-2xl font-bold text-white mb-4">Aksiya və Kampeniyalar</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {r.campaigns.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 p-4"
                >
                  <div className="aspect-square overflow-hidden rounded-lg mb-3 bg-zinc-800">
                    <img src={c.image} alt={c.title} className="w-full h-full object-cover" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-1">{c.title}</h3>
                  <p className="text-sm text-zinc-500">{c.description}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Info + Map */}
        <div className="lg:w-1/3 space-y-6">
          <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="text-lg font-bold text-white mb-4">Əlaqə və İş Saatları</h3>
            <div className="space-y-3 text-sm text-zinc-300">
              <p className="flex items-center gap-2">
                <span>📍</span> {r.address}
              </p>
              <p className="flex items-center gap-2">
                <span>📞</span> {r.phone}
              </p>
              <p className="flex items-center gap-2">
                <span>✉️</span> {r.email}
              </p>
              <p className="flex items-center gap-2">
                <span>🌐</span> {r.website}
              </p>
            </div>
            <hr className="my-4 border-zinc-800" />
            <h4 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">
              İş saatları
            </h4>
            <div className="space-y-1 text-sm">
              {Object.entries(r.openingHours).map(([day, hours]) => (
                <div key={day} className="flex justify-between text-zinc-400">
                  <span className="text-zinc-500">{day}</span>
                  <span>{hours}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="text-lg font-bold text-white mb-4">Xəritədə Göster</h3>
            <DynamicMapLeaflet
              lat={r.lat}
              lng={r.lng}
              height="250px"
              title={r.name}
            />
            <div className="mt-2 text-xs text-zinc-500">
              OpenStreetMap / Leaflet
            </div>
          </section>

          <section className="rounded-xl border border-amber-500/30 bg-amber-900/10 p-6">
            <h3 className="text-lg font-bold text-amber-400 mb-4">QR Kod</h3>
            <div className="flex flex-col items-center gap-4">
              <img
                src={r.qrCodeUrl}
                alt="QR kod"
                className="w-40 h-40 bg-white rounded p-2"
              />
              <p className="text-xs text-zinc-400 text-center">
                Restoran profil və menyu üçün QR kod. Masada çap edin.
              </p>
              <button
                className="px-4 py-2 rounded bg-white text-amber-900 font-medium hover:bg-zinc-100 transition"
                onClick={() => {
                  window.print();
                }}
              >
                Çap et
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
