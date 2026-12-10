import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull().default("Administrator"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const contentVersion = pgTable("content_version", {
  id: integer("id").primaryKey().default(1),
  version: integer("version").notNull().default(1),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().default(1),
  collegeName: text("college_name").notNull(),
  tagline: text("tagline").notNull(),
  logoUrl: text("logo_url").notNull().default(""),
  logoPublicId: text("logo_public_id").notNull().default(""),
  faviconUrl: text("favicon_url").notNull().default(""),
  faviconPublicId: text("favicon_public_id").notNull().default(""),
  address: text("address").notNull(),
  phones: jsonb("phones").$type<string[]>().notNull().default([]),
  whatsappNumber: text("whatsapp_number").notNull(),
  email: text("email").notNull(),
  domain: text("domain").notNull(),
  mapEmbedUrl: text("map_embed_url").notNull().default(""),
  mapLinkUrl: text("map_link_url").notNull().default(""),
  footerText: text("footer_text").notNull(),
  copyrightText: text("copyright_text").notNull(),
  headerCtaLabel: text("header_cta_label").notNull(),
  headerCtaLink: text("header_cta_link").notNull(),
  seoTitle: text("seo_title").notNull().default(""),
  seoDescription: text("seo_description").notNull().default(""),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const heroSlides = pgTable("hero_slides", {
  id: serial("id").primaryKey(),
  heading: text("heading").notNull(),
  subheading: text("subheading").notNull(),
  imageUrl: text("image_url").notNull(),
  imagePublicId: text("image_public_id").notNull().default(""),
  primaryCtaLabel: text("primary_cta_label").notNull().default(""),
  primaryCtaLink: text("primary_cta_link").notNull().default(""),
  secondaryCtaLabel: text("secondary_cta_label").notNull().default(""),
  secondaryCtaLink: text("secondary_cta_link").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const homeConfig = pgTable("home_config", {
  id: integer("id").primaryKey().default(1),
  welcomeBadge: text("welcome_badge").notNull(),
  welcomeHeading: text("welcome_heading").notNull(),
  welcomeBody: text("welcome_body").notNull(),
  welcomeImageUrl: text("welcome_image_url").notNull().default(""),
  welcomeImagePublicId: text("welcome_image_public_id").notNull().default(""),
  welcomeCtaLabel: text("welcome_cta_label").notNull(),
  welcomeCtaLink: text("welcome_cta_link").notNull(),
  coursesHeading: text("courses_heading").notNull(),
  coursesSubheading: text("courses_subheading").notNull(),
  whyChooseHeading: text("why_choose_heading").notNull(),
  whyChooseSubheading: text("why_choose_subheading").notNull(),
  facilitiesHeading: text("facilities_heading").notNull(),
  facilitiesSubheading: text("facilities_subheading").notNull(),
  noticesHeading: text("notices_heading").notNull(),
  noticesSubheading: text("notices_subheading").notNull(),
  galleryHeading: text("gallery_heading").notNull(),
  gallerySubheading: text("gallery_subheading").notNull(),
  ctaHeading: text("cta_heading").notNull(),
  ctaSubheading: text("cta_subheading").notNull(),
  ctaButtonLabel: text("cta_button_label").notNull(),
  ctaButtonLink: text("cta_button_link").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const homeHighlights = pgTable("home_highlights", {
  id: serial("id").primaryKey(),
  sectionType: text("section_type").notNull(), // 'why_choose' | 'facility'
  title: text("title").notNull(),
  description: text("description").notNull(),
  iconName: text("icon_name").notNull().default("Scale"),
  imageUrl: text("image_url").notNull().default(""),
  imagePublicId: text("image_public_id").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const aboutContent = pgTable("about_content", {
  id: integer("id").primaryKey().default(1),
  pageTitle: text("page_title").notNull(),
  pageSubtitle: text("page_subtitle").notNull(),
  introHeading: text("intro_heading").notNull(),
  introBody: text("intro_body").notNull(),
  introImageUrl: text("intro_image_url").notNull().default(""),
  introImagePublicId: text("intro_image_public_id").notNull().default(""),
  visionHeading: text("vision_heading").notNull(),
  visionBody: text("vision_body").notNull(),
  missionHeading: text("mission_heading").notNull(),
  missionBody: text("mission_body").notNull(),
  seoTitle: text("seo_title").notNull().default(""),
  seoDescription: text("seo_description").notNull().default(""),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const leadershipMessages = pgTable("leadership_messages", {
  id: serial("id").primaryKey(),
  roleKey: text("role_key").notNull().unique(), // 'director' | 'principal'
  name: text("name").notNull(),
  designation: text("designation").notNull(),
  message: text("message").notNull(),
  photoUrl: text("photo_url").notNull().default(""),
  photoPublicId: text("photo_public_id").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  duration: text("duration").notNull(),
  eligibility: text("eligibility").notNull(),
  shortDescription: text("short_description").notNull(),
  fullDescription: text("full_description").notNull().default(""),
  imageUrl: text("image_url").notNull().default(""),
  imagePublicId: text("image_public_id").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const notices = pgTable("notices", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull().default("General"),
  summary: text("summary").notNull(),
  content: text("content").notNull().default(""),
  attachmentUrl: text("attachment_url").notNull().default(""),
  attachmentPublicId: text("attachment_public_id").notNull().default(""),
  publishedDate: text("published_date").notNull(),
  isPinned: boolean("is_pinned").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const galleryAlbums = pgTable("gallery_albums", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull().default(""),
  coverUrl: text("cover_url").notNull().default(""),
  coverPublicId: text("cover_public_id").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const galleryItems = pgTable("gallery_items", {
  id: serial("id").primaryKey(),
  albumId: integer("album_id").references(() => galleryAlbums.id, {
    onDelete: "set null",
  }),
  mediaType: text("media_type").notNull(), // 'image' | 'video' | 'pdf'
  title: text("title").notNull(),
  caption: text("caption").notNull().default(""),
  category: text("category").notNull().default("Campus"),
  url: text("url").notNull(),
  publicId: text("public_id").notNull().default(""),
  resourceType: text("resource_type").notNull().default("image"), // 'image' | 'video' | 'raw'
  format: text("format").notNull().default(""),
  bytes: integer("bytes").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const contactContent = pgTable("contact_content", {
  id: integer("id").primaryKey().default(1),
  pageTitle: text("page_title").notNull(),
  pageSubtitle: text("page_subtitle").notNull(),
  officeHours: text("office_hours").notNull(),
  formHeading: text("form_heading").notNull(),
  formSubheading: text("form_subheading").notNull(),
  seoTitle: text("seo_title").notNull().default(""),
  seoDescription: text("seo_description").notNull().default(""),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const socialLinks = pgTable("social_links", {
  id: serial("id").primaryKey(),
  platform: text("platform").notNull().unique(), // 'whatsapp' | 'facebook' | 'instagram'
  label: text("label").notNull(),
  url: text("url").notNull().default(""),
  prefilledMessage: text("prefilled_message").notNull().default(""),
  isVisible: boolean("is_visible").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  course: text("course").notNull().default(""),
  message: text("message").notNull(),
  status: text("status").notNull().default("new"), // 'new' | 'contacted' | 'resolved' | 'archived'
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
