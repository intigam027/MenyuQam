"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";

export default function ProfilePage() {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const locale = pathname.split("/")[1] || "az";

  const [restaurant, setRestaurant] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [form, setForm] = useState({
    name: "",
    description: "",
    address: "",
    city: "",
    district: "",
    phone: "",
    email: "",
    website: "",
    instagram: "",
    facebook: "",
    whatsapp: "",
    cuisineType: "",
    priceRange: "",
    logo: "",
    banner: "",
    features: "",
    openingHours: "",
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/restaurants");
      const restaurants: any[] = await res.json();

      const userId = (session?.user as any)?.id;
      const myRestaurant = restaurants.find((r) => r.owner?.userId === userId);

      if (myRestaurant) {
        setRestaurant(myRestaurant);
        setForm({
          name: myRestaurant.name || "",
          description: myRestaurant.description || "",
          address: myRestaurant.address || "",
          city: myRestaurant.city || "",
          district: myRestaurant.district || "",
          phone: myRestaurant.phone || "",
          email: myRestaurant.email || "",
          website: myRestaurant.website || "",
          instagram: myRestaurant.instagram || "",
          facebook: myRestaurant.facebook || "",
          whatsapp: myRestaurant.whatsapp || "",
          cuisineType: myRestaurant.cuisineType || "",
          priceRange: myRestaurant.priceRange || "",
          logo: myRestaurant.logo || "",
          banner: myRestaurant.banner || "",
          features: (myRestaurant.features || []).join(", "),
          openingHours: JSON.stringify(myRestaurant.openingHours || {}),
        });
      }
    } catch (e) {
      setError("Profil yüklənərkən xəta baş verdi.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restaurant) return;

    try {
      const featuresArray = form.features
        .split(",")
        .map((f) => f.trim())
        .filter(Boolean);

      let openingHours = {};
      try {
        openingHours = JSON.parse(form.openingHours);
      } catch {
        openingHours = {};
      }

      const res = await fetch(`/api/restaurants/${restaurant.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          features: featuresArray,
          openingHours,
        }),
      });

      if (res.ok) {
        const updated = await res.json();
        setRestaurant(updated);
        alert("Profil uğurla yeniləndi.");
      } else {
        const err = await res.json();
        alert(err.error || "Yeniləmə xətası.");
      }
    } catch (e) {
      alert("Yeniləmə zamanı xəta baş verdi.");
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
            <span className="text-xl font-bold text-white">Profil</span>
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

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        <h1 className="text-3xl font-bold text-white">Restoran Profili</h1>

        {error && (
          <div className="bg-red-900/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {!restaurant ? (
          <div className="text-center py-20">
            <p className="text-zinc-500">Profil tapılmadı.</p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <h2 className="text-xl font-bold text-white mb-6">Asılı məlumatlar</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Restoran adı *</Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cuisineType">Mətbəx növü</Label>
                  <Input
                    id="cuisineType"
                    value={form.cuisineType}
                    onChange={(e) => setForm({ ...form, cuisineType: e.target.value })}
                    placeholder="Milli mətbəx, Kofe, Asiya mətbəxi..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priceRange">Qiymət aralığı</Label>
                  <Input
                    id="priceRange"
                    value={form.priceRange}
                    onChange={(e) => setForm({ ...form, priceRange: e.target.value })}
                    placeholder="$, $$, $$$"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">Şəhəd</Label>
                  <Input
                    id="city"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="district">Rayon</Label>
                  <Input
                    id="district"
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Ünvan *</Label>
                  <Input
                    id="address"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefon nömrəsi</Label>
                  <Input
                    id="phone"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+994 50 123 45 67"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">E-poçt</Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">Veb sayt</Label>
                  <Input
                    id="website"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    placeholder="www.restoran.az"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <h2 className="text-xl font-bold text-white mb-6">Sosial şəbəkələr</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="instagram">Instagram</Label>
                  <Input
                    id="instagram"
                    value={form.instagram}
                    onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                    placeholder="@restoran"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="facebook">Facebook</Label>
                  <Input
                    id="facebook"
                    value={form.facebook}
                    onChange={(e) => setForm({ ...form, facebook: e.target.value })}
                    placeholder="Restoran Səhifəsi"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="whatsapp">WhatsApp</Label>
                  <Input
                    id="whatsapp"
                    value={form.whatsapp}
                    onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                    placeholder="+994501234567"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <h2 className="text-xl font-bold text-white mb-6">Xüsusiyyətlər və şəkillər</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="features">Xüsusiyyətlər (vergüllə ayırın)</Label>
                  <Input
                    id="features"
                    value={form.features}
                    onChange={(e) => setForm({ ...form, features: e.target.value })}
                    placeholder="Açıq hava, Wi-Fi, Parkinq, Aile uygun"
                  />
                  <p className="text-xs text-zinc-500">
                    Məsələn: Açıq hava, Wi-Fi, Parkinq, Dostlar üzrə
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="logo">Loqo URL</Label>
                  <Input
                    id="logo"
                    value={form.logo}
                    onChange={(e) => setForm({ ...form, logo: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="banner">Banner URL</Label>
                  <Input
                    id="banner"
                    value={form.banner}
                    onChange={(e) => setForm({ ...form, banner: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <h2 className="text-xl font-bold text-white mb-6">İş saatları</h2>
              <p className="text-sm text-zinc-500 mb-4">
                JSON formatında daxil edin. Məsələn:
                <code className="bg-zinc-800 px-2 py-1 rounded text-xs">
                  {"{"}
                  <br />&nbsp;&nbsp;"monday": "09:00-18:00",<br />
                  &nbsp;&nbsp;"tuesday": "09:00-18:00"<br />
                  {"}"}
                </code>
              </p>
              <div className="space-y-2">
                <Label htmlFor="openingHours">İş saatları JSON</Label>
                <Input
                  id="openingHours"
                  value={form.openingHours}
                  onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
                />
              </div>
            </div>

            <Button type="submit" className="w-auto">
              Profilə Kaydet
            </Button>
          </form>
        )}
      </main>
    </div>
  );
}
