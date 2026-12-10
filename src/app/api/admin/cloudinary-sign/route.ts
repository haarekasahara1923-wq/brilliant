import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminApiSession } from "@/lib/auth-guard";
import { createCloudinaryUploadSignature } from "@/lib/cloudinary";

const signRequestSchema = z.object({
  subfolder: z.string().max(64).optional().default("general"),
});

export async function POST(request: Request) {
  const session = await getAdminApiSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = signRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid signature request parameters." },
        { status: 400 }
      );
    }

    const signed = createCloudinaryUploadSignature(parsed.data.subfolder);
    return NextResponse.json(signed);
  } catch (error) {
    console.error("Cloudinary sign error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate upload signature.",
      },
      { status: 500 }
    );
  }
}
