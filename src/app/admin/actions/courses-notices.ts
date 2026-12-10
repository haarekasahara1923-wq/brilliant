"use server";

import { asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { courses, notices } from "@/db/schema";
import { assertAdminAction } from "@/lib/auth-guard";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { sanitizeRichText } from "@/lib/sanitize";
import { bumpContentVersionAndRevalidate, CACHE_TAGS } from "@/lib/revalidation";

const courseSchema = z.object({
  id: z.number().optional(),
  title: z.string().min(2, "Course title is required."),
  slug: z.string().min(2, "Course slug is required."),
  duration: z.string().min(2, "Duration is required."),
  eligibility: z.string().min(2, "Eligibility is required."),
  shortDescription: z.string().min(10, "Short description is required."),
  fullDescription: z.string().optional().default(""),
  imageUrl: z.string().optional().default(""),
  imagePublicId: z.string().optional().default(""),
  sortOrder: z.number().int().default(0),
  isPublished: z.boolean().default(true),
});

export async function getCoursesAdmin() {
  await assertAdminAction();
  return db
    .select()
    .from(courses)
    .orderBy(asc(courses.sortOrder), asc(courses.id));
}

export async function saveCourse(input: z.infer<typeof courseSchema>) {
  await assertAdminAction();
  const parsed = courseSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid course data.",
    };
  }

  const { id, ...data } = parsed.data;
  const cleanSlug = data.slug
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "");

  const payload = {
    ...data,
    slug: cleanSlug || `course-${Date.now()}`,
    fullDescription: sanitizeRichText(data.fullDescription),
  };

  if (id) {
    const [existing] = await db
      .select()
      .from(courses)
      .where(eq(courses.id, id))
      .limit(1);

    if (
      existing?.imagePublicId &&
      existing.imagePublicId !== payload.imagePublicId
    ) {
      await deleteCloudinaryAsset(existing.imagePublicId, "image");
    }

    await db
      .update(courses)
      .set({ ...payload, updatedAt: new Date() })
      .where(eq(courses.id, id));
  } else {
    await db.insert(courses).values(payload);
  }

  await bumpContentVersionAndRevalidate([CACHE_TAGS.COURSES], ["/", "/contact"]);
  return { ok: true };
}

export async function deleteCourse(id: number) {
  await assertAdminAction();
  const [existing] = await db
    .select()
    .from(courses)
    .where(eq(courses.id, id))
    .limit(1);

  if (existing?.imagePublicId) {
    await deleteCloudinaryAsset(existing.imagePublicId, "image");
  }

  await db.delete(courses).where(eq(courses.id, id));
  await bumpContentVersionAndRevalidate([CACHE_TAGS.COURSES], ["/", "/contact"]);
  return { ok: true };
}

export async function toggleCoursePublish(id: number, isPublished: boolean) {
  await assertAdminAction();
  await db
    .update(courses)
    .set({ isPublished, updatedAt: new Date() })
    .where(eq(courses.id, id));
  await bumpContentVersionAndRevalidate([CACHE_TAGS.COURSES], ["/", "/contact"]);
  return { ok: true };
}

export async function reorderCourses(orderedIds: number[]) {
  await assertAdminAction();
  for (let i = 0; i < orderedIds.length; i++) {
    await db
      .update(courses)
      .set({ sortOrder: i + 1, updatedAt: new Date() })
      .where(eq(courses.id, orderedIds[i]));
  }
  await bumpContentVersionAndRevalidate([CACHE_TAGS.COURSES], ["/", "/contact"]);
  return { ok: true };
}

// --- NOTICES ---

const noticeSchema = z.object({
  id: z.number().optional(),
  title: z.string().min(3, "Notice title is required."),
  category: z.string().min(2).default("General"),
  summary: z.string().min(5, "Summary is required."),
  content: z.string().optional().default(""),
  attachmentUrl: z.string().optional().default(""),
  attachmentPublicId: z.string().optional().default(""),
  publishedDate: z.string().min(4, "Published date is required."),
  isPinned: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
  isPublished: z.boolean().default(true),
});

export async function getNoticesAdmin() {
  await assertAdminAction();
  return db
    .select()
    .from(notices)
    .orderBy(desc(notices.isPinned), asc(notices.sortOrder), desc(notices.id));
}

export async function saveNotice(input: z.infer<typeof noticeSchema>) {
  await assertAdminAction();
  const parsed = noticeSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid notice data.",
    };
  }

  const { id, ...data } = parsed.data;
  const payload = {
    ...data,
    content: sanitizeRichText(data.content),
  };

  if (id) {
    const [existing] = await db
      .select()
      .from(notices)
      .where(eq(notices.id, id))
      .limit(1);

    if (
      existing?.attachmentPublicId &&
      existing.attachmentPublicId !== payload.attachmentPublicId
    ) {
      await deleteCloudinaryAsset(existing.attachmentPublicId, "raw");
    }

    await db
      .update(notices)
      .set({ ...payload, updatedAt: new Date() })
      .where(eq(notices.id, id));
  } else {
    await db.insert(notices).values(payload);
  }

  await bumpContentVersionAndRevalidate([CACHE_TAGS.NOTICES], ["/"]);
  return { ok: true };
}

export async function deleteNotice(id: number) {
  await assertAdminAction();
  const [existing] = await db
    .select()
    .from(notices)
    .where(eq(notices.id, id))
    .limit(1);

  if (existing?.attachmentPublicId) {
    await deleteCloudinaryAsset(existing.attachmentPublicId, "raw");
  }

  await db.delete(notices).where(eq(notices.id, id));
  await bumpContentVersionAndRevalidate([CACHE_TAGS.NOTICES], ["/"]);
  return { ok: true };
}

export async function toggleNoticePublish(id: number, isPublished: boolean) {
  await assertAdminAction();
  await db
    .update(notices)
    .set({ isPublished, updatedAt: new Date() })
    .where(eq(notices.id, id));
  await bumpContentVersionAndRevalidate([CACHE_TAGS.NOTICES], ["/"]);
  return { ok: true };
}

export async function reorderNotices(orderedIds: number[]) {
  await assertAdminAction();
  for (let i = 0; i < orderedIds.length; i++) {
    await db
      .update(notices)
      .set({ sortOrder: i + 1, updatedAt: new Date() })
      .where(eq(notices.id, orderedIds[i]));
  }
  await bumpContentVersionAndRevalidate([CACHE_TAGS.NOTICES], ["/"]);
  return { ok: true };
}
