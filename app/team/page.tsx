import Link from "next/link";
import { TEAM, PAGE_IMAGES } from "@/lib/data";
import { pageMeta, breadcrumbSchema } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { Img, PageHero, CtaBand, JsonLd, Testimonials } from "@/components/ui";

export const metadata = pageMeta({
  title: "Our Team",
  description: "Meet the Chromelite Technologies team in Kampala: technologists, data analysts, designers, marketers and fabrication specialists working as one accountable team.",
  path: "/team/",
  keywords: ["Chromelite team", "Andrew Kyeyune", "Kampala technology team"],
});

export default function TeamPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "About", path: "/about/" }, { name: "Team", path: "/team/" }])} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Organization", "@id": `${SITE.url}/#organization`,
        employee: TEAM.map((m) => ({ "@type": "Person", name: m.name, jobTitle: m.role, ...(m.linkedin ? { sameAs: [m.linkedin] } : {}) })),
      }} />
      <PageHero
        image={PAGE_IMAGES.teamHero}
        crumbs={[{ href: "/", label: "Home" }, { href: "/about/", label: "About" }, { label: "Team" }]}
        eyebrow="Our team"
        title={<>The people behind <span className="accent">every project.</span></>}
        lead="Systems, data, design, marketing and fabrication specialists working together, so you deal with one accountable team from brief to results."
      />
      <section className="section">
        <div className="container">
          <div className="grid g3">
            {TEAM.map((m) => (
              <article className="card team-card" key={m.slug}>
                <div className="team-photo"><Img name={m.photo} alt={`${m.name}, ${m.role}`} /></div>
                <div className="card-body">
                  <h2 className="h3">{m.name}</h2>
                  <p className="team-role">{m.role}</p>
                  {m.bio && <p>{m.bio}</p>}
                  {(m.linkedin || m.email) && (
                    <p className="team-links">
                      {m.linkedin && <a href={m.linkedin} target="_blank" rel="noopener">LinkedIn</a>}
                      {m.email && <a href={`mailto:${m.email}`}>Email</a>}
                    </p>
                  )}
                </div>
              </article>
            ))}
            <article className="card team-card join">
              <div className="card-body">
                <p className="eyebrow light">Careers</p>
                <h2 className="h3" style={{ color: "#fff" }}>Want to join us?</h2>
                <p>We are always glad to hear from talented developers, analysts, designers, marketers and fabricators in Uganda.</p>
                <Link className="btn btn-light" href="/contact/" style={{ marginTop: 18 }}>Get in touch</Link>
              </div>
            </article>
          </div>
        </div>
      </section>
      <Testimonials />
      <CtaBand />
    </>
  );
}
