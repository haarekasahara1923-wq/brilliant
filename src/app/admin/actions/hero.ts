"use server";

import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { heroSlides } from "@/db/schema";
import { assertAdminAction } from "@/lib/auth-guard";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { bumpContentVersionAndRevalidate, CACHE_TAGS } from "@/lib/revalidation";

const heroSlideSchema = z.object({
  id: z.number().optional(),
  heading: z.string().min(3, "Heading is required."),
  subheading: z.string().min(3, "Subheading is required."),
  imageUrl: z.string().url("Valid slide image URL is required."),
  imagePublicId: z.string().optional().default(""),
  primaryCtaLabel: z.string().optional().default(""),
  primaryCtaLink: z.string().optional().default(""),
  secondaryCtaLabel: z.string().optional().default(""),
  secondaryCtaLink: z.string().optional().default(""),
  sortOrder: z.number().int().default(0),
  isPublished: z.boolean().default(true),
});

export async function getHeroSlidesAdmin() {
  await assertAdminAction();
  return db
    .select()
    .from(heroSlides)
    .orderBy(asc(heroSlides.sortOrder), asc(heroSlides.id));
}

export async function saveHeroSlide(input: z.infer<typeof heroSlideSchema>) {
  await assertAdminAction();
  const parsed = heroSlideSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid hero slide data.",
    };
  }

  const { id, ...data } = parsed.data;

  if (id) {
    const [existing] = await db
      .select()
      .from(heroSlides)
      .where(eq(heroSlides.id, id))
      .limit(1);

    if (
      existing?.imagePublicId &&
      existing.imagePublicId !== data.imagePublicId
    ) {
      await deleteCloudinaryAsset(existing.imagePublicId, "image");
    }

    await db
      .update(heroSlides)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(heroSlides.id, id));
  } else {
    await db.insert(heroSlides).values(data);
  }

  await bumpContentVersionAndRevalidate([CACHE_TAGS.HERO], ["/"]);
  return { ok: true };
}

export async function deleteHeroSlide(id: number) {
  await assertAdminAction();
  const [existing] = await db
    .select()
    .from(heroSlides)
    .where(eq(heroSlides.id, id))
    .limit(1);

  if (existing?.imagePublicId) {
    await deleteCloudinaryAsset(existing.imagePublicId, "image");
  }

  await db.delete(heroSlides).where(eq(heroSlides.id, id));
  await bumpContentVersionAndRevalidate([CACHE_TAGS.HERO], ["/"]);
  return { ok: true };
}

export async function toggleHeroSlidePublish(id: number, isPublished: boolean) {
  await assertAdminAction();
  await db
    .update(heroSlides)
    .set({ isPublished, updatedAt: new Date() })
    .where(eq(heroSlides.id, id));
  await bumpContentVersionAndRevalidate([CACHE_TAGS.HERO], ["/"]);
  return { ok: true };
}

export async function reorderHeroSlides(orderedIds: number[]) {
  await assertAdminAction();
  for (let i = 0; i < orderedIds.length; i++) {
    await db
      .update(heroSlides)
      .set({ sortOrder: i + 1, updatedAt: new Date() })
      .where(eq(heroSlides.id, orderedIds[i]));
  }
  await bumpContentVersionAndRevalidate([CACHE_TAGS.HERO], ["/"]);
  return { ok: true };
}
