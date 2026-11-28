"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SignUpPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState<"CUSTOMER" | "RESTAURANT_OWNER">("CUSTOMER");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Qeydiyyat zamanı xəta baş verdi.");
        return;
      }

      // Avtomatik giriş
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Giriş zamanı xəta: e-poçt və ya şifrə yanlışdır.");
        return;
      }

      if (role === "RESTAURANT_OWNER") {
        window.location.href = "/restaurant-owner/dashboard";
      } else {
        window.location.href = "/az/";
      }
    } catch {
      setError("Qeydiyyat zamanı server xətası.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white">Qeydiyyat</h1>
          <p className="text-zinc-400">Yeni hesaba catılın</p>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Ad Soyad</Label>
            <Input id="name" name="name" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">E-poçt</Label>
            <Input id="email" name="email" type="email" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Şifrə</Label>
            <Input id="password" name="password" type="password" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Hesab növü</Label>
            <select
              id="role"
              name="role"
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
              className="w-full h-10 rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <option value="CUSTOMER">Müştəri / Ziyarətçi</option>
              <option value="RESTAURANT_OWNER">Restoran Sahibi</option>
            </select>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Yaradılır..." : "Hesabı yaradın"}
          </Button>
        </form>

        <p className="text-sm text-zinc-500 text-center">
          Hesabınız var mı?{" "}
          <Link
            href="/auth/signin"
            className="font-medium text-white hover:text-zinc-300 transition"
          >
            Daxil olun
          </Link>
        </p>
      </div>
    </div>
  );
}
