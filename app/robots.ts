import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/shop", "/login", "/terms", "/privacy"],
        disallow: ["/admin", "/user", "/api", "/payment", "/shop/order", "/register"],
      },
    ],
    sitemap: "https://nofacelab.ai.id/sitemap.xml",
    host: "https://nofacelab.ai.id",
  };
}
