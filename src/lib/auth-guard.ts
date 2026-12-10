import { redirect } from "next/navigation";
import { auth } from "@/auth";

export async function requireAdminSession() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/admin/login");
  }
  return session;
}

export async function getAdminApiSession() {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  return session;
}

export async function assertAdminAction() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized: Admin session required.");
  }
  return session;
}
