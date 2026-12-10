"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  GraduationCap,
  LayoutDashboard,
  Settings,
  Images,
  Home,
  BookOpen,
  Bell,
  FolderOpen,
  Phone,
  Share2,
  Mail,
  KeyRound,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
  { href: "/admin/hero", label: "Hero Slider", icon: Images },
  { href: "/admin/home", label: "Home Page", icon: Home },
  { href: "/admin/about", label: "About & Leadership", icon: BookOpen },
  { href: "/admin/courses", label: "Courses", icon: GraduationCap },
  { href: "/admin/notices", label: "Notices", icon: Bell },
  { href: "/admin/gallery", label: "Gallery & Media", icon: FolderOpen },
  { href: "/admin/contact", label: "Contact Page", icon: Phone },
  { href: "/admin/social", label: "Social & Floating CTAs", icon: Share2 },
  { href: "/admin/enquiries", label: "Enquiries", icon: Mail },
  { href: "/admin/account", label: "Account Security", icon: KeyRound },
];

export function AdminSidebar({
  adminEmail,
  children,
}: {
  adminEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navList = (
    <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              active
                ? "bg-gold/15 text-gold border border-gold/30"
                : "text-offwhite/75 hover:bg-white/5 hover:text-offwhite"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  const sidebarFooter = (
    <div className="border-t border-gold/20 p-3 space-y-2">
      <div className="px-3 py-1.5">
        <p className="text-[11px] uppercase tracking-wider text-offwhite/45">
          Signed in as
        </p>
        <p className="truncate text-xs font-medium text-offwhite/85">
          {adminEmail}
        </p>
      </div>
      <Link
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-gold-light hover:bg-gold/10 transition"
      >
        <ExternalLink className="h-4 w-4" />
        View Public Site
      </Link>
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/admin/login" })}
        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/10 transition"
      >
        <LogOut className="h-4 w-4" />
        Sign Out
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-obsidian text-offwhite flex flex-col lg:flex-row">
      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between border-b border-gold/25 bg-charcoal px-4 py-3">
        <div className="flex items-center gap-2.5">
          <GraduationCap className="h-5 w-5 text-gold" />
          <span className="font-serif text-base font-semibold text-offwhite">
            Brilliant Admin
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="rounded-lg border border-gold/30 p-2 text-gold hover:bg-gold/10"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-charcoal border-r border-gold/25">
            <div className="flex items-center justify-between border-b border-gold/20 px-4 py-4">
              <div className="flex items-center gap-2.5">
                <GraduationCap className="h-5 w-5 text-gold" />
                <span className="font-serif text-base font-bold text-offwhite">
                  Brilliant Admin
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-offwhite/70 hover:text-offwhite"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {navList}
            {sidebarFooter}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-gold/20 bg-charcoal sticky top-0 h-screen">
        <div className="flex items-center gap-3 border-b border-gold/20 px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/40 bg-obsidian text-gold">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="font-serif text-sm font-bold text-offwhite truncate">
              Brilliant Institute
            </p>
            <p className="text-[11px] text-gold-light/80">Admin CMS</p>
          </div>
        </div>
        {navList}
        {sidebarFooter}
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
