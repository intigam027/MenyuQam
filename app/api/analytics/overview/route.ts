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
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [monthlyViews, totalItems, activeCampaigns] = await Promise.all([
      prisma.restaurant.findUnique({
        where: { id: owner.restaurant.id },
        select: { monthlyViews: true },
      }),
      prisma.menuItem.count({ where: { restaurantId: owner.restaurant.id } }),
      prisma.campaign.count({
        where: {
          restaurantId: owner.restaurant.id,
          isActive: true,
          isArchived: false,
          endsAt: { gt: now },
        },
      }),
    ]);

    return NextResponse.json({
      monthlyViews: monthlyViews?.monthlyViews || 0,
      totalItems,
      activeCampaigns,
      packageType: owner.restaurant.packageType,
    });
  } catch (error) {
    // DB unreachable — return defaults
    return NextResponse.json({
      monthlyViews: 0,
      totalItems: 0,
      activeCampaigns: 0,
      packageType: "FREE",
    });
  }
}
