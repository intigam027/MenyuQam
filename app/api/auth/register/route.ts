import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, role } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Bütün sahələr tələb olunur." },
        { status: 400 }
      );
    }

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

    // Restoran sahibi üçün RestaurantOwner yaradın
    if (role === "RESTAURANT_OWNER") {
      await prisma.restaurantOwner.create({
        data: { userId: user.id },
      });
    }

    return NextResponse.json({ success: true, userId: user.id });
  } catch {
    return NextResponse.json(
      { error: "Qeydiyyat zamanı server xətası." },
      { status: 500 }
    );
  }
}
