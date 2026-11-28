import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const restaurant = await prisma.restaurant.findUnique({
      where: { slug },
      include: {
        menuItems: { where: { isAvailable: true }, orderBy: { sortOrder: "asc" } },
        campaigns: {
          where: {
            isActive: true,
            isArchived: false,
            endsAt: { gt: new Date() },
          },
          orderBy: { createdAt: "desc" },
        },
        owner: { include: { user: true } },
        _count: { select: { menuItems: true, visits: true } },
      },
    });

    if (!restaurant) {
      return NextResponse.json({ error: "Restoran tapılmadı" }, { status: 404 });
    }

    // Baxış sayğını artır (free limit 200)
    await prisma.restaurant.update({
      where: { id: restaurant.id },
      data: { monthlyViews: { increment: 1 } },
    });

    await prisma.visit.create({
      data: { restaurantId: restaurant.id },
    });

    return NextResponse.json(restaurant);
  } catch (error) {
    // DB unreachable — return empty so page still loads
    return NextResponse.json(null);
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "İcazə yoxdur" }, { status: 403 });

    const { slug } = await params;
    const restaurant = await prisma.restaurant.findUnique({ where: { slug } });
    if (!restaurant) return NextResponse.json({ error: "Restoran tapılmadı" }, { status: 404 });

    const owner = await prisma.restaurantOwner.findUnique({
      where: { userId: (session.user as any).id },
    });
    if (!owner || owner.id !== restaurant.ownerId) {
      return NextResponse.json({ error: "Bu restoranı redaktə edə bilməzsiniz" }, { status: 403 });
    }

    const body = await req.json();
    const updated = await prisma.restaurant.update({
      where: { id: restaurant.id },
      data: {
        name: body.name,
        description: body.description,
        address: body.address,
        city: body.city,
        district: body.district,
        phone: body.phone,
        email: body.email,
        website: body.website,
        instagram: body.instagram,
        facebook: body.facebook,
        whatsapp: body.whatsapp,
        cuisineType: body.cuisineType,
        priceRange: body.priceRange,
        features: body.features || [],
        openingHours: body.openingHours,
        logo: body.logo,
        banner: body.banner,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Redaktə edilməyən xəta" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "İcazə yoxdur" }, { status: 403 });
    }

    const { slug } = await params;
    await prisma.restaurant.update({
      where: { slug },
      data: { isArchived: true },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Silinmə xətası" }, { status: 500 });
  }
}
