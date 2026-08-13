import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { restaurants } from "@/lib/bite/data";
import { SITE_URL } from "@/lib/bite/seo";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "daily", priority: "1.0" },
          { path: "/search", changefreq: "weekly", priority: "0.8" },
          { path: "/offers", changefreq: "daily", priority: "0.8" },
          { path: "/saved", changefreq: "monthly", priority: "0.4" },
          { path: "/orders", changefreq: "monthly", priority: "0.4" },
          { path: "/cart", changefreq: "monthly", priority: "0.3" },
          { path: "/profile", changefreq: "monthly", priority: "0.3" },
          ...restaurants.map((r) => ({
            path: `/restaurant/${r.id}`,
            changefreq: "weekly" as const,
            priority: "0.9",
          })),
        ];

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${SITE_URL}${e.path}</loc>`,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
