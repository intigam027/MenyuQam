"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";

const INITIAL_USERS = [
  { id: "1", name: "Əli Əliyev", email: "admin@menyuQam.az", role: "SUPER_ADMIN", createdAt: "2026-01-10" },
  { id: "2", name: "Ayşə Məmmədova", email: "owner@menyuQam.az", role: "RESTAURANT_OWNER", createdAt: "2026-02-15" },
  { id: "3", name: "Rəşid Rüstəmov", email: "user@menyuQam.az", role: "CUSTOMER", createdAt: "2026-03-01" },
];

const INITIAL_RESTAURANTS = [
  { id: "r1", name: "Baku Grill House", slug: "baku-grill-house", city: "Bakı", packageType: "PREMIUM", owner: "Ayşə Məmmədova", premiumUntil: "2026-12-20" },
  { id: "r2", name: "Coffee Roasters", slug: "coffee-roasters", city: "Bakı", packageType: "FREE", owner: "Nurlan Əliyev", premiumUntil: "—" },
  { id: "r3", name: "Asia Wok", slug: "asia-wok", city: "Bakı", packageType: "FREE", owner: "Leyla Hüseynova", premiumUntil: "—" },
];

const INITIAL_REQUESTS = [
  { id: "p1", restaurant: "Coffee Roasters", user: "Nurlan Əliyev", amount: 150, status: "PENDING", createdAt: "2026-11-18" },
  { id: "p2", restaurant: "Asia Wok", user: "Leyla Hüseynova", amount: 150, status: "APPROVED", createdAt: "2026-11-15" },
];

export default function AdminDashboard() {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const locale = pathname.split("/")[1] || "az";

  const [users, setUsers] = useState(INITIAL_USERS);
  const [restaurants, setRestaurants] = useState(INITIAL_RESTAURANTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, []);

  const handleLogout = () => {
    signOut({ callbackUrl: "/" });
    router.push(`/${locale}/auth/signin`);
  };

  const setLocale = (l: string) => {
    router.push(`/${l}${pathname.replace(/^\/(az|ru)/, "")}`);
  };

  const togglePremium = (id: string) => {
    setRestaurants((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const isPremium = r.packageType === "PREMIUM";
          return {
            ...r,
            packageType: isPremium ? "FREE" : "PREMIUM",
            premiumUntil: isPremium
              ? "—"
              : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          };
        }
        return r;
      })
    );
  };

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
    </div>
  );

  if (!session) {
    router.push(`/${locale}/auth/signin`);
    return null;
  }

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-zinc-950">
      <header className="border-b border-zinc-900 bg-black/50 sticky top-0 z-50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-white">MenyuQam</span>
            <span className="text-xs font-medium bg-amber-900/30 text-amber-400 px-2 py-1 rounded">SUPER ADMIN PANELİ</span>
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
            <Button onClick={handleLogout} variant="outline" size="sm">
              Çıxış
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">Admin Paneli</h1>
            <p className="text-zinc-400">
              İstifadəçilər, restoranlar və premium təklifləri idarə edin
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6">
          <StatCard title="İstifadəçilər" value={users.length} icon="👥" />
          <StatCard title="Restoranlar" value={restaurants.length} icon="🏪" />
          <StatCard title="Premium Aktiv" value={restaurants.filter((r) => r.packageType === "PREMIUM").length} icon="💎" />
        </div>

        {/* Premium Requests */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
            <h2 className="text-xl font-bold text-white">Premium Təklifləri</h2>
            <p className="text-sm text-zinc-500">
              Restoran sahiblərinin ödənişاتهم təsdiqləyin və premium statusuna çevirin.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500 text-sm">
                  <th className="pb-3 font-medium">Restoran</th>
                  <th className="pb-3 font-medium">İstifadəçi</th>
                  <th className="pb-3 font-medium">Məbləğ (AZN)</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Tarix</th>
                  <th className="pb-3 font-medium text-right">Əməliyyat</th>
                </tr>
              </thead>
              <tbody>
                {INITIAL_REQUESTS.map((r) => (
                  <tr key={r.id} className="border-b border-zinc-800">
                    <td className="py-4 text-zinc-300">{r.restaurant}</td>
                    <td className="py-4 text-zinc-400">{r.user}</td>
                    <td className="py-4 text-zinc-400">{r.amount}</td>
                    <td className="py-4">
                      <span className={cn(
                        "px-2 py-1 rounded text-xs font-bold",
                        r.status === "PENDING"
                          ? "bg-yellow-900/20 text-yellow-400 border border-yellow-500/30"
                          : r.status === "APPROVED"
                            ? "bg-green-900/20 text-green-400 border border-green-500/30"
                            : "bg-red-900/20 text-red-400 border border-red-500/30"
                      )}>
                        {r.status}
                      </span>
                    </td>
                    <td className="py-4 text-zinc-500 text-sm">{r.createdAt}</td>
                    <td className="py-4 text-right">
                      {r.status === "PENDING" && (
                        <>
                          <Button
                            onClick={() => {}}
                            size="sm"
                            className="mr-2 bg-green-600 hover:bg-green-500 text-white"
                          >
                            Təsdiqlə
                          </Button>
                          <Button
                            onClick={() => {}}
                            size="sm"
                            variant="outline"
                            className="text-zinc-400 hover:text-zinc-300 border-zinc-700"
                          >
                            İmta
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Restaurants */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-xl font-bold text-white mb-4">Bütün Restoranlar</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500 text-sm">
                  <th className="pb-3 font-medium">Ad</th>
                  <th className="pb-3 font-medium">Şəhəd</th>
                  <th className="pb-3 font-medium">Sahib</th>
                  <th className="pb-3 font-medium">Paket</th>
                  <th className="pb-3 font-medium">Premium Vaqti</th>
                  <th className="pb-3 font-medium text-right">Əməliyyat</th>
                </tr>
              </thead>
              <tbody>
                {restaurants.map((r) => (
                  <tr key={r.id} className="border-b border-zinc-800">
                    <td className="py-4 text-zinc-300">{r.name}</td>
                    <td className="py-4 text-zinc-400">{r.city}</td>
                    <td className="py-4 text-zinc-400">{r.owner}</td>
                    <td className="py-4">
                      <span className={cn(
                        "px-2 py-1 rounded text-xs font-bold",
                        r.packageType === "PREMIUM"
                          ? "bg-amber-900/50 text-amber-400 border border-amber-500/30"
                          : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                      )}>
                        {r.packageType}
                      </span>
                    </td>
                    <td className="py-4 text-zinc-500 text-sm">{r.premiumUntil}</td>
                    <td className="py-4 text-right">
                      <Button
                        onClick={() => togglePremium(r.id)}
                        size="sm"
                        className={cn(
                          "w-20",
                          r.packageType === "PREMIUM"
                            ? "bg-red-600 hover:bg-red-500"
                            : "bg-green-600 hover:bg-green-500"
                        )}
                      >
                        {r.packageType === "PREMIUM" ? "Premium-u Khanl!" : "Premium Ver"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string; value: number | string; icon: string }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="text-2xl mb-2">{icon}</div>
      <p className="text-lg font-bold text-white">{value}</p>
      <p className="text-sm text-zinc-500">{title}</p>
    </div>
  );
}
