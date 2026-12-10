import Link from "next/link";
import { MapPin, Phone, Mail, GraduationCap, ExternalLink } from "lucide-react";

interface PublicFooterProps {
  collegeName: string;
  address: string;
  phones: string[];
  email: string;
  footerText: string;
  copyrightText: string;
  mapEmbedUrl: string;
  mapLinkUrl: string;
}

export function PublicFooter({
  collegeName,
  address,
  phones,
  email,
  footerText,
  copyrightText,
  mapEmbedUrl,
  mapLinkUrl,
}: PublicFooterProps) {
  return (
    <footer className="border-t border-gold/25 bg-charcoal text-offwhite pb-24 md:pb-10">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 bg-obsidian text-gold">
                <GraduationCap className="h-4 w-4" />
              </div>
              <span className="font-serif text-lg font-bold text-offwhite">
                {collegeName}
              </span>
            </div>
            <p className="text-sm text-offwhite/70 leading-relaxed">
              {footerText}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-serif text-sm font-semibold uppercase tracking-wider text-gold">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-offwhite/75 hover:text-gold transition"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-offwhite/75 hover:text-gold transition"
                >
                  About Us & Leadership
                </Link>
              </li>
              <li>
                <Link
                  href="/#courses"
                  className="text-offwhite/75 hover:text-gold transition"
                >
                  Academic Programs
                </Link>
              </li>
              <li>
                <Link
                  href="/gallery"
                  className="text-offwhite/75 hover:text-gold transition"
                >
                  Campus Gallery
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-offwhite/75 hover:text-gold transition"
                >
                  Contact & Admission Enquiry
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-serif text-sm font-semibold uppercase tracking-wider text-gold">
              Campus Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-offwhite/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-gold shrink-0 mt-1" />
                <span>{address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-gold shrink-0 mt-1" />
                <div className="flex flex-wrap gap-x-2 gap-y-1">
                  {phones.map((phone, idx) => (
                    <a
                      key={phone}
                      href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                      className="hover:text-gold transition"
                    >
                      {phone}
                      {idx < phones.length - 1 ? "," : ""}
                    </a>
                  ))}
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-gold shrink-0" />
                <a
                  href={`mailto:${email}`}
                  className="hover:text-gold transition break-all"
                >
                  {email}
                </a>
              </li>
            </ul>
          </div>

          {/* Campus Map */}
          <div>
            <h3 className="font-serif text-sm font-semibold uppercase tracking-wider text-gold">
              Location Map
            </h3>
            <div className="mt-4 overflow-hidden rounded-lg border border-gold/25 bg-obsidian">
              {mapEmbedUrl ? (
                <iframe
                  title={`${collegeName} Location Map`}
                  src={mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-36 w-full border-0"
                />
              ) : (
                <div className="flex h-36 items-center justify-center p-4 text-xs text-offwhite/50">
                  Map preview available in Site Settings
                </div>
              )}
            </div>
            {mapLinkUrl && (
              <a
                href={mapLinkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-gold-light hover:underline"
              >
                Open in Google Maps
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-offwhite/55">
          <p>{copyrightText}</p>
          <p>
            <Link href="/sitemap.xml" className="hover:text-gold">
              Sitemap
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
