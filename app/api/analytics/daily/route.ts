import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "RESTAURANT_OWNER") {
      return NextResponse.json({ error: "İcazə yoxdur" }, { status: 403 });
    }

    const owner = await prisma.restaurantOwner.findUnique({
      where: { userId: (session.user as any).id },
      include: { restaurant: true },
    });
    if (!owner || !owner.restaurant) {
      return NextResponse.json({ error: "Restoran tapılmadı" }, { status: 404 });
    }

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const visits = await prisma.visit.findMany({
      where: {
        restaurantId: owner.restaurant.id,
        visitedAt: { gte: thirtyDaysAgo },
      },
      orderBy: { visitedAt: "asc" },
    });

    // Günlük bölmə
    const dailyMap: Record<string, number> = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split("T")[0];
      dailyMap[key] = 0;
    }

    for (const v of visits) {
      const key = v.visitedAt.toISOString().split("T")[0];
      if (dailyMap[key] !== undefined) dailyMap[key] += 1;
    }

    return NextResponse.json(Object.entries(dailyMap));
  } catch (error) {
    return NextResponse.json({ error: "Günlük statistika yüklənərkən xəta" }, { status: 500 });
  }
}
