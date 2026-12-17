import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/login", "/register"],
        disallow: ["/admin", "/user", "/api", "/payment"],
      },
    ],
    sitemap: "https://nofacelab.ai.id/sitemap.xml",
    host: "https://nofacelab.ai.id",
  };
}
