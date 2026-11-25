"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";

export default function MenuEditPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const locale = pathname.split("/")[1] || "az";

  const [restaurant, setRestaurant] = useState<any>(null);
  const [item, setItem] = useState<any>(null);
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
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [rRes, iRes] = await Promise.all([
        fetch("/api/restaurants"),
        fetch(`/api/menu-items/${idFromParams()}`),
      ]);
      const restaurants: any[] = await rRes.json();
      const itemData: any = await iRes.json();

      const userId = (session?.user as any)?.id;
      const myRestaurant = restaurants.find((r) => r.owner?.userId === userId);

      if (!myRestaurant) {
        setError("Restoran tapilmadi.");
        return;
      }

      setRestaurant(myRestaurant);

      const myItem = myRestaurant.menuItems?.find((i: any) => i.id === itemData.id) || itemData;
      setItem(myItem);
      setForm({
        name: myItem.name || "",
        description: myItem.description || "",
        price: myItem.price?.toString() || "",
        category: myItem.category || "",
        image: myItem.image || "",
        isAvailable: myItem.isAvailable ?? true,
      });
    } catch (e) {
      setError("Yuklenme xetasi.");
    } finally {
      setLoading(false);
    }
  };

  function idFromParams() {
    // Next.js 16: params is Promise, but this page is client, so use pathname
    const parts = pathname.split("/");
    return parts[parts.length - 1];
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;

    try {
      const res = await fetch(`/api/menu-items/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
        }),
      });

      if (res.ok) {
        const updated = await res.json();
        setItem(updated);
        alert("Mehsul ugurla yenilendi.");
      } else {
        const err = await res.json();
        alert(err.error || "Xeta bas verdi.");
      }
    } catch (e) {
      alert("Xeta bas verdi.");
    }
  };

  const handleDelete = async () => {
    if (!confirm("Bu mehsulu silmek isteyirsiniz?")) return;
    if (!item) return;

    try {
      const res = await fetch(`/api/menu-items/${item.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        alert("Mehsul silindi.");
        router.push(`/${locale}/restaurant-owner/dashboard`);
      } else {
        const err = await res.json();
        alert(err.error || "Silinme xetasi.");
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
            <span className="text-xl font-bold text-white">Mehsulu Duzelt</span>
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
        <h1 className="text-3xl font-bold text-white">Menyu Mehsulunu Duzelt</h1>

        {error && (
          <div className="bg-red-900/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {!item ? (
          <div className="text-center py-20">
            <p className="text-zinc-500">Mehsul tapilmadi.</p>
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
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Kateqoriya</Label>
                <Input
                  id="category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="image">Sekil URL</Label>
                <Input
                  id="image"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Aciklama</Label>
              <Input
                id="description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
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
            <div className="flex gap-2">
              <Button type="submit" className="w-auto">
                Yadda Saxla
              </Button>
              <Button
                onClick={handleDelete}
                variant="destructive"
                className="w-auto"
              >
                Sil
              </Button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
