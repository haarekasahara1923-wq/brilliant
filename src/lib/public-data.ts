import { cacheTag } from "next/cache";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseSeeded } from "@/db/ensure-seeded";
import {
  DEFAULT_ABOUT_CONTENT,
  DEFAULT_CONTACT_CONTENT,
  DEFAULT_COURSES,
  DEFAULT_GALLERY_ALBUMS,
  DEFAULT_GALLERY_ITEMS,
  DEFAULT_HERO_SLIDES,
  DEFAULT_HOME_CONFIG,
  DEFAULT_HOME_HIGHLIGHTS,
  DEFAULT_LEADERSHIP_MESSAGES,
  DEFAULT_NOTICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SOCIAL_LINKS,
} from "@/db/default-content";
import {
  aboutContent,
  contactContent,
  contentVersion,
  courses,
  galleryAlbums,
  galleryItems,
  heroSlides,
  homeConfig,
  homeHighlights,
  leadershipMessages,
  notices,
  siteSettings,
  socialLinks,
} from "@/db/schema";
import { CACHE_TAGS } from "@/lib/revalidation";

export async function getCachedContentVersion(): Promise<number> {
  "use cache";
  cacheTag(CACHE_TAGS.VERSION);
  try {
    await ensureDatabaseSeeded();
    const [row] = await db
      .select({ version: contentVersion.version })
      .from(contentVersion)
      .where(eq(contentVersion.id, 1))
      .limit(1);
    return row?.version ?? 1;
  } catch {
    return 1;
  }
}

