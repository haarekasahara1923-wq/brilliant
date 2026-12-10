import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseTables } from "./ensure-tables";
import {
  adminUsers,
  contentVersion,
  siteSettings,
  heroSlides,
  homeConfig,
  homeHighlights,
  aboutContent,
  leadershipMessages,
  courses,
  notices,
  galleryAlbums,
  galleryItems,
  contactContent,
  socialLinks,
} from "./schema";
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
} from "./default-content";

let seedPromise: Promise<void> | null = null;

export async function seedDatabase(options?: { syncAdminPassword?: boolean }) {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminEmail && adminPassword) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    const existingAdmin = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, adminEmail.toLowerCase()));

    if (existingAdmin.length === 0) {
      await db.insert(adminUsers).values({
        email: adminEmail.toLowerCase(),
        passwordHash,
        name: "College Administrator",
      });
    } else if (options?.syncAdminPassword) {
      await db
        .update(adminUsers)
        .set({ passwordHash, updatedAt: new Date() })
        .where(eq(adminUsers.email, adminEmail.toLowerCase()));
    }
  }

  await db
    .insert(contentVersion)
    .values({ id: 1, version: 1 })
    .onConflictDoNothing();

  await db
    .insert(siteSettings)
    .values({
      id: 1,
      collegeName: DEFAULT_SITE_SETTINGS.collegeName,
      tagline: DEFAULT_SITE_SETTINGS.tagline,
      logoUrl: DEFAULT_SITE_SETTINGS.logoUrl,
      logoPublicId: DEFAULT_SITE_SETTINGS.logoPublicId,
      faviconUrl: DEFAULT_SITE_SETTINGS.faviconUrl,
      faviconPublicId: DEFAULT_SITE_SETTINGS.faviconPublicId,
      address: DEFAULT_SITE_SETTINGS.address,
      phones: DEFAULT_SITE_SETTINGS.phones,
      whatsappNumber: DEFAULT_SITE_SETTINGS.whatsappNumber,
      email: DEFAULT_SITE_SETTINGS.email,
      domain: DEFAULT_SITE_SETTINGS.domain,
      mapEmbedUrl: DEFAULT_SITE_SETTINGS.mapEmbedUrl,
      mapLinkUrl: DEFAULT_SITE_SETTINGS.mapLinkUrl,
      footerText: DEFAULT_SITE_SETTINGS.footerText,
      copyrightText: DEFAULT_SITE_SETTINGS.copyrightText,
      headerCtaLabel: DEFAULT_SITE_SETTINGS.headerCtaLabel,
      headerCtaLink: DEFAULT_SITE_SETTINGS.headerCtaLink,
      seoTitle: DEFAULT_SITE_SETTINGS.seoTitle,
      seoDescription: DEFAULT_SITE_SETTINGS.seoDescription,
    })
    .onConflictDoNothing();

  const existingSlides = await db.select().from(heroSlides).limit(1);
  if (existingSlides.length === 0) {
    await db.insert(heroSlides).values(
      DEFAULT_HERO_SLIDES.map((s) => ({
        heading: s.heading,
        subheading: s.subheading,
        imageUrl: s.imageUrl,
        imagePublicId: s.imagePublicId,
        primaryCtaLabel: s.primaryCtaLabel,
        primaryCtaLink: s.primaryCtaLink,
        secondaryCtaLabel: s.secondaryCtaLabel,
        secondaryCtaLink: s.secondaryCtaLink,
        sortOrder: s.sortOrder,
        isPublished: s.isPublished,
      }))
    );
  }

  await db
    .insert(homeConfig)
    .values({
      id: 1,
      welcomeBadge: DEFAULT_HOME_CONFIG.welcomeBadge,
      welcomeHeading: DEFAULT_HOME_CONFIG.welcomeHeading,
      welcomeBody: DEFAULT_HOME_CONFIG.welcomeBody,
      welcomeImageUrl: DEFAULT_HOME_CONFIG.welcomeImageUrl,
      welcomeImagePublicId: DEFAULT_HOME_CONFIG.welcomeImagePublicId,
      welcomeCtaLabel: DEFAULT_HOME_CONFIG.welcomeCtaLabel,
      welcomeCtaLink: DEFAULT_HOME_CONFIG.welcomeCtaLink,
      coursesHeading: DEFAULT_HOME_CONFIG.coursesHeading,
      coursesSubheading: DEFAULT_HOME_CONFIG.coursesSubheading,
      whyChooseHeading: DEFAULT_HOME_CONFIG.whyChooseHeading,
      whyChooseSubheading: DEFAULT_HOME_CONFIG.whyChooseSubheading,
      facilitiesHeading: DEFAULT_HOME_CONFIG.facilitiesHeading,
      facilitiesSubheading: DEFAULT_HOME_CONFIG.facilitiesSubheading,
      noticesHeading: DEFAULT_HOME_CONFIG.noticesHeading,
      noticesSubheading: DEFAULT_HOME_CONFIG.noticesSubheading,
      galleryHeading: DEFAULT_HOME_CONFIG.galleryHeading,
      gallerySubheading: DEFAULT_HOME_CONFIG.gallerySubheading,
      ctaHeading: DEFAULT_HOME_CONFIG.ctaHeading,
      ctaSubheading: DEFAULT_HOME_CONFIG.ctaSubheading,
      ctaButtonLabel: DEFAULT_HOME_CONFIG.ctaButtonLabel,
      ctaButtonLink: DEFAULT_HOME_CONFIG.ctaButtonLink,
    })
    .onConflictDoNothing();

  const existingHighlights = await db.select().from(homeHighlights).limit(1);
  if (existingHighlights.length === 0) {
    await db.insert(homeHighlights).values(
      DEFAULT_HOME_HIGHLIGHTS.map((h) => ({
        sectionType: h.sectionType,
        title: h.title,
        description: h.description,
        iconName: h.iconName,
        imageUrl: h.imageUrl,
        imagePublicId: h.imagePublicId,
        sortOrder: h.sortOrder,
        isPublished: h.isPublished,
      }))
    );
  }

  await db
    .insert(aboutContent)
    .values({
      id: 1,
      pageTitle: DEFAULT_ABOUT_CONTENT.pageTitle,
      pageSubtitle: DEFAULT_ABOUT_CONTENT.pageSubtitle,
      introHeading: DEFAULT_ABOUT_CONTENT.introHeading,
      introBody: DEFAULT_ABOUT_CONTENT.introBody,
      introImageUrl: DEFAULT_ABOUT_CONTENT.introImageUrl,
      introImagePublicId: DEFAULT_ABOUT_CONTENT.introImagePublicId,
      visionHeading: DEFAULT_ABOUT_CONTENT.visionHeading,
      visionBody: DEFAULT_ABOUT_CONTENT.visionBody,
      missionHeading: DEFAULT_ABOUT_CONTENT.missionHeading,
      missionBody: DEFAULT_ABOUT_CONTENT.missionBody,
      seoTitle: DEFAULT_ABOUT_CONTENT.seoTitle,
      seoDescription: DEFAULT_ABOUT_CONTENT.seoDescription,
    })
    .onConflictDoNothing();

  const existingLeaders = await db.select().from(leadershipMessages).limit(1);
  if (existingLeaders.length === 0) {
    await db.insert(leadershipMessages).values(
      DEFAULT_LEADERSHIP_MESSAGES.map((l) => ({
        roleKey: l.roleKey,
        name: l.name,
        designation: l.designation,
        message: l.message,
        photoUrl: l.photoUrl,
        photoPublicId: l.photoPublicId,
        sortOrder: l.sortOrder,
        isPublished: l.isPublished,
      }))
    );
  }

  const existingCourses = await db.select().from(courses).limit(1);
  if (existingCourses.length === 0) {
    await db.insert(courses).values(
      DEFAULT_COURSES.map((c) => ({
        title: c.title,
        slug: c.slug,
        duration: c.duration,
        eligibility: c.eligibility,
        shortDescription: c.shortDescription,
        fullDescription: c.fullDescription,
        imageUrl: c.imageUrl,
        imagePublicId: c.imagePublicId,
        sortOrder: c.sortOrder,
        isPublished: c.isPublished,
      }))
    );
  }

  const existingNotices = await db.select().from(notices).limit(1);
  if (existingNotices.length === 0) {
    await db.insert(notices).values(
      DEFAULT_NOTICES.map((n) => ({
        title: n.title,
        category: n.category,
        summary: n.summary,
        content: n.content,
        attachmentUrl: n.attachmentUrl,
        attachmentPublicId: n.attachmentPublicId,
        publishedDate: n.publishedDate,
        isPinned: n.isPinned,
        sortOrder: n.sortOrder,
        isPublished: n.isPublished,
      }))
    );
  }

  const existingAlbums = await db.select().from(galleryAlbums).limit(1);
  if (existingAlbums.length === 0) {
    const insertedAlbums = await db
      .insert(galleryAlbums)
      .values(
        DEFAULT_GALLERY_ALBUMS.map((a) => ({
          title: a.title,
          slug: a.slug,
          description: a.description,
          coverUrl: a.coverUrl,
          coverPublicId: a.coverPublicId,
          sortOrder: a.sortOrder,
          isPublished: a.isPublished,
        }))
      )
      .returning();

    const firstAlbumId = insertedAlbums[0]?.id ?? null;
    const secondAlbumId = insertedAlbums[1]?.id ?? null;

    await db.insert(galleryItems).values(
      DEFAULT_GALLERY_ITEMS.map((item, index) => ({
        albumId: index % 2 === 0 ? firstAlbumId : secondAlbumId,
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
  }

  await db
    .insert(contactContent)
    .values({
      id: 1,
      pageTitle: DEFAULT_CONTACT_CONTENT.pageTitle,
      pageSubtitle: DEFAULT_CONTACT_CONTENT.pageSubtitle,
      officeHours: DEFAULT_CONTACT_CONTENT.officeHours,
      formHeading: DEFAULT_CONTACT_CONTENT.formHeading,
      formSubheading: DEFAULT_CONTACT_CONTENT.formSubheading,
      seoTitle: DEFAULT_CONTACT_CONTENT.seoTitle,
      seoDescription: DEFAULT_CONTACT_CONTENT.seoDescription,
    })
    .onConflictDoNothing();

  const existingSocial = await db.select().from(socialLinks).limit(1);
  if (existingSocial.length === 0) {
    await db.insert(socialLinks).values(
      DEFAULT_SOCIAL_LINKS.map((s) => ({
        platform: s.platform,
        label: s.label,
        url: s.url,
        prefilledMessage: s.prefilledMessage,
        isVisible: s.isVisible,
        sortOrder: s.sortOrder,
      }))
    );
  }
}

export async function ensureAdminUserSeeded(): Promise<void> {
  if (!process.env.DATABASE_URL) return;
  await ensureDatabaseTables();
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) return;

  const existing = await db.select({ id: adminUsers.id }).from(adminUsers).limit(1);
  if (existing.length > 0) return;

  const passwordHash = await bcrypt.hash(adminPassword, 12);
  await db
    .insert(adminUsers)
    .values({
      email: adminEmail,
      passwordHash,
      name: "College Administrator",
    })
    .onConflictDoNothing();
}

export async function ensureDatabaseSeeded(): Promise<void> {
  if (!process.env.DATABASE_URL) return;
  try {
    await ensureDatabaseTables();
    const [existing] = await db
      .select({ id: siteSettings.id })
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);

    if (existing) return;

    if (!seedPromise) {
      seedPromise = seedDatabase({ syncAdminPassword: false }).finally(() => {
        seedPromise = null;
      });
    }
    await seedPromise;
  } catch {
    // Database may not be migrated yet; public readers fall back to DEFAULT_* content
  }
}
