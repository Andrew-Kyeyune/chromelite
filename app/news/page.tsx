import Link from "next/link";
import { POSTS, PAGE_IMAGES } from "@/lib/data";
import { pageMeta, breadcrumbSchema } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { PageHero, CtaBand, JsonLd, PostCard } from "@/components/ui";

export const metadata = pageMeta({
  title: "News & Insights",
  description: "Company news, project updates and practical guides on IT, data analytics, design, marketing and signage for businesses and institutions in Uganda.",
  path: "/news/",
  keywords: ["Chromelite news", "technology insights Uganda", "business intelligence Uganda blog", "signage Kampala news"],
});

export default function NewsPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "News", path: "/news/" }])} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Blog", url: `${SITE.url}/news/`, name: "Chromelite News & Insights",
        publisher: { "@id": `${SITE.url}/#organization` },
        blogPost: POSTS.map((p) => ({ "@type": "BlogPosting", headline: p.title, datePublished: p.date, url: `${SITE.url}/news/${p.slug}/` })),
      }} />
      <PageHero
        image={PAGE_IMAGES.newsHero}
        crumbs={[{ href: "/", label: "Home" }, { label: "News" }]}
        eyebrow="News & insights"
        title={<>Ideas, updates <span className="accent">and practical guides.</span></>}
        lead="Project news from the Chromelite team, plus plain-language guides on systems, data, design and marketing for Ugandan organisations."
      />
      <section className="section">
        <div className="container">
          {POSTS.length ? (
            <div className="grid g3">{POSTS.map((p) => <PostCard key={p.slug} post={p} />)}</div>
          ) : (
            <p className="muted">New articles are on the way. In the meantime, <Link href="/contact/">get in touch</Link>.</p>
          )}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
