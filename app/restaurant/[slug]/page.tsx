import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ClientMap } from "@/components/client-map";

export const dynamic = "force-dynamic";

export default async function RestaurantPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let restaurant: any = null;

  try {
    restaurant = await prisma.restaurant.findUnique({
      where: { slug },
      include: {
        menuItems: { where: { isAvailable: true }, orderBy: { sortOrder: "asc" } },
        campaigns: {
          where: {
            isActive: true,
            isArchived: false,
            endsAt: { gt: new Date() },
          },
          orderBy: { createdAt: "desc" },
        },
        owner: { include: { user: true } },
      },
    });

    if (!restaurant || restaurant.isArchived) {
      notFound();
    }

    // Baxış sayğını artır
    await prisma.restaurant.update({
      where: { id: restaurant.id },
      data: { monthlyViews: { increment: 1 } },
    });

    await prisma.visit.create({
      data: { restaurantId: restaurant.id },
    });
  } catch {
    // DB unreachable — show empty state
    restaurant = null;
  }

  const isPremium = restaurant?.packageType === "PREMIUM";
  const locale = "az";

  // DB yoxdadırsa səhifəni göstərmək mümkün deyil — xahiş göstəririk
  if (!restaurant) {
    return (
      <div className="flex flex-col flex-1 min-h-screen bg-zinc-950 items-center justify-center py-20">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white mb-4">Veritabanına qoşula bilmir</h1>
          <p className="text-zinc-400 mb-6">
            Veritabanı bağlantısı qeyrivir. Əgər restoran sahibisinizsə, yenidən cəhd edin.
          </p>
          <Link
            href="/"
            className="px-6 py-3 bg-white text-zinc-900 rounded-xl font-medium hover:bg-zinc-100 transition"
          >
            Ağa səhifəyə dön
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-zinc-950">
      <header className="border-b border-zinc-900 bg-black/50 sticky top-0 z-50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition"
          >
            ← Geri
          </Link>
          <div className="flex gap-2">
            {isPremium && (
              <span className="px-2 py-1 rounded text-[10px] font-bold bg-amber-900/50 text-amber-400 border border-amber-500/30">
                VIP
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="relative h-64">
        <img
          src={restaurant.banner || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80"}
          alt={restaurant.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-1 rounded-full bg-zinc-800 text-zinc-300 text-xs border border-zinc-700">
              {restaurant.cuisineType}
            </span>
            <span className="px-2 py-1 rounded-full bg-zinc-800 text-zinc-300 text-xs border border-zinc-700">
              {restaurant.priceRange}
            </span>
            {isPremium && (
              <span className="ml-auto px-2 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs">VIP — Önə Çıxarılan</span>
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{restaurant.name}</h1>
          <p className="text-zinc-400 text-sm">{restaurant.address}</p>
          <div className="flex items-center gap-3 mt-3 text-zinc-400 text-sm">
            <span>📞 {restaurant.phone}</span>
            <span>⭐ 4.8</span>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
        <div className="flex-1 lg:w-2/3 space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Menyu</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {restaurant.menuItems.map((item: any) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 hover:border-zinc-700 transition group"
                >
                  <div className="aspect-square overflow-hidden rounded-lg mb-3 relative bg-zinc-800">
                    <img
                      src={item.image || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=300&q=80"}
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
                  <span className="text-xs text-zinc-500 uppercase tracking-wider">{item.category}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="border-t border-zinc-800 pt-6">
            <h2 className="text-2xl font-bold text-white mb-4">Aksiya və Kampeniyalar</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {restaurant.campaigns.map((c: any) => (
                <div key={c.id} className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                  <div className="aspect-square overflow-hidden rounded-lg mb-3 bg-zinc-800">
                    <img
                      src={c.image || "https://images.unsplash.com/photo-1544035143-8272624e8dcf?w=300&q=80"}
                      alt={c.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-1">{c.title}</h3>
                  <p className="text-sm text-zinc-500">{c.description}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="lg:w-1/3 space-y-6">
          <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="text-lg font-bold text-white mb-4">Əlaqə və İş Saatları</h3>
            <div className="space-y-3 text-sm text-zinc-300">
              <p className="flex items-center gap-2">
                <span>📍</span> {restaurant.address}
              </p>
              <p className="flex items-center gap-2">
                <span>📞</span> {restaurant.phone}
              </p>
              <p className="flex items-center gap-2">
                <span>✉️</span> {restaurant.email}
              </p>
              <p className="flex items-center gap-2">
                <span>🌐</span> {restaurant.website}
              </p>
            </div>
            <hr className="my-4 border-zinc-800" />
            <h4 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">
              İş saatları
            </h4>
            <div className="space-y-1 text-sm">
              {Object.entries(restaurant.openingHours || {}).map(([day, hours]: any) => (
                <div key={day} className="flex justify-between text-zinc-400">
                  <span className="text-zinc-500">{day}</span>
                  <span>{hours}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="text-lg font-bold text-white mb-4">Xəritədə Göster</h3>
            {restaurant.lat && restaurant.lng ? (
              <ClientMap
                lat={restaurant.lat}
                lng={restaurant.lng}
                height="250px"
                title={restaurant.name}
              />
            ) : (
              <div className="h-40 w-full rounded-lg border border-zinc-800 bg-zinc-800 flex items-center justify-center">
                <span className="text-zinc-500 text-xs">Xəritə məlumu yoxdur</span>
              </div>
            )}
            <div className="mt-2 text-xs text-zinc-500">OpenStreetMap / Leaflet</div>
          </section>

          <section className="rounded-xl border border-amber-500/30 bg-amber-900/10 p-6">
            <h3 className="text-lg font-bold text-amber-400 mb-4">QR Kod</h3>
            <div className="flex flex-col items-center gap-4">
              <img
                src={`/api/qr/generate?data=${encodeURIComponent(`https://menyuQam.az/restaurant/${slug}`)}&size=300`}
                alt="QR kod"
                className="w-40 h-40 bg-white rounded p-2"
              />
              <p className="text-xs text-zinc-400 text-center">
                Restoran profil və menyu üçün QR kod. Masada çap edin.
              </p>
              <button
                className="px-4 py-2 rounded bg-white text-amber-900 font-medium hover:bg-zinc-100 transition"
                onClick={() => {
                  if (typeof window !== "undefined") window.print();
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
