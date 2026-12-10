import type { Metadata } from "next";
import { Cinzel, Playfair_Display, Inter } from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://brilliantinstitute.space";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Brilliant Institute of Professional Studies | Gwalior (MP)",
    template: "%s | Brilliant Institute of Professional Studies",
  },
  description:
    "Brilliant Institute of Professional Studies, Kureri, Badagaon, near Devraj Hospital, Gwalior (MP) — B.Ed., D.Ed., and M.Ed. teacher education programs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${playfair.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-obsidian text-offwhite selection:bg-gold selection:text-obsidian">
        {children}
      </body>
    </html>
  );
}
