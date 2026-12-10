import Link from "next/link";
import { count, eq } from "drizzle-orm";
import {
  GraduationCap,
  Bell,
  FolderOpen,
  Mail,
  Settings,
  Images,
  ArrowRight,
} from "lucide-react";
import { db } from "@/db";
import { courses, enquiries, galleryItems, notices } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth-guard";

export default async function AdminDashboardPage() {
  await requireAdminSession();

  let courseCount = 0;
  let noticeCount = 0;
  let galleryCount = 0;
  let newEnquiryCount = 0;

  try {
    const [c] = await db.select({ value: count() }).from(courses);
    const [n] = await db.select({ value: count() }).from(notices);
    const [g] = await db.select({ value: count() }).from(galleryItems);
    const [e] = await db
      .select({ value: count() })
      .from(enquiries)
      .where(eq(enquiries.status, "new"));

    courseCount = c?.value ?? 0;
    noticeCount = n?.value ?? 0;
    galleryCount = g?.value ?? 0;
    newEnquiryCount = e?.value ?? 0;
  } catch {
    // Database may not be migrated yet during initial setup
  }

  const stats = [
    {
      label: "Academic Courses",
      value: courseCount,
      href: "/admin/courses",
      icon: GraduationCap,
    },
    {
      label: "Published & Draft Notices",
      value: noticeCount,
      href: "/admin/notices",
      icon: Bell,
    },
    {
      label: "Gallery Media Items",
      value: galleryCount,
      href: "/admin/gallery",
      icon: FolderOpen,
    },
    {
      label: "New Enquiries",
      value: newEnquiryCount,
      href: "/admin/enquiries",
      icon: Mail,
    },
  ];

  const quickLinks = [
    {
      title: "Site Settings & Branding",
      desc: "Update logo, favicon, address, phones, email, and footer.",
      href: "/admin/settings",
      icon: Settings,
    },
    {
      title: "Hero Slider",
      desc: "Manage homepage banner slides, headings, and CTA buttons.",
      href: "/admin/hero",
      icon: Images,
    },
    {
      title: "Gallery & Media Upload",
      desc: "Upload photos, videos, and PDFs directly to Cloudinary.",
      href: "/admin/gallery",
      icon: FolderOpen,
    },
    {
      title: "Admission Enquiries",
      desc: "Review incoming student enquiries and export CSV reports.",
      href: "/admin/enquiries",
      icon: Mail,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-offwhite">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-offwhite/65">
          Manage all public pages, media assets, notices, and admission
          enquiries for Brilliant Institute of Professional Studies.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="group rounded-xl border border-gold/20 bg-charcoal p-5 transition hover:border-gold/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-offwhite/60">
                  {stat.label}
                </span>
                <Icon className="h-5 w-5 text-gold" />
              </div>
              <p className="mt-3 font-serif text-3xl font-bold text-offwhite">
                {stat.value}
              </p>
            </Link>
          );
        })}
      </div>

      <div>
        <h2 className="font-serif text-lg font-semibold text-gold-light mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-charcoal p-5 transition hover:border-gold/40"
              >
                <div className="flex items-start gap-3.5">
                  <div className="rounded-lg border border-gold/30 bg-obsidian p-2.5 text-gold">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-offwhite">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-offwhite/65 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-gold shrink-0 mt-1" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
