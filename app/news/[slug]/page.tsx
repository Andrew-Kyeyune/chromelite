import Link from "next/link";
import { notFound } from "next/navigation";
import { POSTS, formatDate } from "@/lib/data";
import { pageMeta, breadcrumbSchema } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { resolveImage } from "@/lib/images";
import { Img, CtaBand, JsonLd, PostCard } from "@/components/ui";

export const dynamicParams = false;

export function generateStaticParams() {
  // Static export needs at least one path; a placeholder is filtered out by notFound() when there are no posts.
  return POSTS.length ? POSTS.map((p) => ({ slug: p.slug })) : [{ slug: "coming-soon" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = POSTS.find((x) => x.slug === slug);
  if (!p) return {};
  const meta = pageMeta({ title: p.title, description: p.excerpt, path: `/news/${p.slug}/`, keywords: p.tags, image: resolveImage(p.cover).endsWith(".svg") ? undefined : resolveImage(p.cover) });
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", publishedTime: p.date, authors: [p.author] } };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = POSTS.find((x) => x.slug === slug);
  if (!post) notFound();
  const more = POSTS.filter((x) => x.slug !== post.slug).slice(0, 3);
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "News", path: "/news/" }, { name: post.title, path: `/news/${post.slug}/` }])} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.excerpt,
        datePublished: post.date, dateModified: post.date, image: `${SITE.url}${resolveImage(post.cover)}`,
        author: { "@type": post.author === SITE.shortName || post.author === SITE.name ? "Organization" : "Person", name: post.author },
        publisher: { "@id": `${SITE.url}/#organization` }, mainEntityOfPage: `${SITE.url}/news/${post.slug}/`, keywords: post.tags.join(", "),
      }} />
      <article>
        <header className="post-hero">
          <div className="container narrow">
            <nav aria-label="Breadcrumb" className="crumbs"><span><Link href="/">Home</Link> /</span><span><Link href="/news/">News</Link> /</span><span aria-current="page">Article</span></nav>
            <h1>{post.title}</h1>
            <p className="post-meta light">By {post.author} · <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} min read</p>
          </div>
        </header>
        <div className="container narrow">
          <figure className="figure post-cover"><Img name={post.cover} alt={post.title} eager /></figure>
          <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
          {post.tags.length > 0 && <p className="tags" style={{ marginTop: 32 }}>{post.tags.map((t) => <span className="chip dark" key={t}>{t}</span>)}</p>}
        </div>
      </article>
      {more.length > 0 && (
        <section className="section">
          <div className="container">
            <h2 style={{ marginBottom: 28 }}>More <span className="accent">articles</span></h2>
            <div className="grid g3">{more.map((p) => <PostCard key={p.slug} post={p} />)}</div>
          </div>
        </section>
      )}
      <CtaBand />
    </>
  );
}
