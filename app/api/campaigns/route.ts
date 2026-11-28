import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const restaurantId = searchParams.get("restaurantId");

    const campaigns = await prisma.campaign.findMany({
      where: {
        ...(restaurantId ? { restaurantId } : {}),
        isArchived: false,
      },
      orderBy: { startsAt: "desc" },
    });
    return NextResponse.json(campaigns);
  } catch (error) {
    // DB unreachable — return empty so page still loads
    return NextResponse.json([]);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "RESTAURANT_OWNER") {
      return NextResponse.json({ error: "İcazə yoxdur" }, { status: 403 });
    }

    const body = await req.json();
    const owner = await prisma.restaurantOwner.findUnique({
      where: { userId: (session.user as any).id },
      include: { restaurant: true },
    });
    if (!owner || !owner.restaurant) {
      return NextResponse.json({ error: "Restoran tapılmadı" }, { status: 404 });
    }

    const restaurant = owner.restaurant;

    // Free paket: ayına maksimum 2 kampaniya
    if (restaurant.packageType === "FREE") {
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const count = await prisma.campaign.count({
        where: {
          restaurantId: restaurant.id,
          createdAt: { gte: monthStart },
        },
      });
      if (count >= 2) {
        return NextResponse.json(
          { error: "Free paketdə ayına maksimum 2 kampaniya ola bilər." },
          { status: 403 }
        );
    }
    }

    // Free paket: maksimum 15 gün aktiv
    const startsAt = new Date(body.startsAt);
    const endsAt = new Date(body.endsAt);
    const daysDiff = (endsAt.getTime() - startsAt.getTime()) / (1000 * 60 * 60 * 24);

    if (restaurant.packageType === "FREE" && daysDiff > 15) {
      return NextResponse.json(
        { error: "Free paketdə kampaniya maksimum 15 gün active ola bilər." },
        { status: 403 }
      );
    }

    const campaign = await prisma.campaign.create({
      data: {
        restaurantId: restaurant.id,
        title: body.title,
        description: body.description,
        image: body.image,
        startsAt,
        endsAt,
      },
    });

    return NextResponse.json(campaign, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Kampaniya yaradıla bilmədi" }, { status: 500 });
  }
}
