"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  GraduationCap,
  Images,
  Phone,
  MessageSquarePlus,
} from "lucide-react";

const TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/about", label: "About", icon: GraduationCap },
  { href: "/gallery", label: "Gallery", icon: Images },
  { href: "/contact", label: "Contact", icon: Phone },
];

export function MobileBottomNav({
  enquiryHref = "/contact#enquiry",
}: {
  enquiryHref?: string;
}) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-gold/30 bg-charcoal/95 backdrop-blur-lg shadow-[0_-8px_24px_rgba(0,0,0,0.65)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-center h-16 px-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active =
            tab.href === "/"
              ? pathname === "/"
              : pathname.startsWith(tab.href);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl active:scale-95 transition ${
                active
                  ? "text-gold"
                  : "text-offwhite/70 hover:text-offwhite"
              }`}
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition ${
                  active ? "bg-gold/20 ring-1 ring-gold/40" : ""
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
              </span>
              <span className="text-[10px] font-medium tracking-wide">
                {tab.label}
              </span>
            </Link>
          );
        })}

        <Link
          href={enquiryHref}
          className="flex flex-col items-center justify-center gap-1 py-1.5 active:scale-95 transition"
        >
          <span className="flex h-7 w-12 items-center justify-center rounded-full bg-gold text-obsidian shadow-md">
            <MessageSquarePlus className="h-4.5 w-4.5" />
          </span>
          <span className="text-[10px] font-semibold text-gold-light tracking-wide">
            Enquiry
          </span>
        </Link>
      </div>
    </nav>
  );
}
