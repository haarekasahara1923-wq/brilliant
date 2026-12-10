"use server";

import { asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { galleryAlbums, galleryItems } from "@/db/schema";
import { assertAdminAction } from "@/lib/auth-guard";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { bumpContentVersionAndRevalidate, CACHE_TAGS } from "@/lib/revalidation";

const albumSchema = z.object({
  id: z.number().optional(),
  title: z.string().min(2, "Album title is required."),
  slug: z.string().min(2),
  description: z.string().optional().default(""),
  coverUrl: z.string().optional().default(""),
  coverPublicId: z.string().optional().default(""),
  sortOrder: z.number().int().default(0),
  isPublished: z.boolean().default(true),
});

const itemSchema = z.object({
  id: z.number().optional(),
  albumId: z.number().nullable().optional(),
  mediaType: z.enum(["image", "video", "pdf"]),
  title: z.string().min(1, "Title is required."),
  caption: z.string().optional().default(""),
  category: z.string().min(1).default("Campus"),
  url: z.string().url("Valid media URL is required."),
  publicId: z.string().optional().default(""),
  resourceType: z.enum(["image", "video", "raw"]).default("image"),
  format: z.string().optional().default(""),
  bytes: z.number().int().optional().default(0),
  sortOrder: z.number().int().default(0),
  isPublished: z.boolean().default(true),
});

export async function getGalleryAdminData() {
  await assertAdminAction();
  const albums = await db
    .select()
    .from(galleryAlbums)
    .orderBy(asc(galleryAlbums.sortOrder), asc(galleryAlbums.id));
  const items = await db
    .select()
    .from(galleryItems)
    .orderBy(asc(galleryItems.sortOrder), desc(galleryItems.id));
  return { albums, items };
}

export async function saveGalleryAlbum(input: z.infer<typeof albumSchema>) {
  await assertAdminAction();
  const parsed = albumSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid album data.",
    };
  }

  const { id, ...data } = parsed.data;
  const cleanSlug =
    data.slug
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "") || `album-${Date.now()}`;

  if (id) {
    const [existing] = await db
      .select()
      .from(galleryAlbums)
      .where(eq(galleryAlbums.id, id))
      .limit(1);

    if (
      existing?.coverPublicId &&
      existing.coverPublicId !== data.coverPublicId
    ) {
      await deleteCloudinaryAsset(existing.coverPublicId, "image");
    }

    await db
      .update(galleryAlbums)
      .set({ ...data, slug: cleanSlug, updatedAt: new Date() })
      .where(eq(galleryAlbums.id, id));
  } else {
    await db.insert(galleryAlbums).values({ ...data, slug: cleanSlug });
  }

  await bumpContentVersionAndRevalidate([CACHE_TAGS.GALLERY], ["/gallery", "/"]);
  return { ok: true };
}

export async function deleteGalleryAlbum(id: number) {
  await assertAdminAction();
  const [existing] = await db
    .select()
    .from(galleryAlbums)
    .where(eq(galleryAlbums.id, id))
    .limit(1);

  if (existing?.coverPublicId) {
    await deleteCloudinaryAsset(existing.coverPublicId, "image");
  }

  await db.delete(galleryAlbums).where(eq(galleryAlbums.id, id));
  await bumpContentVersionAndRevalidate([CACHE_TAGS.GALLERY], ["/gallery", "/"]);
  return { ok: true };
}

export async function toggleAlbumPublish(id: number, isPublished: boolean) {
  await assertAdminAction();
  await db
    .update(galleryAlbums)
    .set({ isPublished, updatedAt: new Date() })
    .where(eq(galleryAlbums.id, id));
  await bumpContentVersionAndRevalidate([CACHE_TAGS.GALLERY], ["/gallery", "/"]);
  return { ok: true };
}

export async function saveGalleryItem(input: z.infer<typeof itemSchema>) {
  await assertAdminAction();
  const parsed = itemSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid media item.",
    };
  }

  const { id, ...data } = parsed.data;

  if (id) {
    const [existing] = await db
      .select()
      .from(galleryItems)
      .where(eq(galleryItems.id, id))
      .limit(1);

    if (existing?.publicId && existing.publicId !== data.publicId) {
      const oldResource =
        (existing.resourceType as "image" | "video" | "raw") || "image";
      await deleteCloudinaryAsset(existing.publicId, oldResource);
    }

    await db
      .update(galleryItems)
      .set({ ...data, albumId: data.albumId ?? null, updatedAt: new Date() })
      .where(eq(galleryItems.id, id));
  } else {
    await db
      .insert(galleryItems)
      .values({ ...data, albumId: data.albumId ?? null });
  }

  await bumpContentVersionAndRevalidate([CACHE_TAGS.GALLERY], ["/gallery", "/"]);
  return { ok: true };
}

export async function bulkCreateGalleryItems(
  items: Array<z.infer<typeof itemSchema>>
) {
  await assertAdminAction();
  const parsed = z.array(itemSchema).min(1).safeParse(items);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid media items.",
    };
  }

  await db.insert(galleryItems).values(
    parsed.data.map((item) => ({
      albumId: item.albumId ?? null,
      mediaType: item.mediaType,
      title: item.title,
      caption: item.caption,
      category: item.category,
      url: item.url,
      publicId: item.publicId,
      resourceType: item.resourceType,
      format: item.format,
      bytes: item.bytes,
      sortOrder: item.sortOrder,
      isPublished: item.isPublished,
    }))
  );

  await bumpContentVersionAndRevalidate([CACHE_TAGS.GALLERY], ["/gallery", "/"]);
  return { ok: true };
}

export async function deleteGalleryItem(id: number) {
  await assertAdminAction();
  const [existing] = await db
    .select()
    .from(galleryItems)
    .where(eq(galleryItems.id, id))
    .limit(1);

  if (existing?.publicId) {
    const resType =
      (existing.resourceType as "image" | "video" | "raw") || "image";
    await deleteCloudinaryAsset(existing.publicId, resType);
  }

  await db.delete(galleryItems).where(eq(galleryItems.id, id));
  await bumpContentVersionAndRevalidate([CACHE_TAGS.GALLERY], ["/gallery", "/"]);
  return { ok: true };
}

export async function toggleGalleryItemPublish(
  id: number,
  isPublished: boolean
) {
  await assertAdminAction();
  await db
    .update(galleryItems)
    .set({ isPublished, updatedAt: new Date() })
    .where(eq(galleryItems.id, id));
  await bumpContentVersionAndRevalidate([CACHE_TAGS.GALLERY], ["/gallery", "/"]);
  return { ok: true };
}

export async function reorderGalleryItems(orderedIds: number[]) {
  await assertAdminAction();
  for (let i = 0; i < orderedIds.length; i++) {
    await db
      .update(galleryItems)
      .set({ sortOrder: i + 1, updatedAt: new Date() })
      .where(eq(galleryItems.id, orderedIds[i]));
  }
  await bumpContentVersionAndRevalidate([CACHE_TAGS.GALLERY], ["/gallery", "/"]);
  return { ok: true };
}
