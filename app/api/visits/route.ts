import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const restaurantId = searchParams.get("restaurantId");

    if (!restaurantId) {
      return NextResponse.json({ error: "restoranId tələb olunur" }, { status: 400 });
    }

    await prisma.visit.create({
      data: { restaurantId },
    });

    const restaurant = await prisma.restaurant.update({
      where: { id: restaurantId },
      data: { monthlyViews: { increment: 1 } },
    });

    return NextResponse.json({ success: true, monthlyViews: restaurant.monthlyViews });
  } catch (error) {
    return NextResponse.json({ error: "Baxış qeyd edilərkən xəta" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const restaurantId = searchParams.get("restaurantId");

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const visits = await prisma.visit.findMany({
      where: {
        ...(restaurantId ? { restaurantId } : {}),
        visitedAt: { gte: monthStart },
      },
      orderBy: { visitedAt: "desc" },
    });

    return NextResponse.json({ total: visits.length, visits });
  } catch (error) {
    // DB unreachable — return empty
    return NextResponse.json({ total: 0, visits: [] });
  }
}