export async function getPublicSiteSettings() {
  "use cache";
  cacheTag(CACHE_TAGS.ALL, CACHE_TAGS.SETTINGS);
  try {
    await ensureDatabaseSeeded();
    const [row] = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);
    return row ?? DEFAULT_SITE_SETTINGS;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getPublicSocialLinks() {
  "use cache";
  cacheTag(CACHE_TAGS.ALL, CACHE_TAGS.SOCIAL);
  try {
    await ensureDatabaseSeeded();
    const rows = await db
      .select()
      .from(socialLinks)
      .orderBy(asc(socialLinks.sortOrder), asc(socialLinks.id));
    return rows.length > 0 ? rows : DEFAULT_SOCIAL_LINKS;
  } catch {
    return DEFAULT_SOCIAL_LINKS;
  }
}

export async function getPublicHomeData() {
  "use cache";
  cacheTag(
    CACHE_TAGS.ALL,
    CACHE_TAGS.HERO,
    CACHE_TAGS.HOME,
    CACHE_TAGS.COURSES,
    CACHE_TAGS.NOTICES,
    CACHE_TAGS.GALLERY
  );

  try {
    await ensureDatabaseSeeded();
    const [
      slides,
      [config],
      highlights,
      courseList,
      noticeList,
      galleryPreview,
    ] = await Promise.all([
      db
        .select()
        .from(heroSlides)
        .where(eq(heroSlides.isPublished, true))
        .orderBy(asc(heroSlides.sortOrder), asc(heroSlides.id)),
      db.select().from(homeConfig).where(eq(homeConfig.id, 1)).limit(1),
      db
        .select()
        .from(homeHighlights)
        .where(eq(homeHighlights.isPublished, true))
        .orderBy(asc(homeHighlights.sortOrder), asc(homeHighlights.id)),
      db
        .select()
        .from(courses)
        .where(eq(courses.isPublished, true))
        .orderBy(asc(courses.sortOrder), asc(courses.id)),
      db
        .select()
        .from(notices)
        .where(eq(notices.isPublished, true))
        .orderBy(
          desc(notices.isPinned),
          asc(notices.sortOrder),
          desc(notices.id)
        )
        .limit(6),
      db
        .select()
        .from(galleryItems)
        .where(eq(galleryItems.isPublished, true))
        .orderBy(asc(galleryItems.sortOrder), desc(galleryItems.id))
        .limit(6),
    ]);

    return {
      slides: slides.length > 0 ? slides : DEFAULT_HERO_SLIDES,
      config: config ?? DEFAULT_HOME_CONFIG,
      highlights: highlights.length > 0 ? highlights : DEFAULT_HOME_HIGHLIGHTS,
      courses: courseList.length > 0 ? courseList : DEFAULT_COURSES,
      notices: noticeList.length > 0 ? noticeList : DEFAULT_NOTICES,
      galleryPreview:
        galleryPreview.length > 0 ? galleryPreview : DEFAULT_GALLERY_ITEMS,
    };
  } catch {
    return {
      slides: DEFAULT_HERO_SLIDES,
      config: DEFAULT_HOME_CONFIG,
      highlights: DEFAULT_HOME_HIGHLIGHTS,
      courses: DEFAULT_COURSES,
      notices: DEFAULT_NOTICES,
      galleryPreview: DEFAULT_GALLERY_ITEMS,
    };
  }
}

export async function getPublicAboutData() {
  "use cache";
  cacheTag(CACHE_TAGS.ALL, CACHE_TAGS.ABOUT);
  try {
    await ensureDatabaseSeeded();
    const [[about], leaders] = await Promise.all([
      db.select().from(aboutContent).where(eq(aboutContent.id, 1)).limit(1),
      db
        .select()
        .from(leadershipMessages)
        .where(eq(leadershipMessages.isPublished, true))
        .orderBy(asc(leadershipMessages.sortOrder), asc(leadershipMessages.id)),
    ]);

    return {
      about: about ?? DEFAULT_ABOUT_CONTENT,
      leaders: leaders.length > 0 ? leaders : DEFAULT_LEADERSHIP_MESSAGES,
    };
  } catch {
    return {
      about: DEFAULT_ABOUT_CONTENT,
      leaders: DEFAULT_LEADERSHIP_MESSAGES,
    };
  }
}

export async function getPublicGalleryData() {
  "use cache";
  cacheTag(CACHE_TAGS.ALL, CACHE_TAGS.GALLERY);
  try {
    await ensureDatabaseSeeded();
    const [albums, items] = await Promise.all([
      db
        .select()
        .from(galleryAlbums)
        .where(eq(galleryAlbums.isPublished, true))
        .orderBy(asc(galleryAlbums.sortOrder), asc(galleryAlbums.id)),
      db
        .select()
        .from(galleryItems)
        .where(eq(galleryItems.isPublished, true))
        .orderBy(asc(galleryItems.sortOrder), desc(galleryItems.id)),
    ]);

    return {
      albums: albums.length > 0 ? albums : DEFAULT_GALLERY_ALBUMS,
      items: items.length > 0 ? items : DEFAULT_GALLERY_ITEMS,
    };
  } catch {
    return {
      albums: DEFAULT_GALLERY_ALBUMS,
      items: DEFAULT_GALLERY_ITEMS,
    };
  }
}

export async function getPublicContactData() {
  "use cache";
  cacheTag(CACHE_TAGS.ALL, CACHE_TAGS.CONTACT, CACHE_TAGS.COURSES);
  try {
    await ensureDatabaseSeeded();
    const [[contact], courseList] = await Promise.all([
      db
        .select()
        .from(contactContent)
        .where(eq(contactContent.id, 1))
        .limit(1),
      db
        .select({ id: courses.id, title: courses.title })
        .from(courses)
        .where(eq(courses.isPublished, true))
        .orderBy(asc(courses.sortOrder), asc(courses.id)),
    ]);

    return {
      contact: contact ?? DEFAULT_CONTACT_CONTENT,
      courses:
        courseList.length > 0
          ? courseList
          : DEFAULT_COURSES.map((c) => ({ id: c.id, title: c.title })),
    };
  } catch {
    return {
      contact: DEFAULT_CONTACT_CONTENT,
      courses: DEFAULT_COURSES.map((c) => ({ id: c.id, title: c.title })),
    };
  }
}
