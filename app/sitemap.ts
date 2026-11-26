import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { SERVICES, POSTS, TEAM } from "@/lib/data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: { path: string; priority: number; freq: "weekly" | "monthly"; date?: string }[] = [
    { path: "/", priority: 1, freq: "weekly" },
    { path: "/services/", priority: 0.9, freq: "monthly" },
    ...SERVICES.map((s) => ({ path: `/services/${s.slug}/`, priority: 0.9, freq: "monthly" as const })),
    { path: "/about/", priority: 0.7, freq: "monthly" },
    { path: "/industries/", priority: 0.7, freq: "monthly" },
    { path: "/projects/", priority: 0.7, freq: "monthly" },
    { path: "/contact/", priority: 0.8, freq: "monthly" },
    { path: "/news/", priority: 0.7, freq: "weekly" },
    ...(TEAM.length ? [{ path: "/team/", priority: 0.5, freq: "monthly" as const }] : []),
    ...POSTS.map((p) => ({ path: `/news/${p.slug}/`, priority: 0.6, freq: "monthly" as const, date: p.date })),
  ];
  return pages.map((p) => ({ url: `${SITE.url}${p.path}`, lastModified: p.date ? new Date(p.date) : now, changeFrequency: p.freq, priority: p.priority }));
}
