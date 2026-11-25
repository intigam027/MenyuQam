import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "Fayl tələb olunur" }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Yalnız şəkil faylları icazə olunur" }, { status: 400 });
    }

    const maxSize = 5 * 1024 * 1024; // 5 MB
    if (file.size > maxSize) {
      return NextResponse.json({ error: "Maksimum 5 MB ola bilər" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Supabase Storage / S3-ə yükləmə buraya gelecek.
    // İndiúblico bir URL qaytarırıq (mock):
    const filename = `${Date.now()}-${file.name.replace(/\s+/g, "_")}`;
    const url = `/uploads/${filename}`;

    // Buffer-u yerli saxlamaq üçün (development):
    // require("fs").writeFileSync(`public/uploads/${filename}`, buffer);

    return NextResponse.json({ url, filename });
  } catch (error) {
    return NextResponse.json({ error: "Yükləmə xətası" }, { status: 500 });
  }
}
