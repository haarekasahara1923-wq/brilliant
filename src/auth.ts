import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { ensureAdminUserSeeded, ensureDatabaseSeeded } from "@/db/ensure-seeded";
import { adminUsers } from "@/db/schema";
import { checkRateLimit } from "@/lib/rate-limit";

class RateLimitedError extends CredentialsSignin {
  code = "RATE_LIMITED";
}

class DbNotReadyError extends CredentialsSignin {
  code = "DB_NOT_READY";
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24, // 24 hours
  },
  pages: {
    signIn: "/admin/login",
  },
  providers: [
    Credentials({
      name: "Admin Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const email = parsed.data.email.toLowerCase().trim();
        const ip =
          request?.headers?.get("x-forwarded-for")?.split(",")[0]?.trim() ||
          request?.headers?.get("x-real-ip") ||
          "unknown";

        const rate = checkRateLimit(
          `login:${ip}:${email}`,
          10,
          15 * 60 * 1000
        );
        if (!rate.allowed) {
          throw new RateLimitedError();
        }

        try {
          await ensureDatabaseSeeded();
          await ensureAdminUserSeeded();
        } catch (err) {
          console.error("Database check during login failed:", err);
          throw new DbNotReadyError();
        }

        let user;
        try {
          const rows = await db
            .select()
            .from(adminUsers)
            .where(eq(adminUsers.email, email))
            .limit(1);
          user = rows[0];
        } catch (err) {
          console.error("Admin lookup failed:", err);
          throw new DbNotReadyError();
        }

        if (!user) return null;

        const isValid = await bcrypt.compare(
          parsed.data.password,
          user.passwordHash
        );
        if (!isValid) return null;

        return {
          id: String(user.id),
          email: user.email,
          name: user.name,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.email = String(token.email ?? "");
        session.user.name = String(token.name ?? "Administrator");
      }
      return session;
    },
  },
});
