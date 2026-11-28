import { NextRequest, NextResponse } from "next/server";
import { supabase, STORAGE_BUCKET } from "@/lib/supabase";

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

    const filename = `${Date.now()}-${file.name.replace(/\s+/g, "_")}`;

    // Try Supabase Storage upload
    try {
      const { data, error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(filename, buffer, {
          contentType: file.type,
          cacheControl: "3600",
        });

      if (error && !error.message.includes("already exists")) {
        // Bucket might not exist yet - try to create it
        const { error: bucketError } = await supabase.storage.createBucket(
          STORAGE_BUCKET,
          { public: true }
        );
        if (!bucketError) {
          // Retry upload after bucket creation
          const { data: retryData, error: retryError } = await supabase.storage
            .from(STORAGE_BUCKET)
            .upload(filename, buffer, {
              contentType: file.type,
              cacheControl: "3600",
            });
          if (retryError) throw retryError;
          const { data: urlData } = supabase.storage
            .from(STORAGE_BUCKET)
            .getPublicUrl(filename);
          return NextResponse.json({ url: urlData.publicUrl, filename });
        }
        throw error;
      }

      const { data: urlData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(filename);

      return NextResponse.json({ url: urlData.publicUrl, filename });
    } catch (storageError) {
      // Fallback: return a data URL for local development
      const base64 = buffer.toString("base64");
      const dataUrl = `data:${file.type};base64,${base64}`;
      return NextResponse.json({ url: dataUrl, filename, fallback: true });
    }
  } catch (error) {
    return NextResponse.json({ error: "Yükləmə xətası" }, { status: 500 });
  }
}
