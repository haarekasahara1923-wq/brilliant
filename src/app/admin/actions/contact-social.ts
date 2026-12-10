"use server";

import { asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { contactContent, enquiries, socialLinks } from "@/db/schema";
import { assertAdminAction } from "@/lib/auth-guard";
import { bumpContentVersionAndRevalidate, CACHE_TAGS } from "@/lib/revalidation";

const contactSchema = z.object({
  pageTitle: z.string().min(2),
  pageSubtitle: z.string().min(2),
  officeHours: z.string().min(2),
  formHeading: z.string().min(2),
  formSubheading: z.string().min(2),
  seoTitle: z.string().optional().default(""),
  seoDescription: z.string().optional().default(""),
});

export async function getContactAdminData() {
  await assertAdminAction();
  const [contact] = await db
    .select()
    .from(contactContent)
    .where(eq(contactContent.id, 1))
    .limit(1);
  return contact ?? null;
}

export async function updateContactContent(
  input: z.infer<typeof contactSchema>
) {
  await assertAdminAction();
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid contact page data.",
    };
  }

  await db
    .insert(contactContent)
    .values({ id: 1, ...parsed.data, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: contactContent.id,
      set: { ...parsed.data, updatedAt: new Date() },
    });

  await bumpContentVersionAndRevalidate([CACHE_TAGS.CONTACT], ["/contact"]);
  return { ok: true };
}

// --- SOCIAL LINKS ---

const socialSchema = z.object({
  id: z.number().optional(),
  platform: z.string().min(2),
  label: z.string().min(2),
  url: z.string().optional().default(""),
  prefilledMessage: z.string().optional().default(""),
  isVisible: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

export async function getSocialLinksAdmin() {
  await assertAdminAction();
  return db
    .select()
    .from(socialLinks)
    .orderBy(asc(socialLinks.sortOrder), asc(socialLinks.id));
}

export async function saveSocialLink(input: z.infer<typeof socialSchema>) {
  await assertAdminAction();
  const parsed = socialSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid social link data.",
    };
  }

  const { id, ...data } = parsed.data;
  if (id) {
    await db
      .update(socialLinks)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(socialLinks.id, id));
  } else {
    await db
      .insert(socialLinks)
      .values(data)
      .onConflictDoUpdate({
        target: socialLinks.platform,
        set: { ...data, updatedAt: new Date() },
      });
  }

  await bumpContentVersionAndRevalidate(
    [CACHE_TAGS.SOCIAL],
    ["/", "/about", "/gallery", "/contact"]
  );
  return { ok: true };
}

export async function toggleSocialVisibility(id: number, isVisible: boolean) {
  await assertAdminAction();
  await db
    .update(socialLinks)
    .set({ isVisible, updatedAt: new Date() })
    .where(eq(socialLinks.id, id));
  await bumpContentVersionAndRevalidate(
    [CACHE_TAGS.SOCIAL],
    ["/", "/about", "/gallery", "/contact"]
  );
  return { ok: true };
}

// --- ENQUIRIES ---

export async function getEnquiriesAdmin() {
  await assertAdminAction();
  return db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
}

export async function updateEnquiryStatus(
  id: number,
  status: "new" | "contacted" | "resolved" | "archived"
) {
  await assertAdminAction();
  await db
    .update(enquiries)
    .set({ status, updatedAt: new Date() })
    .where(eq(enquiries.id, id));
  return { ok: true };
}

export async function deleteEnquiry(id: number) {
  await assertAdminAction();
  await db.delete(enquiries).where(eq(enquiries.id, id));
  return { ok: true };
}

export async function exportEnquiriesCsv(): Promise<string> {
  await assertAdminAction();
  const rows = await db
    .select()
    .from(enquiries)
    .orderBy(desc(enquiries.createdAt));

  const escape = (val: string) =>
    `"${(val || "").replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;

  const header = [
    "ID",
    "Name",
    "Phone",
    "Email",
    "Course",
    "Message",
    "Status",
    "Submitted At",
  ].join(",");

  const lines = rows.map((r) =>
    [
      r.id,
      escape(r.name),
      escape(r.phone),
      escape(r.email),
      escape(r.course),
      escape(r.message),
      escape(r.status),
      escape(r.createdAt.toISOString()),
    ].join(",")
  );

  return [header, ...lines].join("\n");
}
