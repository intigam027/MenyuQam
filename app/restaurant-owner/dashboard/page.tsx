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

const INITIAL_MENU = [
  { id: "1", name: "Dolma", description: "Uzum dolması", price: 12, category: "Yemək", image: "", isAvailable: true },
  { id: "2", name: "Plov", description: "Afğan plovu", price: 15, category: "Yemək", image: "", isAvailable: true },
];

export default function OwnerDashboard() {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const locale = pathname.split("/")[1] || "az";

  const [restaurant, setRestaurant] = useState<any>(null);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [itemForm, setItemForm] = useState({ name: "", description: "", price: "", category: "", image: "" });
  const [campaignForm, setCampaignForm] = useState({ title: "", description: "", image: "" });

  useEffect(() => {
    // Mock data - replace with real API calls
    setRestaurant({
      name: "Mənim Restoranım",
      slug: "my-restaurant",
      city: "Bakı",
      district: "Nəsimi",
      phone: "+994 50 123 45 67",
      packageType: "PREMIUM",
      monthlyViews: 145,
      premiumUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    });
    setMenuItems(INITIAL_MENU);
    setCampaigns([
      { id: "c1", title: "Hafta sonu endirimi", description: "%20 endirim", image: "", isActive: true, endsAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString() },
    ]);
    setLoading(false);
  }, []);

  const handleAddMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const newItem = {
      id: Date.now().toString(),
      ...itemForm,
      price: Number(itemForm.price),
      isAvailable: true,
    };
    setMenuItems([...menuItems, newItem]);
    setItemForm({ name: "", description: "", price: "", category: "", image: "" });
  };

  const handleDeleteMenuItem = (id: string) => {
    setMenuItems(menuItems.filter((i) => i.id !== id));
  };

  const handleAddCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    const newCampaign = {
      id: Date.now().toString(),
      ...campaignForm,
      isActive: true,
      endsAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
    };
    setCampaigns([...campaigns, newCampaign]);
    setCampaignForm({ title: "", description: "", image: "" });
  };

  const handleDeleteCampaign = (id: string) => {
    setCampaigns(campaigns.filter((c) => c.id !== id));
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
      {/* Header */}
      <header className="border-b border-zinc-900 bg-black/50 sticky top-0 z-50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-white">MenyuQam</span>
            <span className="text-xs font-medium bg-zinc-800 text-zinc-400 px-2 py-1 rounded">BİZNES PANELİ</span>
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
            <h1 className="text-3xl font-bold text-white">Biznes Paneli</h1>
            <p className="text-zinc-400">
              Restoran profilinizi, menyunuz və kampaniyaları idarə edin
            </p>
          </div>
          <Button
            asChild
            className="bg-white text-zinc-900 hover:bg-zinc-100"
          >
            <Link href={`/${locale}/restaurant-owner/dashboard`}>Bütününü async</Link>
          </Button>
        </div>

        {/* Restaurant Profile */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-xl font-bold text-white mb-4">Restoran Profili</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-zinc-500 uppercase">Ad</Label>
              <p className="text-zinc-200">{restaurant?.name}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-zinc-500 uppercase">Şəhəd / Rayon</Label>
              <p className="text-zinc-200">{restaurant?.city}, {restaurant?.district}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-zinc-500 uppercase">Telefon</Label>
              <p className="text-zinc-200">{restaurant?.phone}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-zinc-500 uppercase">Paket</Label>
              <span className={cn(
                "px-2 py-1 rounded text-xs font-bold",
                restaurant?.packageType === "PREMIUM"
                  ? "bg-amber-900/50 text-amber-400 border border-amber-500/30"
                  : "bg-zinc-800 text-zinc-400 border border-zinc-700"
              )}>
                {restaurant?.packageType}
              </span>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-zinc-500 uppercase">Aylıq Baxış</Label>
              <p className="text-zinc-200">{restaurant?.monthlyViews}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-zinc-500 uppercase">Premium Vaqti</Label>
              <p className="text-zinc-200">{restaurant?.premiumUntil ? new Date(restaurant.premiumUntil).toLocaleDateString() : "—"}</p>
            </div>
          </div>
        </section>

        {/* Menu Items */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
            <h2 className="text-xl font-bold text-white">Menyu Məhsulları</h2>
            <Button asChild>
              <Link href={`/${locale}/restaurant-owner/dashboard/menu/add`}>Menyu Əlavə Et</Link>
            </Button>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {menuItems.map((item) => (
              <div key={item.id} className="rounded-lg border border-zinc-800 bg-zinc-800/50 p-4">
                <h3 className="font-bold text-white mb-1">{item.name}</h3>
                <p className="text-sm text-zinc-500 mb-2">{item.description}</p>
                <div className="flex items-baseline gap-1 mb-3">
                  <span className="text-lg font-bold">{item.price}</span>
                  <span className="text-zinc-500">AZN</span>
                </div>
                <span className={cn(
                  "text-xs font-medium px-2 py-1 rounded",
                  item.isAvailable ? "bg-green-900/20 text-green-400" : "bg-red-900/20 text-red-400"
                )}>
                  {item.isAvailable ? "Mövcuddur" : "Tükenib"}
                </span>
                <button
                  onClick={() => handleDeleteMenuItem(item.id)}
                  className="mt-2 text-xs text-red-400 hover:text-red-300 underline"
                >
                  Sil
                </button>
              </div>
            ))}
          </div>
          {menuItems.length === 0 && (
            <p className="text-zinc-500 text-center py-8">Heç bir məhsul yoxdur.</p>
          )}
        </section>

        {/* Campaigns */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
            <h2 className="text-xl font-bold text-white">Kampaniyalar / Aksiyalar</h2>
            <p className="text-sm text-zinc-500">
              Free paketlə ayına 2 kampaniyaya və maksimum 15 günə aktivliyə qoya bilərsiniz.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {campaigns.map((c) => (
              <div key={c.id} className="rounded-lg border border-zinc-800 bg-zinc-800/50 p-4">
                <h3 className="font-bold text-white mb-1">{c.title}</h3>
                <p className="text-sm text-zinc-500 mb-2">{c.description}</p>
                <span className="text-xs font-medium text-amber-400 mb-2 block">
                  Aktiv qədər: {new Date(c.endsAt).toLocaleDateString()}
                </span>
                <button
                  onClick={() => handleDeleteCampaign(c.id)}
                  className="text-xs text-red-400 hover:text-red-300 underline"
                >
                  Arxivlə
                </button>
              </div>
            ))}
          </div>
          <form onSubmit={handleAddCampaign} className="mt-8 space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="campaign-title">Başlıq</Label>
                <Input
                  id="campaign-title"
                  value={campaignForm.title}
                  onChange={(e) => setCampaignForm({ ...campaignForm, title: e.target.value })}
                  placeholder="Başlıq daxil edin"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="campaign-desc">Açıqlama</Label>
                <Input
                  id="campaign-desc"
                  value={campaignForm.description}
                  onChange={(e) => setCampaignForm({ ...campaignForm, description: e.target.value })}
                  placeholder="Açıqlama daxil edin"
                />
              </div>
            </div>
            <Button type="submit">Kampaniya Əlavə Et</Button>
          </form>
        </section>

        {/* Menu Form */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-xl font-bold text-white mb-4">Yeni Menyu Məhsulu</h2>
          <form onSubmit={handleAddMenuItem} className="space-y-4">
            <div className="grid md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="menu-name">Ad</Label>
                <Input
                  id="menu-name"
                  value={itemForm.name}
                  onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                  placeholder="Məhsul adı"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="menu-price">Qiymət (AZN)</Label>
                <Input
                  id="menu-price"
                  type="number"
                  value={itemForm.price}
                  onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="menu-category">Kateqoriya</Label>
                <Input
                  id="menu-category"
                  value={itemForm.category}
                  onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
                  placeholder="Yemək / İçki"
                />
              </div>
              <div className="flex items-end">
                <Button type="submit">Əlavə Et</Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="menu-desc">Açıqlama</Label>
              <Input
                id="menu-desc"
                value={itemForm.description}
                onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                placeholder="Məhsul haqqında kisa məlumat"
              />
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
