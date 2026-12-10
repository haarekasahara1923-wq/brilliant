"use server";

import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { homeConfig, homeHighlights } from "@/db/schema";
import { assertAdminAction } from "@/lib/auth-guard";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { sanitizeRichText } from "@/lib/sanitize";
import { bumpContentVersionAndRevalidate, CACHE_TAGS } from "@/lib/revalidation";

const homeConfigSchema = z.object({
  welcomeBadge: z.string().min(2),
  welcomeHeading: z.string().min(2),
  welcomeBody: z.string().min(10),
  welcomeImageUrl: z.string().optional().default(""),
  welcomeImagePublicId: z.string().optional().default(""),
  welcomeCtaLabel: z.string().min(1),
  welcomeCtaLink: z.string().min(1),
  coursesHeading: z.string().min(2),
  coursesSubheading: z.string().min(2),
  whyChooseHeading: z.string().min(2),
  whyChooseSubheading: z.string().min(2),
  facilitiesHeading: z.string().min(2),
  facilitiesSubheading: z.string().min(2),
  noticesHeading: z.string().min(2),
  noticesSubheading: z.string().min(2),
  galleryHeading: z.string().min(2),
  gallerySubheading: z.string().min(2),
  ctaHeading: z.string().min(2),
  ctaSubheading: z.string().min(2),
  ctaButtonLabel: z.string().min(1),
  ctaButtonLink: z.string().min(1),
});

const highlightSchema = z.object({
  id: z.number().optional(),
  sectionType: z.enum(["why_choose", "facility"]),
  title: z.string().min(2, "Title is required."),
  description: z.string().min(5, "Description is required."),
  iconName: z.string().default("Scale"),
  imageUrl: z.string().optional().default(""),
  imagePublicId: z.string().optional().default(""),
  sortOrder: z.number().int().default(0),
  isPublished: z.boolean().default(true),
});

export async function getHomeAdminData() {
  await assertAdminAction();
  const [config] = await db
    .select()
    .from(homeConfig)
    .where(eq(homeConfig.id, 1))
    .limit(1);
  const highlights = await db
    .select()
    .from(homeHighlights)
    .orderBy(asc(homeHighlights.sortOrder), asc(homeHighlights.id));
  return { config: config ?? null, highlights };
}

export async function updateHomeConfig(
  input: z.infer<typeof homeConfigSchema>
) {
  await assertAdminAction();
  const parsed = homeConfigSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid home page data.",
    };
  }

  const [existing] = await db
    .select()
    .from(homeConfig)
    .where(eq(homeConfig.id, 1))
    .limit(1);

  if (
    existing?.welcomeImagePublicId &&
    existing.welcomeImagePublicId !== parsed.data.welcomeImagePublicId
  ) {
    await deleteCloudinaryAsset(existing.welcomeImagePublicId, "image");
  }

  const sanitizedData = {
    ...parsed.data,
    welcomeBody: sanitizeRichText(parsed.data.welcomeBody),
    updatedAt: new Date(),
  };

  await db
    .insert(homeConfig)
    .values({ id: 1, ...sanitizedData })
    .onConflictDoUpdate({
      target: homeConfig.id,
      set: sanitizedData,
    });

  await bumpContentVersionAndRevalidate([CACHE_TAGS.HOME], ["/"]);
  return { ok: true };
}

export async function saveHomeHighlight(
  input: z.infer<typeof highlightSchema>
) {
  await assertAdminAction();
  const parsed = highlightSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid card data.",
    };
  }

  const { id, ...data } = parsed.data;
  if (id) {
    const [existing] = await db
      .select()
      .from(homeHighlights)
      .where(eq(homeHighlights.id, id))
      .limit(1);

    if (
      existing?.imagePublicId &&
      existing.imagePublicId !== data.imagePublicId
    ) {
      await deleteCloudinaryAsset(existing.imagePublicId, "image");
    }

    await db
      .update(homeHighlights)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(homeHighlights.id, id));
  } else {
    await db.insert(homeHighlights).values(data);
  }

  await bumpContentVersionAndRevalidate([CACHE_TAGS.HOME], ["/"]);
  return { ok: true };
}

export async function deleteHomeHighlight(id: number) {
  await assertAdminAction();
  const [existing] = await db
    .select()
    .from(homeHighlights)
    .where(eq(homeHighlights.id, id))
    .limit(1);

  if (existing?.imagePublicId) {
    await deleteCloudinaryAsset(existing.imagePublicId, "image");
  }

  await db.delete(homeHighlights).where(eq(homeHighlights.id, id));
  await bumpContentVersionAndRevalidate([CACHE_TAGS.HOME], ["/"]);
  return { ok: true };
}

export async function toggleHomeHighlightPublish(
  id: number,
  isPublished: boolean
) {
  await assertAdminAction();
  await db
    .update(homeHighlights)
    .set({ isPublished, updatedAt: new Date() })
    .where(eq(homeHighlights.id, id));
  await bumpContentVersionAndRevalidate([CACHE_TAGS.HOME], ["/"]);
  return { ok: true };
}

export async function reorderHomeHighlights(orderedIds: number[]) {
  await assertAdminAction();
  for (let i = 0; i < orderedIds.length; i++) {
    await db
      .update(homeHighlights)
      .set({ sortOrder: i + 1, updatedAt: new Date() })
      .where(eq(homeHighlights.id, orderedIds[i]));
  }
  await bumpContentVersionAndRevalidate([CACHE_TAGS.HOME], ["/"]);
  return { ok: true };
}
