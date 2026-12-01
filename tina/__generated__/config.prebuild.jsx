// tina/config.ts
import { defineConfig } from "tinacms";

// tina/dashboard.tsx
import React, { useEffect, useState } from "react";
import { useCMS } from "tinacms";
var RED = "#A51E25";
var DEEP = "#6E1218";
var SLATE = "#4A4D55";
var CONTENT = [
  { label: "Services", hint: "Five service pages, offerings, FAQs", href: "#/collections/services", icon: "M3 5h18v11H3zM8 20h8M12 16v4", countKey: "servicesConnection" },
  { label: "Projects", hint: "Case studies on Home and Projects", href: "#/collections/projects", icon: "M4 20V9l8-5 8 5v11M9 20v-6h6v6", countKey: "projectsConnection" },
  { label: "News / Blog", hint: "Articles, drafts and cover photos", href: "#/collections/posts", icon: "M5 4h11l3 3v13H5zM8 9h8M8 13h8M8 17h5", countKey: "postsConnection" },
  { label: "Team", hint: "Staff photos, roles and bios", href: "#/collections/team", icon: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M17 11a2.5 2.5 0 1 0 0-5M21 20c0-2.6-1.6-4.8-4-5.6", countKey: "teamConnection" },
  { label: "Testimonials", hint: "Client quotes (publish genuine ones only)", href: "#/collections/testimonials", icon: "M4 6h16v10H8l-4 4zM8 10h8", countKey: "testimonialsConnection" },
  { label: "Industries", hint: "Sectors on the Industries page", href: "#/collections/industries", icon: "M3 21h18M5 21V10l4-3v14M9 21V4l10 5v12M13 12h2M13 16h2", countKey: "industriesConnection" }
];
var SETTINGS = [
  { label: "Company details", hint: "Address, phones, emails, WhatsApp, TIN", href: "#/collections/edit/settings/site", icon: "M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" },
  { label: "Banners & gallery", hint: "Page banners and the Projects gallery", href: "#/collections/edit/pageImages/images", icon: "M3 5h18v14H3zM3 15l5-5 4 4 3-3 6 6M15.5 9.5h.01" },
  { label: "Home page", hint: "Key figures, steps, why us, FAQs", href: "#/collections/edit/home/home", icon: "M3 11l9-7 9 7M5 10v10h14V10" },
  { label: "About page", hint: "Values, journey, leadership", href: "#/collections/edit/about/about", icon: "M12 8h.01M11 12h1v5h1M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" }
];
var COUNT_QUERY = `{
  servicesConnection { totalCount } projectsConnection { totalCount } postsConnection { totalCount }
  teamConnection { totalCount } testimonialsConnection { totalCount } industriesConnection { totalCount }
  recent: postsConnection(first: 50) { edges { node { title date published _sys { filename } } } }
}`;
function Icon({ d, size = 22 }) {
  return React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, React.createElement("path", { d }));
}
function greeting() {
  const h = (/* @__PURE__ */ new Date()).getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}
