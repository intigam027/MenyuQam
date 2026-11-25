import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "RESTAURANT_OWNER") {
      return NextResponse.json({ error: "İcazə yoxdur" }, { status: 403 });
    }

    const { id } = await params;
    const item = await prisma.menuItem.findUnique({ where: { id } });
    if (!item) return NextResponse.json({ error: "Element tapılmadı" }, { status: 404 });

    const owner = await prisma.restaurantOwner.findUnique({
      where: { userId: (session.user as any).id },
      include: { restaurant: true },
    });
    if (!owner || !owner.restaurant || owner.restaurant.id !== item.restaurantId) {
      return NextResponse.json({ error: "Bu elementi redaktə edə bilməzsiniz" }, { status: 403 });
    }

    const body = await req.json();
    const updated = await prisma.menuItem.update({
      where: { id },
      data: {
        category: body.category,
        name: body.name,
        description: body.description,
        price: body.price,
        image: body.image,
        isAvailable: body.isAvailable,
        sortOrder: body.sortOrder,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Redaktə xətası" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "RESTAURANT_OWNER") {
      return NextResponse.json({ error: "İcazə yoxdur" }, { status: 403 });
    }

    const { id } = await params;
    const item = await prisma.menuItem.findUnique({ where: { id } });
    if (!item) return NextResponse.json({ error: "Element tapılmadı" }, { status: 404 });

    const owner = await prisma.restaurantOwner.findUnique({
      where: { userId: (session.user as any).id },
      include: { restaurant: true },
    });
    if (!owner || !owner.restaurant || owner.restaurant.id !== item.restaurantId) {
      return NextResponse.json({ error: "Bu elementi silə bilməzsiniz" }, { status: 403 });
    }

    await prisma.menuItem.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Silinmə xətası" }, { status: 500 });
  }
}
