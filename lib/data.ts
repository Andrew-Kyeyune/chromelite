// All website content is read at build time from the content/ folder, which the CMS edits.
// Each collection is a folder of JSON (or Markdown) files; singletons are single JSON files.
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { marked } from "marked";
import home from "@/content/pages/home.json";
import about from "@/content/pages/about.json";
import pageImages from "@/content/settings/images.json";

export type Offering = { title: string; text: string; image: string };
export type Faq = { q: string; a: string };
export type Service = {
  slug: string;
  num: string;
  order: number;
  name: string;
  short: string;
  icon: string;
  image: string;
  seoTitle: string;
  metaDescription: string;
  keywords: string[];
  lead: string;
  intro: string;
  offerings: Offering[];
  feature: { title: string; text: string; bullets: string[]; sideTitle: string; side: string[]; image: string };
  serve: string[];
  gains: string[];
  faqs: Faq[];
};
export type Project = { slug: string; order: number; title: string; client: string; scope: string; text: string; results: string[]; image: string };
export type Industry = { slug: string; order: number; title: string; challenge: string; text: string; image: string };
export type TeamMember = { slug: string; order: number; name: string; role: string; bio: string; photo: string; linkedin?: string; email?: string };
export type Testimonial = { slug: string; order: number; published: boolean; quote: string; name: string; role: string; company: string; logo?: string };
export type Post = { slug: string; title: string; date: string; excerpt: string; cover: string; tags: string[]; author: string; published: boolean; html: string; readingMinutes: number };

const CONTENT = path.join(process.cwd(), "content");

function readJsonFolder<T>(folder: string): T[] {
  const dir = path.join(CONTENT, folder);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => ({ slug: f.replace(/\.json$/, ""), ...JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) }))
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || String(a.slug).localeCompare(String(b.slug)));
}

export const SERVICES: Service[] = readJsonFolder<Service>("services").map((s, i) => ({
  ...s,
  num: String(i + 1).padStart(2, "0"),
  keywords: s.keywords ?? [],
  offerings: s.offerings ?? [],
  serve: s.serve ?? [],
  gains: s.gains ?? [],
  faqs: s.faqs ?? [],
}));
export const PROJECTS: Project[] = readJsonFolder<Project>("projects").map((p) => ({ ...p, results: p.results ?? [] }));
export const INDUSTRIES: Industry[] = readJsonFolder<Industry>("industries");
export const TEAM: TeamMember[] = readJsonFolder<TeamMember>("team");
export const TESTIMONIALS: Testimonial[] = readJsonFolder<Testimonial>("testimonials").filter((t) => t.published !== false);

export const PAGE_IMAGES = pageImages;
export const STATS = home.stats;
export const STEPS = home.steps;
export const WHY = home.why;
export const HOME_FAQS: Faq[] = home.faqs;
export const VALUES = about.values;
export const JOURNEY = about.journey;
export const COMPLIANCE = about.compliance;
export const DIRECTOR = { ...about.director, bio: about.director.bio.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) };

function readPosts(): Post[] {
  const dir = path.join(CONTENT, "posts");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => /\.mdx?$/.test(f))
    .map((f) => {
      const { data, content } = matter(fs.readFileSync(path.join(dir, f), "utf8"));
      const words = content.split(/\s+/).filter(Boolean).length;
      return {
        slug: f.replace(/\.mdx?$/, ""),
        title: data.title ?? "Untitled",
        date: data.date ? new Date(data.date).toISOString() : new Date(0).toISOString(),
        excerpt: data.excerpt ?? "",
        cover: data.cover ?? "/images/abstract_hex.svg",
        tags: data.tags ?? [],
        author: data.author ?? "Chromelite Technologies",
        published: data.published !== false,
        html: marked.parse(content, { async: false }) as string,
        readingMinutes: Math.max(1, Math.round(words / 200)),
      };
    })
    .filter((p) => p.published)
    .sort((a, b) => b.date.localeCompare(a.date));
}
export const POSTS: Post[] = readPosts();

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
