import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const restaurantId = searchParams.get("restaurantId");
    const category = searchParams.get("category");

    const items = await prisma.menuItem.findMany({
      where: {
        ...(restaurantId ? { restaurantId } : {}),
        ...(category ? { category } : {}),
        isAvailable: true,
      },
      orderBy: { sortOrder: "asc" },
    });
    return NextResponse.json(items);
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

    // Free paket limit: maksimum 15 məhsul
    if (restaurant.packageType === "FREE") {
      const count = await prisma.menuItem.count({
        where: { restaurantId: restaurant.id },
      });
      if (count >= 15) {
        return NextResponse.json(
          { error: "Free paketdə maksimum 15 məhsul ola bilər. Premiumə keçin." },
          { status: 403 }
        );
      }
    }

    const item = await prisma.menuItem.create({
      data: {
        restaurantId: restaurant.id,
        category: body.category,
        name: body.name,
        description: body.description,
        price: body.price,
        image: body.image,
        isAvailable: body.isAvailable ?? true,
        sortOrder: body.sortOrder ?? 0,
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Menyu element yaradıla bilmədi" }, { status: 500 });
  }
}
