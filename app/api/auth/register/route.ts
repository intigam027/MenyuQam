import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

// Fallback in-memory store when Supabase DB is unreachable
const FALLBACK_USERS: Array<{
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: string;
}> = [];

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, role } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Bütün sahələr tələb olunur." },
        { status: 400 }
      );
    }

    let userId: string;

    try {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        return NextResponse.json(
          { error: "Bu e-poçt ilə hesab artıq var." },
          { status: 409 }
        );
      }

      const passwordHash = await bcrypt.hash(password, 12);

      const user = await prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
          role: (role as any) || "CUSTOMER",
        },
      });

      userId = user.id;

      // Restoran sahibi üçün RestaurantOwner yaradın
      if (role === "RESTAURANT_OWNER") {
        await prisma.restaurantOwner.create({
          data: { userId: user.id },
        });
      }
    } catch (dbError) {
      // DB unreachable — use fallback
      const existingFallback = FALLBACK_USERS.find((u) => u.email === email);
      if (existingFallback) {
        return NextResponse.json(
          { error: "Bu e-poçt ilə hesab artıq var." },
          { status: 409 }
        );
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const fallbackUser = {
        id: `fallback-${Date.now()}`,
        name,
        email,
        passwordHash,
        role: (role as any) || "CUSTOMER",
      };
      FALLBACK_USERS.push(fallbackUser);
      userId = fallbackUser.id;
    }

    return NextResponse.json({ success: true, userId });
  } catch {
    return NextResponse.json(
      { error: "Qeydiyyat zamanı server xətası." },
      { status: 500 }
    );
  }
}
