import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Skill Shop — Beli Satuan Skill Pack, Template & Aset AI",
  description:
    "Beli satuan skill pack AI, template video faceless, dan aset digital siap pakai di NO FACE Shop. Bayar instan via QRIS, link download langsung terkirim ke email.",
  alternates: {
    canonical: "/shop",
  },
  openGraph: {
    title: "NO FACE Shop — Skill Pack & Aset AI Siap Pakai",
    description:
      "Beli satuan skill pack & aset AI faceless lewat QRIS. Link download langsung terkirim otomatis ke email.",
    url: "https://nofacelab.ai.id/shop",
  },
};

export default function ShopLayout({ children }: { children: ReactNode }) {
  return children;
}
