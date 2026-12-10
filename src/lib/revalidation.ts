import { revalidatePath, revalidateTag } from "next/cache";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { contentVersion } from "@/db/schema";

export const CACHE_TAGS = {
  ALL: "site-content",
  VERSION: "content-version",
  SETTINGS: "site-settings",
  HERO: "hero-slides",
  HOME: "home-content",
  ABOUT: "about-content",
  COURSES: "courses",
  NOTICES: "notices",
  GALLERY: "gallery",
  CONTACT: "contact-content",
  SOCIAL: "social-links",
} as const;

export async function bumpContentVersionAndRevalidate(
  tags: string[],
  paths: string[] = ["/", "/about", "/gallery", "/contact"]
): Promise<void> {
  try {
    await db
      .insert(contentVersion)
      .values({ id: 1, version: 2, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: contentVersion.id,
        set: {
          version: sql`${contentVersion.version} + 1`,
          updatedAt: new Date(),
        },
      });
  } catch (error) {
    console.error("Failed to bump content_version:", error);
  }

  const uniqueTags = Array.from(
    new Set([...tags, CACHE_TAGS.ALL, CACHE_TAGS.VERSION])
  );
  for (const tag of uniqueTags) {
    revalidateTag(tag, { expire: 0 });
  }

  for (const path of paths) {
    revalidatePath(path);
  }
}
