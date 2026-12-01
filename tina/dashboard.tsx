// Chromelite-branded home screen for the CMS (/admin), plus a light brand theme for the editor.
// Tina's built-in dashboard can't be replaced directly, so we register a "screen" and open it by default.
import React, { useEffect, useState } from "react";
import { useCMS, type TinaCMS } from "tinacms";

const RED = "#A51E25";
const DEEP = "#6E1218";
const SLATE = "#4A4D55";

type Tile = { label: string; hint: string; href: string; icon: string; countKey?: string };

const CONTENT: Tile[] = [
  { label: "Services", hint: "Five service pages, offerings, FAQs", href: "#/collections/services", icon: "M3 5h18v11H3zM8 20h8M12 16v4", countKey: "servicesConnection" },
  { label: "Projects", hint: "Case studies on Home and Projects", href: "#/collections/projects", icon: "M4 20V9l8-5 8 5v11M9 20v-6h6v6", countKey: "projectsConnection" },
  { label: "News / Blog", hint: "Articles, drafts and cover photos", href: "#/collections/posts", icon: "M5 4h11l3 3v13H5zM8 9h8M8 13h8M8 17h5", countKey: "postsConnection" },
  { label: "Team", hint: "Staff photos, roles and bios", href: "#/collections/team", icon: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M17 11a2.5 2.5 0 1 0 0-5M21 20c0-2.6-1.6-4.8-4-5.6", countKey: "teamConnection" },
  { label: "Testimonials", hint: "Client quotes (publish genuine ones only)", href: "#/collections/testimonials", icon: "M4 6h16v10H8l-4 4zM8 10h8", countKey: "testimonialsConnection" },
  { label: "Industries", hint: "Sectors on the Industries page", href: "#/collections/industries", icon: "M3 21h18M5 21V10l4-3v14M9 21V4l10 5v12M13 12h2M13 16h2", countKey: "industriesConnection" },
];

const SETTINGS: Tile[] = [
  { label: "Company details", hint: "Address, phones, emails, WhatsApp, TIN", href: "#/collections/edit/settings/site", icon: "M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" },
  { label: "Banners & gallery", hint: "Page banners and the Projects gallery", href: "#/collections/edit/pageImages/images", icon: "M3 5h18v14H3zM3 15l5-5 4 4 3-3 6 6M15.5 9.5h.01" },
  { label: "Home page", hint: "Key figures, steps, why us, FAQs", href: "#/collections/edit/home/home", icon: "M3 11l9-7 9 7M5 10v10h14V10" },
  { label: "About page", hint: "Values, journey, leadership", href: "#/collections/edit/about/about", icon: "M12 8h.01M11 12h1v5h1M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" },
];

const COUNT_QUERY = `{
  servicesConnection { totalCount } projectsConnection { totalCount } postsConnection { totalCount }
  teamConnection { totalCount } testimonialsConnection { totalCount } industriesConnection { totalCount }
  recent: postsConnection(first: 50) { edges { node { title date published _sys { filename } } } }
}`;

type Recent = { title: string; date?: string; published?: boolean; _sys: { filename: string } };

function Icon({ d, size = 22 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function Card({ t, count }: { t: Tile; count?: number }) {
  return (
    <a className="cl-tile" href={t.href}>
      <span className="cl-tile-ico"><Icon d={t.icon} /></span>
      <span className="cl-tile-text">
        <strong>{t.label}{typeof count === "number" && <em>{count}</em>}</strong>
        <span>{t.hint}</span>
      </span>
      <span className="cl-arrow" aria-hidden="true">→</span>
    </a>
  );
}

function Dashboard() {
  const cms = useCMS();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [recent, setRecent] = useState<Recent[]>([]);
  const isLocal = Boolean((cms.api as { tina?: { isLocalMode?: boolean } })?.tina?.isLocalMode);
  const site = typeof window !== "undefined" ? window.location.origin : "";

  useEffect(() => {
    const api = (cms.api as { tina?: { request: (q: string, o: { variables: object }) => Promise<Record<string, unknown>> } }).tina;
    if (!api) return;
    api
      .request(COUNT_QUERY, { variables: {} })
      .then((data) => {
        const c: Record<string, number> = {};
        for (const t of CONTENT) {
          const v = data?.[t.countKey!] as { totalCount?: number } | undefined;
          if (v && typeof v.totalCount === "number") c[t.countKey!] = v.totalCount;
        }
        setCounts(c);
        const edges = ((data?.recent as { edges?: { node: Recent }[] })?.edges ?? []).map((e) => e.node);
        edges.sort((a, b) => String(b.date ?? "").localeCompare(String(a.date ?? "")));
        setRecent(edges.slice(0, 4));
      })
      .catch(() => undefined);
  }, [cms]);

  return (
    <div className="cl-dash">
      <section className="cl-hero">
        <div className="cl-hero-text">
          <img src="/logo-allwhite.svg" alt="Chromelite Technologies" className="cl-logo" />
          <h1>{greeting()}. What would you like to update?</h1>
          <p>Edit pages, services, articles and photos for the Chromelite website. Every save is recorded in GitHub and appears on the staging site after the next build.</p>
          <div className="cl-actions">
            <a className="cl-btn cl-btn-light" href="#/collections/new/posts">+ New article</a>
            <a className="cl-btn cl-btn-ghost" href={`${site}/`} target="_blank" rel="noopener">View website ↗</a>
          </div>
        </div>
        <div className={`cl-mode ${isLocal ? "local" : "cloud"}`}>
          <span className="dot" />
          {isLocal ? "Local mode: saves go to files on this computer" : "Online mode: saves are committed to GitHub (develop)"}
        </div>
      </section>

      <div className="cl-grid-main">
        <div>
          <h2 className="cl-h2">Website content</h2>
          <div className="cl-tiles">
            {CONTENT.map((t) => <Card key={t.label} t={t} count={t.countKey ? counts[t.countKey] : undefined} />)}
          </div>

          <h2 className="cl-h2">Pages &amp; settings</h2>
          <div className="cl-tiles">
            {SETTINGS.map((t) => <Card key={t.label} t={t} />)}
          </div>
        </div>

        <aside className="cl-side">
          <div className="cl-panel">
            <h3>Latest articles</h3>
            {recent.length ? (
              <ul className="cl-recent">
                {recent.map((p) => (
                  <li key={p._sys.filename}>
                    <a href={`#/collections/edit/posts/${p._sys.filename}`}>{p.title}</a>
                    <span>
                      {p.date ? new Date(p.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "No date"}
                      {p.published === false && <b className="cl-draft">Draft</b>}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="cl-muted">No articles yet.</p>
            )}
            <a className="cl-link" href="#/collections/posts">All articles →</a>
          </div>

          <div className="cl-panel">
            <h3>How publishing works</h3>
            <ol className="cl-steps">
              <li><b>Save</b> here. The change is committed to <code>develop</code>.</li>
              <li><b>Check</b> it on staging, chromelite.vercel.app, after 1–2 minutes.</li>
              <li><b>Publish</b> with a pull request <code>develop → main</code> on GitHub.</li>
            </ol>
          </div>

          <div className="cl-panel cl-tip">
            <h3>Photo tip</h3>
            <p>Use landscape photos at least 1600 px wide and under 300 KB. Real Chromelite jobs (signs, workshop, installations) work better than stock.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

// Same shape as Tina's own screen plugins (createScreen is not exported publicly).
export const dashboardScreen = {
  __type: "screen" as const,
  name: "Dashboard",
  Icon: () => <Icon d="M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z" size={20} />,
  layout: "fullscreen",
  Component: Dashboard,
};

/** Brand colours for the editor, a page title and favicon, and opening the dashboard by default. */
export function applyBranding(cms: TinaCMS) {
  if (typeof document === "undefined") return;
  document.title = "Chromelite CMS";
  const icon = document.querySelector<HTMLLinkElement>("link[rel~='icon']") ?? document.head.appendChild(Object.assign(document.createElement("link"), { rel: "icon" }));
  icon.href = "/icon.svg";

  if (!document.getElementById("cl-brand")) {
    const style = document.createElement("style");
    style.id = "cl-brand";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  // Send the empty "Welcome to Tina" page to our dashboard instead.
  const toDashboard = () => {
    const h = window.location.hash;
    if (h === "" || h === "#" || h === "#/") window.location.replace("#/screens/dashboard");
  };
  toDashboard();
  window.addEventListener("hashchange", toDashboard);
  return cms;
}

const CSS = `
/* ---- Tina accents in Chromelite crimson ---- */
.bg-tina-orange { background-color: ${RED} !important; }
.bg-tina-orange-dark, .hover\\:bg-tina-orange-dark:hover { background-color: ${DEEP} !important; }
.bg-tina-orange-light { background-color: #F7DCDD !important; }
.text-tina-orange, .text-orange-500, .text-orange-600 { color: ${RED} !important; }
.text-tina-orange-dark { color: ${DEEP} !important; }
.bg-orange-500, .bg-orange-600 { background-color: ${RED} !important; }
.border-tina-orange, .border-orange-500 { border-color: ${RED} !important; }
.text-blue-500, .text-blue-600 { color: ${RED} !important; }
.hover\\:text-blue-400:hover, .hover\\:text-blue-500:hover { color: ${DEEP} !important; }

/* ---- Dashboard ---- */
.cl-dash { padding: 24px 32px 48px; max-width: 1280px; margin: 0 auto; font-family: inherit; color: #1d1f23; }
.cl-hero { position: relative; overflow: hidden; border-radius: 18px; padding: 36px 40px; color: #fff;
  background: linear-gradient(120deg, ${DEEP} 0%, ${RED} 55%, ${SLATE} 100%); display: flex; gap: 32px; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; }
.cl-hero::after { content: ""; position: absolute; right: -60px; top: -80px; width: 320px; height: 360px; opacity: .12;
  background: no-repeat center/contain url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 56 64'%3E%3Cpath d='M28 2 54 17v30L28 62 2 47V17z' fill='none' stroke='white' stroke-width='3'/%3E%3C/svg%3E"); pointer-events: none; }
.cl-hero-text { max-width: 640px; position: relative; z-index: 1; }
.cl-logo { height: 34px; width: auto; margin-bottom: 22px; }
.cl-hero h1 { font-size: 28px; line-height: 1.2; font-weight: 800; margin: 0 0 10px; color: #fff; }
.cl-hero p { color: #F7DCDD; font-size: 15px; line-height: 1.6; margin: 0; }
.cl-actions { display: flex; gap: 12px; margin-top: 22px; flex-wrap: wrap; }
.cl-btn { display: inline-flex; align-items: center; height: 42px; padding: 0 20px; border-radius: 999px; font-weight: 700; font-size: 14px; text-decoration: none; transition: transform .15s ease, background .15s ease; }
.cl-btn:hover { transform: translateY(-1px); }
.cl-btn-light { background: #fff; color: ${RED} !important; }
.cl-btn-ghost { border: 1.5px solid rgba(255,255,255,.7); color: #fff !important; }
.cl-btn-ghost:hover { background: rgba(255,255,255,.1); }
.cl-mode { position: relative; z-index: 1; display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; background: rgba(0,0,0,.25); border: 1px solid rgba(255,255,255,.2); padding: 8px 14px; border-radius: 999px; }
.cl-mode .dot { width: 8px; height: 8px; border-radius: 50%; background: #F2B33D; }
.cl-mode.cloud .dot { background: #4ADE80; }

.cl-grid-main { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 28px; margin-top: 28px; }
.cl-h2 { font-size: 13px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: ${SLATE}; margin: 8px 0 14px; display: flex; align-items: center; gap: 10px; }
.cl-h2::before { content: ""; width: 22px; height: 2px; background: ${RED}; }
.cl-tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 14px; margin-bottom: 30px; }
.cl-tile { display: flex; align-items: center; gap: 14px; background: #fff; border: 1px solid #E3E4E8; border-radius: 14px; padding: 18px; text-decoration: none; color: inherit !important;
  box-shadow: 0 2px 8px rgba(17,17,17,.04); transition: border-color .15s ease, box-shadow .15s ease, transform .15s ease; }
.cl-tile:hover { border-color: ${RED}; box-shadow: 0 10px 24px rgba(165,30,37,.12); transform: translateY(-2px); }
.cl-tile-ico { flex: none; width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; background: #FBEAEB; color: ${RED}; }
.cl-tile-text { display: grid; gap: 3px; min-width: 0; flex: 1; }
.cl-tile-text strong { font-size: 15px; font-weight: 700; color: #111; display: flex; align-items: center; gap: 8px; }
.cl-tile-text strong em { font-style: normal; font-size: 12px; font-weight: 700; color: ${SLATE}; background: #ECEDEF; border-radius: 999px; padding: 1px 9px; }
.cl-tile-text > span { font-size: 13px; color: #6B6E75; line-height: 1.4; }
.cl-arrow { color: #B8BAC0; font-size: 18px; transition: color .15s ease, transform .15s ease; }
.cl-tile:hover .cl-arrow { color: ${RED}; transform: translateX(3px); }

.cl-side { display: grid; gap: 16px; align-content: start; }
.cl-panel { background: #fff; border: 1px solid #E3E4E8; border-radius: 14px; padding: 20px 22px; }
.cl-panel h3 { font-size: 15px; font-weight: 800; margin: 0 0 12px; color: #111; }
.cl-recent { list-style: none; margin: 0 0 12px; padding: 0; display: grid; gap: 12px; }
.cl-recent li { display: grid; gap: 2px; padding-bottom: 12px; border-bottom: 1px solid #EFF0F2; }
.cl-recent li:last-child { border-bottom: 0; padding-bottom: 0; }
.cl-recent a { font-weight: 600; font-size: 14px; color: #111 !important; text-decoration: none; line-height: 1.35; }
.cl-recent a:hover { color: ${RED} !important; }
.cl-recent span { font-size: 12px; color: #8A8D93; display: flex; gap: 8px; align-items: center; }
.cl-draft { font-size: 11px; background: #FFF4D6; color: #8A5A00; padding: 1px 8px; border-radius: 999px; }
.cl-link { font-size: 13px; font-weight: 700; color: ${RED} !important; text-decoration: none; }
.cl-steps { margin: 0; padding-left: 20px; list-style: decimal; display: grid; gap: 10px; font-size: 13.5px; color: #44474E; line-height: 1.5; }
.cl-steps li::marker { color: ${RED}; font-weight: 800; }
.cl-steps code { font-size: 12px; background: #F1F2F4; padding: 1px 6px; border-radius: 6px; }
.cl-tip { background: #FBEAEB; border-color: #F2C9CB; }
.cl-tip p, .cl-muted { font-size: 13.5px; color: #5B5F66; line-height: 1.55; margin: 0; }
@media (max-width: 1000px) { .cl-grid-main { grid-template-columns: 1fr; } .cl-dash { padding: 16px; } .cl-hero { padding: 28px; } }
`;
