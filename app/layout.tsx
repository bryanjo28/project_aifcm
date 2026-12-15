import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "NO FACE LAB — Your Skills. Your Digital Empire.",
  description:
    "NO FACE LAB — AI × Tools × Experiments × Automation. Belajar bikin konten faceless AI, animasi stickman 2D, cerita anime, Motion 3D, file skill siap pakai, & galeri prompt.",
  icons: {
    icon: "/brand/nofacelab-mascot.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <AppToaster />
      </body>
    </html>
  );
}
