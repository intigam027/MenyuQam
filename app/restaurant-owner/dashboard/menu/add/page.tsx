"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";

export default function MenuAddPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const locale = pathname.split("/")[1] || "az";

  const [restaurant, setRestaurant] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image: "",
    isAvailable: true,
  });

  useEffect(() => {
    loadRestaurant();
  }, []);

  const loadRestaurant = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/restaurants");
      const restaurants: any[] = await res.json();

      const userId = (session?.user as any)?.id;
      const myRestaurant = restaurants.find((r) => r.owner?.userId === userId);

      if (myRestaurant) {
        setRestaurant(myRestaurant);
      } else {
        setError("Sizinə aid restoran tapılmadı.");
      }
    } catch (e) {
      setError("Restoran yüklənərkən xəta baş verdi.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restaurant) return;

    try {
      const res = await fetch("/api/menu-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          restaurantId: restaurant.id,
        }),
      });

      if (res.ok) {
        const item = await res.json();
        alert("Menyu məhsulu ugurla elave olundu.");
        setForm({ name: "", description: "", price: "", category: "", image: "", isAvailable: true });
        router.push(`/${locale}/restaurant-owner/dashboard`);
      } else {
        const err = await res.json();
        alert(err.error || "Menyu elave edilmeye.");
      }
    } catch (e) {
      alert("Xeta bas verdi.");
    }
  };

  const handleLogout = () => {
    import("next-auth/react").then(({ signOut }) => {
      signOut({ callbackUrl: "/" });
      router.push(`/${locale}/auth/signin`);
    });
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
            <span className="text-xl font-bold text-white">Menyu Elave Et</span>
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

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-8">
        <h1 className="text-3xl font-bold text-white">Yeni Menyu Mehsulu</h1>

        {error && (
          <div className="bg-red-900/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {!restaurant ? (
          <div className="text-center py-20">
            <p className="text-zinc-500">Restoran tapilmadi.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Mehsul adi *</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Dolma, Plov, Cay..."
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Qiymet (AZN) *</Label>
                <Input
                  id="price"
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="0"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Kateqoriya</Label>
                <Input
                  id="category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Yemek, Ichki, Shirinyat"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="image">Sekil URL</Label>
                <Input
                  id="image"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="https://..."
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Aciklama</Label>
              <Input
                id="description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Mehsulun qisa aciklamasi..."
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                id="isAvailable"
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) =>
                  setForm({ ...form, isAvailable: e.target.checked })
                }
                className="rounded border-zinc-700 bg-zinc-950 text-zinc-950 focus:ring-0"
              />
              <Label htmlFor="isAvailable" className="text-zinc-300 text-sm">
                Mehsul movcuddur
              </Label>
            </div>
            <Button type="submit" className="w-auto">
              Mehsulu Elave Et
            </Button>
          </form>
        )}
      </main>
    </div>
  );
}
