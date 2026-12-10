"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { adminUsers, siteSettings } from "@/db/schema";
import { assertAdminAction } from "@/lib/auth-guard";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { bumpContentVersionAndRevalidate, CACHE_TAGS } from "@/lib/revalidation";

const siteSettingsSchema = z.object({
  collegeName: z.string().min(2, "College name is required."),
  tagline: z.string().min(2, "Tagline is required."),
  logoUrl: z.string().optional().default(""),
  logoPublicId: z.string().optional().default(""),
  faviconUrl: z.string().optional().default(""),
  faviconPublicId: z.string().optional().default(""),
  address: z.string().min(5, "Address is required."),
  phones: z
    .array(z.string().min(6))
    .min(1, "At least one phone number is required."),
  whatsappNumber: z.string().min(8, "WhatsApp number is required."),
  email: z.string().email("Valid email address is required."),
  domain: z.string().min(3, "Domain is required."),
  mapEmbedUrl: z.string().optional().default(""),
  mapLinkUrl: z.string().optional().default(""),
  footerText: z.string().min(5, "Footer text is required."),
  copyrightText: z.string().min(3, "Copyright text is required."),
  headerCtaLabel: z.string().min(2, "Header button label is required."),
  headerCtaLink: z.string().min(1, "Header button link is required."),
  seoTitle: z.string().optional().default(""),
  seoDescription: z.string().optional().default(""),
});

export async function getSiteSettingsAdmin() {
  await assertAdminAction();
  const [row] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, 1))
    .limit(1);
  return row ?? null;
}

export async function updateSiteSettings(
  input: z.infer<typeof siteSettingsSchema>
) {
  await assertAdminAction();
  const parsed = siteSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid settings data.",
    };
  }

  const [existing] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, 1))
    .limit(1);

  if (
    existing?.logoPublicId &&
    existing.logoPublicId !== parsed.data.logoPublicId
  ) {
    await deleteCloudinaryAsset(existing.logoPublicId, "image");
  }
  if (
    existing?.faviconPublicId &&
    existing.faviconPublicId !== parsed.data.faviconPublicId
  ) {
    await deleteCloudinaryAsset(existing.faviconPublicId, "image");
  }

  await db
    .insert(siteSettings)
    .values({
      id: 1,
      ...parsed.data,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: siteSettings.id,
      set: {
        ...parsed.data,
        updatedAt: new Date(),
      },
    });

  await bumpContentVersionAndRevalidate(
    [CACHE_TAGS.SETTINGS],
    ["/", "/about", "/gallery", "/contact"]
  );

  return { ok: true };
}

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters."),
    confirmPassword: z.string().min(8),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "New passwords do not match.",
    path: ["confirmPassword"],
  });

export async function changeAdminPassword(
  input: z.infer<typeof passwordSchema>
) {
  const session = await assertAdminAction();
  const parsed = passwordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid password input.",
    };
  }

  const userId = Number(session.user?.id);
  if (!userId) {
    return { ok: false, error: "Administrator account not found." };
  }
  const [user] = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.id, userId))
    .limit(1);

  if (!user) {
    return { ok: false, error: "Administrator account not found." };
  }

  const valid = await bcrypt.compare(
    parsed.data.currentPassword,
    user.passwordHash
  );
  if (!valid) {
    return { ok: false, error: "Current password is incorrect." };
  }

  const newHash = await bcrypt.hash(parsed.data.newPassword, 12);
  await db
    .update(adminUsers)
    .set({ passwordHash: newHash, updatedAt: new Date() })
    .where(eq(adminUsers.id, userId));

  return { ok: true };
}
