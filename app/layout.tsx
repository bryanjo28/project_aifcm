import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import AppToaster from "@/components/AppToaster";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nofacelab.ai.id"),
  title: {
    default: "NO FACE LAB — Kelas Video AI Faceless, Skill Pack & Galeri Prompt",
    template: "%s | NO FACE LAB",
  },
  description:
    "NO FACE LAB — Your Skills. Your Digital Empire. Belajar bikin konten faceless AI viral (misteri 9:16, stickman 2D, animasi 3D, motion graphics) lengkap dengan file skill siap pakai & 100+ galeri prompt.",
  keywords: [
    "NO FACE LAB",
    "kelas video AI",
    "konten faceless AI",
    "galeri prompt AI",
    "cara bikin video faceless TikTok",
    "animasi AI Indonesia",
    "motion 3D AI",
    "skill pack AI",
  ],
  authors: [{ name: "NO FACE LAB" }],
  creator: "NO FACE LAB",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://nofacelab.ai.id",
    siteName: "NO FACE LAB",
    title: "NO FACE LAB — Your Skills. Your Digital Empire.",
    description:
      "Bangun konten faceless AI viral tanpa tampil kamera. Akses kelas video praktik, file skill siap pakai, & 100+ galeri prompt siap salin.",
    images: [
      {
        url: "/brand/nofacelab-mascot.png",
        width: 1024,
        height: 1024,
        alt: "NO FACE LAB — AI × Tools × Experiments × Automation",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NO FACE LAB — Kelas Video AI Faceless & Galeri Prompt",
    description:
      "Bikin video faceless AI viral modal HP/laptop. Lengkap dengan file skill siap pakai & 100+ galeri prompt.",
    images: ["/brand/nofacelab-mascot.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/brand/nofacelab-mascot.png",
    apple: "/brand/nofacelab-mascot.png",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: "NO FACE LAB",
  url: "https://nofacelab.ai.id",
  logo: "https://nofacelab.ai.id/brand/nofacelab-mascot.png",
  description:
    "Platform kelas video AI faceless, file skill siap pakai, dan 100+ galeri prompt untuk kreator digital Indonesia.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://api.nofacelab.ai.id" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://api.nofacelab.ai.id" />
        <link rel="preconnect" href="https://cdn.nofacelab.ai.id" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://cdn.nofacelab.ai.id" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <AppToaster />
        <Analytics />
      </body>
    </html>
  );
}
