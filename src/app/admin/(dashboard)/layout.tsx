import React, { Suspense } from "react";
import { requireAdminSession } from "@/lib/auth-guard";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { ToastProvider } from "@/components/ToastProvider";

async function AuthenticatedAdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminSession();

  return (
    <ToastProvider>
      <AdminSidebar adminEmail={session.user?.email || "Administrator"}>
        {children}
      </AdminSidebar>
    </ToastProvider>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-obsidian flex items-center justify-center text-sm text-offwhite/60">
          Loading Admin CMS...
        </div>
      }
    >
      <AuthenticatedAdminShell>{children}</AuthenticatedAdminShell>
    </Suspense>
  );
}
