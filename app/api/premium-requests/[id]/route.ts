import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "İcazə yoxdur" }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();
    const { status } = body;

    const request = await prisma.premiumRequest.findUnique({ where: { id } });
    if (!request) return NextResponse.json({ error: "Təklif tapılmadı" }, { status: 404 });

    const updated = await prisma.premiumRequest.update({
      where: { id },
      data: {
        status: status as any,
        reviewedAt: new Date(),
        reviewedBy: (session.user as any).id,
      },
      include: { restaurant: true },
    });

    // Təsdiq olarsa restoranı Premium-a çevir
    if (status === "APPROVED") {
      await prisma.restaurant.update({
        where: { id: request.restaurantId },
        data: {
          packageType: "PREMIUM",
          premiumUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });
    }

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Status dəyişdirilə bilmədi" }, { status: 500 });
  }
}
