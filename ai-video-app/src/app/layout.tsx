import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { PlanetBackground } from "@/components/planet/PlanetBackground";
import { BRAND } from "@/config/brand";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: `${BRAND.name} — ${BRAND.tagline}`,
  description: BRAND.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={inter.variable}>
      <body>
        <PlanetBackground />
        <div className="page">{children}</div>
      </body>
    </html>
  );
}
