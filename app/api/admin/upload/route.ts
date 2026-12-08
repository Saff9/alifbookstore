import { NextRequest, NextResponse } from "next/server";
import { requireSupabaseAdmin } from "@/lib/supabase/auth-server";
import { uploadImageToCloudinary } from "@/lib/cloudinary/server";
import { handleAdminApiError } from "@/lib/server/api-response";

export async function POST(req: NextRequest) {
  try {
    await requireSupabaseAdmin(req);

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const folder = String(formData.get("folder") || "books").replace(/[^a-z0-9-_]/gi, "");

    if (!file) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Only image files are allowed." }, { status: 400 });
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Image must be smaller than 5 MB." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const url = await uploadImageToCloudinary({ buffer, folder });

    return NextResponse.json({ url });
  } catch (error) {
    return handleAdminApiError(error, "Failed to upload image.");
  }
}
