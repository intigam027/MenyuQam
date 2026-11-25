"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";

export default function AnalyticsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const locale = pathname.split("/")[1] || "az";

  const [analytics, setAnalytics] = useState<any>(null);
  const [daily, setDaily] = useState<[string, number][]>([]);
  const [topItems, setTopItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [aRes, dRes, tRes] = await Promise.all([
        fetch("/api/analytics/overview"),
        fetch("/api/analytics/daily"),
        fetch("/api/analytics/top-items"),
      ]);
      const an = await aRes.json();
      const d = await dRes.json();
      const t = await tRes.json();

      setAnalytics(an);
      setDaily(d);
      setTopItems(t);
    } catch (e) {
      setError("Analitika yuklenme xetasi.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    signOut({ callbackUrl: "/" });
    router.push(`/${locale}/auth/signin`);
  };

  const setLocale = (l: string) => {
    router.push(`/${l}${pathname.replace(/^\/(az|ru)/, "")}`);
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
            <Link href={`/${locale}/restaurant-owner/dashboard`} className="text-zinc-400 hover:text-white transition">
              ← Geri
            </Link>
            <span className="text-xl font-bold text-white">Analitika</span>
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
              Cixis
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <h1 className="text-3xl font-bold text-white">Analitika Paneli</h1>

        {error && (
          <div className="bg-red-900/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {!analytics ? (
          <div className="text-center py-20">
            <p className="text-zinc-500">Mumtedebutler tapilmadi.</p>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <div className="text-2xl font-bold text-white mb-1">
                  {analytics.monthlyViews ?? 0}
                </div>
                <div className="text-sm text-zinc-500">Aylik baxish</div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <div className="text-2xl font-bold text-white mb-1">
                  {analytics.totalItems ?? 0}
                </div>
                <div className="text-sm text-zinc-500">Menyu mehsullari</div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <div className="text-2xl font-bold text-white mb-1">
                  {analytics.activeCampaigns ?? 0}
                </div>
                <div className="text-sm text-zinc-500">Aktiv kampaniyalar</div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <div className="text-2xl font-bold text-white mb-1">
                  {analytics.packageType ?? "FREE"}
                </div>
                <div className="text-sm text-zinc-500">Paket novu</div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <h2 className="text-xl font-bold text-white mb-6">Gunluk baxishlar (son 30 gun)</h2>
                <div className="h-64 flex items-end gap-1">
                  {daily.map(([date, count]) => (
                    <div
                      key={date}
                      className="flex flex-col items-center gap-1"
                    >
                      <div
                        className="w-4 bg-zinc-800"
                        style={{
                          height: `${Math.max(
                            (count / (Math.max(1, ...daily.map(([, c]) => c))) * 100),
                            10
                          )}%`,
                        }}
                      />
                      <span className="text-xs text-zinc-500">{date}</span>
                      <span className="text-xs font-bold text-zinc-300">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <h2 className="text-xl font-bold text-white mb-6">En cox gorulen mehsullar</h2>
                {topItems.length > 0 ? (
                  <div className="space-y-3">
                    {topItems.map((item: any, i) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-3 rounded-lg border border-zinc-800 bg-zinc-800/50"
                      >
                        <span className="text-lg font-bold text-zinc-400">
                          #{i + 1}
                        </span>
                        <div className="flex-1">
                          <div className="font-bold text-white">{item.name}</div>
                          <div className="text-xs text-zinc-500">
                            {item.category} · {item.price} AZN
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-zinc-500 text-center py-8">
                    Hebele bir mehsul yoxdur.
                  </p>
                  )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
