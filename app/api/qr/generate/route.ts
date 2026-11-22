import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const data = searchParams.get("data");
    const size = searchParams.get("size") || "300";
    const margin = searchParams.get("margin") || "2";
    const color = searchParams.get("color") || "#000000";
    const bgcolor = searchParams.get("bgcolor") || "#ffffff";

    if (!data) {
      return NextResponse.json({ error: "Data parameter is required" }, { status: 400 });
    }

    const qrDataUrl = await QRCode.toDataURL(data, {
      width: parseInt(size),
      margin: parseInt(margin),
      color: {
        dark: color,
        light: bgcolor,
      },
    });

    // Return as PNG buffer
    const base64Data = qrDataUrl.split(",")[1];
    const buffer = Buffer.from(base64Data, "base64");

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="qr-code.png"`,
        "Cache-Control": "public, max-age=31536000",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "QR kod yaradılarkən xəta baş verdi" },
      { status: 500 }
    );
  }
}
