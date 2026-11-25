"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";

export default function PremiumRequestsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const locale = pathname.split("/")[1] || "az";

  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/premium-requests");
      const data: any[] = await res.json();
      setRequests(data);
    } catch (e) {
      setError("Talepler yuklenme xetasi.");
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id: string, status: "APPROVED" | "REJECTED") => {
    if (!confirm(status === "APPROVED" ? "Bu talebi tesdiqlemek isteyirsiniz?" : "Bu talebi imtana etmek isteyirsiniz?")) return;

    try {
      const res = await fetch(`/api/premium-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        const updated = await res.json();
        setRequests(
          requests.map((r) => (r.id === id ? updated : r))
        );
        alert("Status ugurla degistirildi.");
      } else {
        const err = await res.json();
        alert(err.error || "Xeta bas verdi.");
      }
    } catch (e) {
      alert("Xeta bas verdi.");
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
            <Link href={`/${locale}/admin/dashboard`} className="text-zinc-400 hover:text-white transition">
              ← Geri
            </Link>
            <span className="text-xl font-bold text-white">Premium Talepleri</span>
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
        <h1 className="text-3xl font-bold text-white">Premium Talepleri</h1>

        {error && (
          <div className="bg-red-900/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-500 text-sm">
                <th className="pb-3 font-medium">Restoran</th>
                <th className="pb-3 font-medium">Istifadeci</th>
                <th className="pb-3 font-medium">Mebleg (AZN)</th>
                <th className="pb-3 font-medium">Odenme usulu</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Tarix</th>
                <th className="pb-3 font-medium text-right">Emeliyyat</th>
              </tr>
            </thead>
            <tbody>
              {requests.length > 0 ? (
                requests.map((r) => (
                  <tr key={r.id} className="border-b border-zinc-800">
                    <td className="py-4 text-zinc-300">{r.restaurant?.name || "—"}</td>
                    <td className="py-4 text-zinc-400">
                      {r.user?.name || r.userId}
                    </td>
                    <td className="py-4 text-zinc-400">{r.amount ?? "—"}</td>
                    <td className="py-4 text-zinc-400">{r.paymentMethod ?? "—"}</td>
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
                    <td className="py-4 text-zinc-500 text-sm">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 text-right">
                      {r.status === "PENDING" ? (
                        <>
                          <Button
                            onClick={() => handleAction(r.id, "APPROVED")}
                            size="sm"
                            className="mr-2 bg-green-600 hover:bg-green-500 text-white"
                          >
                            Tesdiqle
                          </Button>
                          <Button
                            onClick={() => handleAction(r.id, "REJECTED")}
                            size="sm"
                            variant="outline"
                            className="text-zinc-400 hover:text-zinc-300 border-zinc-700"
                          >
                            Imtana
                          </Button>
                        </>
                      ) : (
                        <span className="text-xs text-zinc-500">
                          {r.status === "APPROVED" ? "Tesdiqlendi" : "Imtana edilib"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-zinc-500">
                    Hebele bir talep yoxdur.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
