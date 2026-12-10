import React from "react";
import {
  getCachedContentVersion,
  getPublicContactData,
  getPublicSiteSettings,
  getPublicSocialLinks,
} from "@/lib/public-data";
import { PublicHeader } from "@/components/public/PublicHeader";
import { PublicFooter } from "@/components/public/PublicFooter";
import { MobileBottomNav } from "@/components/public/MobileBottomNav";
import { FloatingCtas } from "@/components/public/FloatingCtas";
import { ContentVersionPoller } from "@/components/public/ContentVersionPoller";
import { ToastProvider } from "@/components/ToastProvider";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, social, version, contactData] = await Promise.all([
    getPublicSiteSettings(),
    getPublicSocialLinks(),
    getCachedContentVersion(),
    getPublicContactData(),
  ]);

  const collegeName =
    settings?.collegeName || "Brilliant Institute of Professional Studies";
  const tagline = settings?.tagline || "";
  const address = settings?.address || "";
  const phones = settings?.phones || [];
  const email = settings?.email || "";
  const footerText = settings?.footerText || "";
  const copyrightText = settings?.copyrightText || "";
  const headerCtaLabel = settings?.headerCtaLabel || "";
  const headerCtaLink = settings?.headerCtaLink || "";

  return (
    <ToastProvider>
      <div className="min-h-screen flex flex-col bg-obsidian text-offwhite">
        <PublicHeader
          collegeName={collegeName}
          tagline={tagline}
          logoUrl={settings?.logoUrl || ""}
          ctaLabel={headerCtaLabel}
          ctaLink={headerCtaLink}
          address={address}
          phones={phones}
          email={email}
        />
        <main className="flex-1">{children}</main>
        <PublicFooter
          collegeName={collegeName}
          address={address}
          phones={phones}
          email={email}
          footerText={footerText}
          copyrightText={copyrightText}
          mapEmbedUrl={settings?.mapEmbedUrl || ""}
          mapLinkUrl={settings?.mapLinkUrl || ""}
        />
        <MobileBottomNav enquiryHref={headerCtaLink || "/contact#enquiry"} />
        <FloatingCtas
          links={social}
          courses={contactData.courses}
          whatsappNumber={settings?.whatsappNumber || "917880164004"}
        />
        <ContentVersionPoller initialVersion={version} />
      </div>
    </ToastProvider>
  );
}
