import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const city = searchParams.get("city") || undefined;
    const cuisine = searchParams.get("cuisine") || undefined;
    const price = searchParams.get("price") || undefined;
    const search = searchParams.get("search") || undefined;

    const restaurants = await prisma.restaurant.findMany({
      where: {
        isArchived: false,
        city,
        cuisineType: cuisine,
        priceRange: price,
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { city: { contains: search, mode: "insensitive" } },
                { district: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        owner: {
          include: { user: true },
        },
        _count: { select: { menuItems: true, visits: true } },
      },
      orderBy: [
        { packageType: "desc" },
        { monthlyViews: "desc" },
        { createdAt: "desc" },
      ],
    });

    return NextResponse.json(restaurants);
  } catch (error) {
    return NextResponse.json(
      { error: "Restoranlar yüklənərkən xəta baş verdi" },
      { status: 500 }
    );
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
    if (!owner) {
      return NextResponse.json({ error: "Sahib tapılmadı" }, { status: 404 });
    }
    if (owner.restaurant) {
      return NextResponse.json(
        { error: "Sizə aid restoran artıq var" },
        { status: 400 }
      );
    }

    const slug = body.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const restaurant = await prisma.restaurant.create({
      data: {
        slug,
        name: body.name,
        description: body.description,
        address: body.address,
        city: body.city,
        district: body.district,
        phone: body.phone,
        email: body.email,
        cuisineType: body.cuisineType,
        priceRange: body.priceRange,
        features: body.features || [],
        ownerId: owner.id,
      },
    });

    return NextResponse.json(restaurant, { status: 201 });
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "Bu adla restoran artıq var" }, { status: 409 });
    }
    return NextResponse.json({ error: "Restoran yaradıla bilmədi" }, { status: 500 });
  }
}
