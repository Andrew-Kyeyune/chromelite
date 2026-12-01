// Company details live in content/settings/site.json and are edited through the CMS (Settings › Company details).
import site from "@/content/settings/site.json";

// STAGING is true for builds on Vercel (VERCEL=1) or when NEXT_PUBLIC_SITE_ENV=staging.
// Staging builds are hidden from search engines and show a "Staging" ribbon; production builds are not.
export const IS_STAGING = process.env.VERCEL === "1" || process.env.NEXT_PUBLIC_SITE_ENV === "staging";

export const SITE = {
  ...site,
  // Click-to-call links are generated from the phone numbers, so editors only maintain one list.
  phoneHref: site.phones.map((p) => `tel:${p.replace(/[^\d+]/g, "")}`),
  sameAs: (site.sameAs ?? []) as string[],
};

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/about/", label: "About" },
  { href: "/services/", label: "Services" },
  { href: "/industries/", label: "Industries" },
  { href: "/projects/", label: "Projects" },
  { href: "/news/", label: "News" },
  { href: "/contact/", label: "Contact" },
];
