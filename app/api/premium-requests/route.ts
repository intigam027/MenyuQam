import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "İcazə yoxdur" }, { status: 403 });
    }

    const requests = await prisma.premiumRequest.findMany({
      include: {
        restaurant: true,
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(requests);
  } catch (error) {
    return NextResponse.json({ error: "Təkliflər yüklənərkən xəta" }, { status: 500 });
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

    const request = await prisma.premiumRequest.create({
      data: {
        restaurantId: owner.restaurant.id,
        userId: (session.user as any).id,
        amount: body.amount,
        paymentMethod: body.paymentMethod,
        note: body.note,
      },
    });

    return NextResponse.json(request, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Təklif yaradıla bilmədi" }, { status: 500 });
  }
}