function Card({ t, count }) {
  return React.createElement("a", { className: "cl-tile", href: t.href }, React.createElement("span", { className: "cl-tile-ico" }, React.createElement(Icon, { d: t.icon })), React.createElement("span", { className: "cl-tile-text" }, React.createElement("strong", null, t.label, typeof count === "number" && React.createElement("em", null, count)), React.createElement("span", null, t.hint)), React.createElement("span", { className: "cl-arrow", "aria-hidden": "true" }, "\u2192"));
}
function Dashboard() {
  const cms = useCMS();
  const [counts, setCounts] = useState({});
  const [recent, setRecent] = useState([]);
  const isLocal = Boolean(cms.api?.tina?.isLocalMode);
  const site = typeof window !== "undefined" ? window.location.origin : "";
  useEffect(() => {
    const api = cms.api.tina;
    if (!api) return;
    api.request(COUNT_QUERY, { variables: {} }).then((data) => {
      const c = {};
      for (const t of CONTENT) {
        const v = data?.[t.countKey];
        if (v && typeof v.totalCount === "number") c[t.countKey] = v.totalCount;
      }
      setCounts(c);
      const edges = (data?.recent?.edges ?? []).map((e) => e.node);
      edges.sort((a, b) => String(b.date ?? "").localeCompare(String(a.date ?? "")));
      setRecent(edges.slice(0, 4));
    }).catch(() => void 0);
  }, [cms]);
  return React.createElement("div", { className: "cl-dash" }, React.createElement("section", { className: "cl-hero" }, React.createElement("div", { className: "cl-hero-text" }, React.createElement("img", { src: "/logo-allwhite.svg", alt: "Chromelite Technologies", className: "cl-logo" }), React.createElement("h1", null, greeting(), ". What would you like to update?"), React.createElement("p", null, "Edit pages, services, articles and photos for the Chromelite website. Every save is recorded in GitHub and appears on the staging site after the next build."), React.createElement("div", { className: "cl-actions" }, React.createElement("a", { className: "cl-btn cl-btn-light", href: "#/collections/new/posts" }, "+ New article"), React.createElement("a", { className: "cl-btn cl-btn-ghost", href: `${site}/`, target: "_blank", rel: "noopener" }, "View website \u2197"))), React.createElement("div", { className: `cl-mode ${isLocal ? "local" : "cloud"}` }, React.createElement("span", { className: "dot" }), isLocal ? "Local mode: saves go to files on this computer" : "Online mode: saves are committed to GitHub (develop)")), React.createElement("div", { className: "cl-grid-main" }, React.createElement("div", null, React.createElement("h2", { className: "cl-h2" }, "Website content"), React.createElement("div", { className: "cl-tiles" }, CONTENT.map((t) => React.createElement(Card, { key: t.label, t, count: t.countKey ? counts[t.countKey] : void 0 }))), React.createElement("h2", { className: "cl-h2" }, "Pages & settings"), React.createElement("div", { className: "cl-tiles" }, SETTINGS.map((t) => React.createElement(Card, { key: t.label, t })))), React.createElement("aside", { className: "cl-side" }, React.createElement("div", { className: "cl-panel" }, React.createElement("h3", null, "Latest articles"), recent.length ? React.createElement("ul", { className: "cl-recent" }, recent.map((p) => React.createElement("li", { key: p._sys.filename }, React.createElement("a", { href: `#/collections/edit/posts/${p._sys.filename}` }, p.title), React.createElement("span", null, p.date ? new Date(p.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "No date", p.published === false && React.createElement("b", { className: "cl-draft" }, "Draft"))))) : React.createElement("p", { className: "cl-muted" }, "No articles yet."), React.createElement("a", { className: "cl-link", href: "#/collections/posts" }, "All articles \u2192")), React.createElement("div", { className: "cl-panel" }, React.createElement("h3", null, "How publishing works"), React.createElement("ol", { className: "cl-steps" }, React.createElement("li", null, React.createElement("b", null, "Save"), " here. The change is committed to ", React.createElement("code", null, "develop"), "."), React.createElement("li", null, React.createElement("b", null, "Check"), " it on staging, chromelite.vercel.app, after 1\u20132 minutes."), React.createElement("li", null, React.createElement("b", null, "Publish"), " with a pull request ", React.createElement("code", null, "develop \u2192 main"), " on GitHub."))), React.createElement("div", { className: "cl-panel cl-tip" }, React.createElement("h3", null, "Photo tip"), React.createElement("p", null, "Use landscape photos at least 1600 px wide and under 300 KB. Real Chromelite jobs (signs, workshop, installations) work better than stock.")))));
}
var dashboardScreen = {
  __type: "screen",
  name: "Dashboard",
  Icon: () => React.createElement(Icon, { d: "M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z", size: 20 }),
  layout: "fullscreen",
  Component: Dashboard
};
function applyBranding(cms) {
  if (typeof document === "undefined") return;
  document.title = "Chromelite CMS";
  const icon = document.querySelector("link[rel~='icon']") ?? document.head.appendChild(Object.assign(document.createElement("link"), { rel: "icon" }));
  icon.href = "/icon.svg";
  if (!document.getElementById("cl-brand")) {
    const style = document.createElement("style");
    style.id = "cl-brand";
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  const toDashboard = () => {
    const h = window.location.hash;
    if (h === "" || h === "#" || h === "#/") window.location.replace("#/screens/dashboard");
  };
  toDashboard();
  window.addEventListener("hashchange", toDashboard);
  return cms;
}
var CSS = `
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

// tina/config.ts
var branch = process.env.NEXT_PUBLIC_TINA_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || process.env.GITHUB_BRANCH || "develop";
var slugify = (v) => (v || "untitled").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
var maxLen = (n) => (value) => value && value.length > n ? `Keep this under ${n} characters for search engines (currently ${value.length}).` : void 0;
var img = (name, label, description) => ({
  type: "image",
  name,
  label,
  description: description ?? "Upload a photo (landscape, at least 1600 px wide). Leave the illustration if you have no photo yet."
});
var order = { type: "number", name: "order", label: "Display order", description: "Lower numbers appear first." };
var textList = (name, label, description) => ({ type: "string", name, label, list: true, description });
var titleText = (name, label, itemLabel = "title") => ({
  type: "object",
  name,
  label,
  list: true,
  ui: { itemProps: (item) => ({ label: item?.[itemLabel] }) },
  fields: [
    { type: "string", name: "title", label: "Title" },
    { type: "string", name: "text", label: "Text", ui: { component: "textarea" } }
  ]
});
var faqList = (name, label) => ({
  type: "object",
  name,
  label,
  list: true,
  ui: { itemProps: (item) => ({ label: item?.q }) },
  fields: [
    { type: "string", name: "q", label: "Question" },
    { type: "string", name: "a", label: "Answer", ui: { component: "textarea" } }
  ]
});
var singleton = { allowedActions: { create: false, delete: false } };
var config_default = defineConfig({
  branch,
  clientId: process.env.NEXT_PUBLIC_TINA_CLIENT_ID || "",
  token: process.env.TINA_TOKEN || "",
  build: { outputFolder: "admin", publicFolder: "public" },
  cmsCallback: (cms) => {
    cms.plugins.add(dashboardScreen);
    applyBranding(cms);
    return cms;
  },
  media: { tina: { mediaRoot: "uploads", publicFolder: "public" } },
  schema: {
    collections: [
      // ---------- Settings ----------
      {
        name: "settings",
        label: "Settings \u203A Company details",
        path: "content/settings",
        format: "json",
        match: { include: "site" },
        ui: singleton,
        fields: [
          { type: "string", name: "name", label: "Registered name", isTitle: true, required: true },
          { type: "string", name: "shortName", label: "Short name" },
          { type: "string", name: "url", label: "Live website address", description: "Used for search engines and sharing links, e.g. https://www.chromelitedigital.co.ug" },
          { type: "string", name: "tagline", label: "Tagline" },
          { type: "string", name: "slogan", label: "Slogan" },
          { type: "string", name: "description", label: "Company description", ui: { component: "textarea" } },
          { type: "string", name: "metaDescription", label: "Home page search description", ui: { component: "textarea", validate: maxLen(160) } },
          { type: "string", name: "locale", label: "Locale", ui: { component: "hidden" } },
          {
            type: "object",
            name: "address",
            label: "Address",
            fields: [
              { type: "string", name: "street", label: "Street / building" },
              { type: "string", name: "area", label: "Area" },
              { type: "string", name: "locality", label: "City" },
              { type: "string", name: "poBox", label: "P.O. Box" },
              { type: "string", name: "countryName", label: "Country" },
              { type: "string", name: "country", label: "Country code", description: "Two letters, e.g. UG" }
            ]
          },
          textList("phones", "Phone numbers", "Write as +256 772 591 881. Click-to-call links are created automatically."),
          { type: "string", name: "whatsapp", label: "WhatsApp link", description: "Format: https://wa.me/256772591881" },
          textList("emails", "Email addresses", "The first one receives messages from the contact form."),
          { type: "object", name: "social", label: "Social media", fields: [{ type: "string", name: "handle", label: "Handle", description: "e.g. @chromelitetechnologies" }] },
          textList("sameAs", "Social profile links", "Full URLs of your Facebook, LinkedIn, X, Instagram or TikTok pages. They help Google connect your profiles to the website."),
          { type: "string", name: "director", label: "Director" },
          { type: "string", name: "tin", label: "TIN", description: "Shown on the contact page when filled in. Leave empty to hide it." }
        ]
      },
      {
        name: "pageImages",
        label: "Settings \u203A Page banners & gallery",
        path: "content/settings",
        format: "json",
        match: { include: "images" },
        ui: singleton,
        fields: [
          img("homeHero", "Home: main banner", "Wide photo, at least 2000 px. Text sits on the left, so keep the subject on the right."),
          img("homeBefore", "Home: before (shopfront)"),
          img("homeAfter", "Home: after (shopfront)"),
          img("homeWorkshop", "Home: workshop (portrait photo)"),
          img("aboutHero", "About: banner"),
          img("aboutWorkshop", "About: workshop (portrait photo)"),
          img("aboutDirector", "About: director portrait (portrait photo)"),
          img("servicesHero", "Services: banner"),
          img("industriesHero", "Industries: banner"),
          img("projectsHero", "Projects: banner"),
          img("newsHero", "News: banner"),
          img("teamHero", "Team: banner"),
          img("contactHero", "Contact: banner"),
          img("contactMap", "Contact: map or office photo"),
          {
            type: "object",
            name: "gallery",
            label: "Projects gallery",
            list: true,
            ui: { itemProps: (item) => ({ label: item?.caption }) },
            fields: [
              img("image", "Photo"),
              { type: "string", name: "caption", label: "Caption" },
              { type: "boolean", name: "large", label: "Show large", description: "Use for the first or best photo." }
            ]
          }
        ]
      },
      // ---------- Pages ----------
      {
        name: "home",
        label: "Pages \u203A Home",
        path: "content/pages",
        format: "json",
        match: { include: "home" },
        ui: singleton,
        fields: [
          {
            type: "object",
            name: "stats",
            label: "Key figures",
            list: true,
            ui: { itemProps: (item) => ({ label: `${item?.value ?? ""} ${item?.label ?? ""}` }) },
            fields: [
              { type: "string", name: "value", label: "Figure", description: "Short, e.g. 9+ or PPDA" },
              { type: "string", name: "label", label: "Label" }
            ]
          },
          titleText("steps", "How we work (steps)"),
          titleText("why", "Why choose us"),
          faqList("faqs", "Frequently asked questions")
        ]
      },
      {
        name: "about",
        label: "Pages \u203A About",
        path: "content/pages",
        format: "json",
        match: { include: "about" },
        ui: singleton,
        fields: [
          titleText("values", "Core values"),
          {
            type: "object",
            name: "journey",
            label: "Our journey",
            list: true,
            ui: { itemProps: (item) => ({ label: `${item?.stage}: ${item?.title}` }) },
            fields: [
              { type: "string", name: "stage", label: "Stage" },
              { type: "string", name: "title", label: "Title" },
              { type: "string", name: "text", label: "Text", ui: { component: "textarea" } },
              img("image", "Photo")
            ]
          },
          titleText("compliance", "Quality & compliance"),
          {
            type: "object",
            name: "director",
            label: "Leadership section",
            fields: [
              { type: "string", name: "name", label: "Name" },
              { type: "string", name: "role", label: "Role" },
              { type: "string", name: "bio", label: "Biography", description: "Leave a blank line between paragraphs.", ui: { component: "textarea" } }
            ]
          }
        ]
      },
      // ---------- Services ----------
      {
        name: "services",
        label: "Services",
        path: "content/services",
        format: "json",
        ui: { filename: { readonly: false, slugify: (v) => slugify(v?.name) } },
        fields: [
          { type: "string", name: "name", label: "Service name", isTitle: true, required: true },
          order,
          { type: "string", name: "icon", label: "Icon", options: [
            { value: "it", label: "Computer (IT)" },
            { value: "data", label: "Chart (data)" },
            { value: "design", label: "Pen (design)" },
            { value: "mkt", label: "Megaphone (marketing)" },
            { value: "sign", label: "Signboard" }
          ] },
          img("image", "Main image"),
          { type: "string", name: "short", label: "Short summary (cards)", ui: { component: "textarea" } },
          { type: "string", name: "seoTitle", label: "Search title", ui: { validate: maxLen(60) } },
          { type: "string", name: "metaDescription", label: "Search description", ui: { component: "textarea", validate: maxLen(160) } },
          textList("keywords", "Search keywords"),
          { type: "string", name: "lead", label: "Banner introduction", ui: { component: "textarea" } },
          { type: "string", name: "intro", label: "Overview paragraph", ui: { component: "textarea" } },
          {
            type: "object",
            name: "offerings",
            label: "What we offer",
            list: true,
            ui: { itemProps: (item) => ({ label: item?.title }) },
            fields: [
              { type: "string", name: "title", label: "Title" },
              { type: "string", name: "text", label: "Text", ui: { component: "textarea" } },
              img("image", "Photo")
            ]
          },
          {
            type: "object",
            name: "feature",
            label: "Feature section",
            fields: [
              { type: "string", name: "title", label: "Heading" },
              { type: "string", name: "text", label: "Text", ui: { component: "textarea" } },
              textList("bullets", "Bullet points"),
              { type: "string", name: "sideTitle", label: "Side box heading" },
              textList("side", "Side box items"),
              img("image", "Photo")
            ]
          },
          textList("serve", "Who we serve"),
          textList("gains", "What clients gain"),
          faqList("faqs", "Frequently asked questions")
        ]
      },
      // ---------- Projects & industries ----------
      {
        name: "projects",
        label: "Projects",
        path: "content/projects",
        format: "json",
        ui: { filename: { readonly: false, slugify: (v) => slugify(v?.title) } },
        fields: [
          { type: "string", name: "title", label: "Project title", isTitle: true, required: true },
          order,
          { type: "string", name: "client", label: "Client" },
          { type: "string", name: "scope", label: "Scope", description: "e.g. Rebranding and signage" },
          { type: "string", name: "text", label: "Description", ui: { component: "textarea" } },
          textList("results", "Key results"),
          img("image", "Photo")
        ]
      },
      {
        name: "industries",
        label: "Industries",
        path: "content/industries",
        format: "json",
        ui: { filename: { readonly: false, slugify: (v) => slugify(v?.title) } },
        fields: [
          { type: "string", name: "title", label: "Industry", isTitle: true, required: true },
          order,
          { type: "string", name: "challenge", label: "Typical challenge" },
          { type: "string", name: "text", label: "How we help", ui: { component: "textarea" } },
          img("image", "Photo")
        ]
      },
      // ---------- News ----------
      {
        name: "posts",
        label: "News / Blog",
        path: "content/posts",
        format: "md",
        ui: { filename: { readonly: false, slugify: (v) => slugify(v?.title) } },
        defaultItem: () => ({ date: (/* @__PURE__ */ new Date()).toISOString(), author: "Chromelite Technologies", published: true }),
        fields: [
          { type: "string", name: "title", label: "Title", isTitle: true, required: true },
          { type: "datetime", name: "date", label: "Publish date" },
          { type: "string", name: "excerpt", label: "Summary", description: "One or two sentences, shown on cards and in Google results.", ui: { component: "textarea", validate: maxLen(200) } },
          img("cover", "Cover photo"),
          { type: "string", name: "tags", label: "Tags", list: true },
          { type: "string", name: "author", label: "Author" },
          { type: "boolean", name: "published", label: "Show on website", description: "Switch off to keep this as a draft." },
          { type: "rich-text", name: "body", label: "Article", isBody: true }
        ]
      },
      // ---------- People ----------
      {
        name: "team",
        label: "Team",
        path: "content/team",
        format: "json",
        ui: { filename: { readonly: false, slugify: (v) => slugify(v?.name) } },
        fields: [
          { type: "string", name: "name", label: "Full name", isTitle: true, required: true },
          { type: "string", name: "role", label: "Role" },
          order,
          img("photo", "Photo", "Portrait (upright) photo, at least 800 px wide."),
          { type: "string", name: "bio", label: "Short bio", ui: { component: "textarea" } },
          { type: "string", name: "linkedin", label: "LinkedIn URL" },
          { type: "string", name: "email", label: "Email" }
        ]
      },
      {
        name: "testimonials",
        label: "Testimonials",
        path: "content/testimonials",
        format: "json",
        ui: { filename: { readonly: false, slugify: (v) => slugify(`${v?.name}-${v?.company}`) } },
        fields: [
          { type: "string", name: "name", label: "Client name", isTitle: true, required: true },
          { type: "boolean", name: "published", label: "Show on website", description: "Only publish genuine quotes that the client has approved." },
          { type: "string", name: "quote", label: "Quote", ui: { component: "textarea" } },
          { type: "string", name: "role", label: "Job title" },
          { type: "string", name: "company", label: "Organisation" },
          img("logo", "Organisation logo (optional)", "Square logo, PNG or SVG."),
          order
        ]
      }
    ]
  }
});
export {
  config_default as default
};
