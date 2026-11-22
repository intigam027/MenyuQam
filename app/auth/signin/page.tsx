"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export default function SignInPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (result?.error) {
        setError("E-poçt və ya şifrə yanlışdır.");
      } else {
        if (window.location.pathname.includes("/auth/signin")) {
          window.location.href = "/";
        }
      }
    } catch {
      setError("Giriş zamanı xəta baş verdi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white">Giriş</h1>
          <p className="text-zinc-400">MenyuQam hesabınıza daxil olun</p>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email">E-poçt</Label>
            <Input id="email" name="email" type="email" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Şifrə</Label>
            <Input id="password" name="password" type="password" required />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Girilir..." : "Daxil ol"}
          </Button>
        </form>

        <p className="text-sm text-zinc-500 text-center">
          Hesabınız yoxdadır?{" "}
          <Link
            href="/auth/signup"
            className="font-medium text-white hover:text-zinc-300 transition"
          >
            Qeydiyyatdan keçin
          </Link>
        </p>

        <p className="text-xs text-zinc-600 text-center">
          Test üçün istifadə edə bilərsiniz: <br />
          admin@menyuQam.az / admin123 (Super Admin)<br />
          owner@menyuQam.az / owner123 (Restoran Sahibi)
        </p>
      </div>
    </div>
  );
}
