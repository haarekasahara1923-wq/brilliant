"use server";

import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { aboutContent, leadershipMessages } from "@/db/schema";
import { assertAdminAction } from "@/lib/auth-guard";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { sanitizeRichText } from "@/lib/sanitize";
import { bumpContentVersionAndRevalidate, CACHE_TAGS } from "@/lib/revalidation";

const aboutSchema = z.object({
  pageTitle: z.string().min(2),
  pageSubtitle: z.string().min(2),
  introHeading: z.string().min(2),
  introBody: z.string().min(10),
  introImageUrl: z.string().optional().default(""),
  introImagePublicId: z.string().optional().default(""),
  visionHeading: z.string().min(2),
  visionBody: z.string().min(5),
  missionHeading: z.string().min(2),
  missionBody: z.string().min(5),
  seoTitle: z.string().optional().default(""),
  seoDescription: z.string().optional().default(""),
});

const leadershipSchema = z.object({
  id: z.number().optional(),
  roleKey: z.string().min(2),
  name: z.string().min(2, "Name is required."),
  designation: z.string().min(2, "Designation is required."),
  message: z.string().min(10, "Message is required."),
  photoUrl: z.string().optional().default(""),
  photoPublicId: z.string().optional().default(""),
  sortOrder: z.number().int().default(0),
  isPublished: z.boolean().default(true),
});

export async function getAboutAdminData() {
  await assertAdminAction();
  const [about] = await db
    .select()
    .from(aboutContent)
    .where(eq(aboutContent.id, 1))
    .limit(1);
  const leaders = await db
    .select()
    .from(leadershipMessages)
    .orderBy(asc(leadershipMessages.sortOrder), asc(leadershipMessages.id));
  return { about: about ?? null, leaders };
}

export async function updateAboutContent(input: z.infer<typeof aboutSchema>) {
  await assertAdminAction();
  const parsed = aboutSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid about page data.",
    };
  }

  const [existing] = await db
    .select()
    .from(aboutContent)
    .where(eq(aboutContent.id, 1))
    .limit(1);

  if (
    existing?.introImagePublicId &&
    existing.introImagePublicId !== parsed.data.introImagePublicId
  ) {
    await deleteCloudinaryAsset(existing.introImagePublicId, "image");
  }

  const sanitized = {
    ...parsed.data,
    introBody: sanitizeRichText(parsed.data.introBody),
    visionBody: sanitizeRichText(parsed.data.visionBody),
    missionBody: sanitizeRichText(parsed.data.missionBody),
    updatedAt: new Date(),
  };

  await db
    .insert(aboutContent)
    .values({ id: 1, ...sanitized })
    .onConflictDoUpdate({
      target: aboutContent.id,
      set: sanitized,
    });

  await bumpContentVersionAndRevalidate([CACHE_TAGS.ABOUT], ["/about"]);
  return { ok: true };
}

export async function saveLeadershipMessage(
  input: z.infer<typeof leadershipSchema>
) {
  await assertAdminAction();
  const parsed = leadershipSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid leadership data.",
    };
  }

  const { id, ...data } = parsed.data;
  const sanitizedMessage = sanitizeRichText(data.message);

  if (id) {
    const [existing] = await db
      .select()
      .from(leadershipMessages)
      .where(eq(leadershipMessages.id, id))
      .limit(1);

    if (
      existing?.photoPublicId &&
      existing.photoPublicId !== data.photoPublicId
    ) {
      await deleteCloudinaryAsset(existing.photoPublicId, "image");
    }

    await db
      .update(leadershipMessages)
      .set({ ...data, message: sanitizedMessage, updatedAt: new Date() })
      .where(eq(leadershipMessages.id, id));
  } else {
    await db
      .insert(leadershipMessages)
      .values({ ...data, message: sanitizedMessage });
  }

  await bumpContentVersionAndRevalidate([CACHE_TAGS.ABOUT], ["/about"]);
  return { ok: true };
}

export async function toggleLeadershipPublish(
  id: number,
  isPublished: boolean
) {
  await assertAdminAction();
  await db
    .update(leadershipMessages)
    .set({ isPublished, updatedAt: new Date() })
    .where(eq(leadershipMessages.id, id));
  await bumpContentVersionAndRevalidate([CACHE_TAGS.ABOUT], ["/about"]);
  return { ok: true };
}
