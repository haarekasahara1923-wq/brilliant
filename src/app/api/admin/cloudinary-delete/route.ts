import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminApiSession } from "@/lib/auth-guard";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";

const deleteSchema = z.object({
  publicId: z.string().min(1),
  resourceType: z.enum(["image", "video", "raw"]).default("image"),
});

export async function POST(request: Request) {
  const session = await getAdminApiSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = deleteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid delete payload." },
        { status: 400 }
      );
    }

    await deleteCloudinaryAsset(
      parsed.data.publicId,
      parsed.data.resourceType
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Cloudinary delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete asset from Cloudinary." },
      { status: 500 }
    );
  }
}
