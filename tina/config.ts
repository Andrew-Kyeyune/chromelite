// TinaCMS configuration: defines what can be edited at /admin and which files each form writes to.
// Content lives in content/ (JSON + Markdown). Uploaded photos are committed to public/uploads/.
import { defineConfig, type TinaField } from "tinacms";
import { dashboardScreen, applyBranding } from "./dashboard";

// Edits are committed to this branch. On Vercel it follows the branch being deployed (develop = staging).
const branch =
  process.env.NEXT_PUBLIC_TINA_BRANCH ||
  process.env.VERCEL_GIT_COMMIT_REF ||
  process.env.GITHUB_BRANCH ||
  "develop";

const slugify = (v?: string) =>
  (v || "untitled")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const maxLen = (n: number) => (value?: string) =>
  value && value.length > n ? `Keep this under ${n} characters for search engines (currently ${value.length}).` : undefined;

const img = (name: string, label: string, description?: string): TinaField => ({
  type: "image",
  name,
  label,
  description: description ?? "Upload a photo (landscape, at least 1600 px wide). Leave the illustration if you have no photo yet.",
});
const order: TinaField = { type: "number", name: "order", label: "Display order", description: "Lower numbers appear first." };
const textList = (name: string, label: string, description?: string): TinaField => ({ type: "string", name, label, list: true, description });
const titleText = (name: string, label: string, itemLabel = "title"): TinaField => ({
  type: "object", name, label, list: true,
  ui: { itemProps: (item: Record<string, string>) => ({ label: item?.[itemLabel] }) },
  fields: [
    { type: "string", name: "title", label: "Title" },
    { type: "string", name: "text", label: "Text", ui: { component: "textarea" } },
  ],
});
const faqList = (name: string, label: string): TinaField => ({
  type: "object", name, label, list: true,
  ui: { itemProps: (item: Record<string, string>) => ({ label: item?.q }) },
  fields: [
    { type: "string", name: "q", label: "Question" },
    { type: "string", name: "a", label: "Answer", ui: { component: "textarea" } },
  ],
});
const singleton = { allowedActions: { create: false, delete: false } };

export default defineConfig({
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
        name: "settings", label: "Settings › Company details", path: "content/settings", format: "json",
        match: { include: "site" }, ui: singleton,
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
            type: "object", name: "address", label: "Address",
            fields: [
              { type: "string", name: "street", label: "Street / building" },
              { type: "string", name: "area", label: "Area" },
              { type: "string", name: "locality", label: "City" },
              { type: "string", name: "poBox", label: "P.O. Box" },
              { type: "string", name: "countryName", label: "Country" },
              { type: "string", name: "country", label: "Country code", description: "Two letters, e.g. UG" },
            ],
          },
          textList("phones", "Phone numbers", "Write as +256 772 591 881. Click-to-call links are created automatically."),
          { type: "string", name: "whatsapp", label: "WhatsApp link", description: "Format: https://wa.me/256772591881" },
          textList("emails", "Email addresses", "The first one receives messages from the contact form."),
          { type: "object", name: "social", label: "Social media", fields: [{ type: "string", name: "handle", label: "Handle", description: "e.g. @chromelitetechnologies" }] },
          textList("sameAs", "Social profile links", "Full URLs of your Facebook, LinkedIn, X, Instagram or TikTok pages. They help Google connect your profiles to the website."),
          { type: "string", name: "director", label: "Director" },
          { type: "string", name: "tin", label: "TIN", description: "Shown on the contact page when filled in. Leave empty to hide it." },
        ],
      },
      {
        name: "pageImages", label: "Settings › Page banners & gallery", path: "content/settings", format: "json",
        match: { include: "images" }, ui: singleton,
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
            type: "object", name: "gallery", label: "Projects gallery", list: true,
            ui: { itemProps: (item: Record<string, string>) => ({ label: item?.caption }) },
            fields: [
              img("image", "Photo"),
              { type: "string", name: "caption", label: "Caption" },
              { type: "boolean", name: "large", label: "Show large", description: "Use for the first or best photo." },
            ],
          },
        ],
      },
      // ---------- Pages ----------
      {
        name: "home", label: "Pages › Home", path: "content/pages", format: "json", match: { include: "home" }, ui: singleton,
        fields: [
          {
            type: "object", name: "stats", label: "Key figures", list: true,
            ui: { itemProps: (item: Record<string, string>) => ({ label: `${item?.value ?? ""} ${item?.label ?? ""}` }) },
            fields: [
              { type: "string", name: "value", label: "Figure", description: "Short, e.g. 9+ or PPDA" },
              { type: "string", name: "label", label: "Label" },
            ],
          },
          titleText("steps", "How we work (steps)"),
          titleText("why", "Why choose us"),
          faqList("faqs", "Frequently asked questions"),
        ],
      },
      {
        name: "about", label: "Pages › About", path: "content/pages", format: "json", match: { include: "about" }, ui: singleton,
        fields: [
          titleText("values", "Core values"),
          {
            type: "object", name: "journey", label: "Our journey", list: true,
            ui: { itemProps: (item: Record<string, string>) => ({ label: `${item?.stage}: ${item?.title}` }) },
            fields: [
              { type: "string", name: "stage", label: "Stage" },
              { type: "string", name: "title", label: "Title" },
              { type: "string", name: "text", label: "Text", ui: { component: "textarea" } },
              img("image", "Photo"),
            ],
          },
          titleText("compliance", "Quality & compliance"),
          {
            type: "object", name: "director", label: "Leadership section",
            fields: [
              { type: "string", name: "name", label: "Name" },
              { type: "string", name: "role", label: "Role" },
              { type: "string", name: "bio", label: "Biography", description: "Leave a blank line between paragraphs.", ui: { component: "textarea" } },
            ],
          },
        ],
      },
      // ---------- Services ----------
      {
        name: "services", label: "Services", path: "content/services", format: "json",
        ui: { filename: { readonly: false, slugify: (v: Record<string, string>) => slugify(v?.name) } },
        fields: [
          { type: "string", name: "name", label: "Service name", isTitle: true, required: true },
          order,
          { type: "string", name: "icon", label: "Icon", options: [
            { value: "it", label: "Computer (IT)" }, { value: "data", label: "Chart (data)" }, { value: "design", label: "Pen (design)" },
            { value: "mkt", label: "Megaphone (marketing)" }, { value: "sign", label: "Signboard" },
          ] },
          img("image", "Main image"),
          { type: "string", name: "short", label: "Short summary (cards)", ui: { component: "textarea" } },
          { type: "string", name: "seoTitle", label: "Search title", ui: { validate: maxLen(60) } },
          { type: "string", name: "metaDescription", label: "Search description", ui: { component: "textarea", validate: maxLen(160) } },
          textList("keywords", "Search keywords"),
          { type: "string", name: "lead", label: "Banner introduction", ui: { component: "textarea" } },
          { type: "string", name: "intro", label: "Overview paragraph", ui: { component: "textarea" } },
          {
            type: "object", name: "offerings", label: "What we offer", list: true,
            ui: { itemProps: (item: Record<string, string>) => ({ label: item?.title }) },
            fields: [
              { type: "string", name: "title", label: "Title" },
              { type: "string", name: "text", label: "Text", ui: { component: "textarea" } },
              img("image", "Photo"),
            ],
          },
          {
            type: "object", name: "feature", label: "Feature section",
            fields: [
              { type: "string", name: "title", label: "Heading" },
              { type: "string", name: "text", label: "Text", ui: { component: "textarea" } },
              textList("bullets", "Bullet points"),
              { type: "string", name: "sideTitle", label: "Side box heading" },
              textList("side", "Side box items"),
              img("image", "Photo"),
            ],
          },
          textList("serve", "Who we serve"),
          textList("gains", "What clients gain"),
          faqList("faqs", "Frequently asked questions"),
        ],
      },
      // ---------- Projects & industries ----------
      {
        name: "projects", label: "Projects", path: "content/projects", format: "json",
        ui: { filename: { readonly: false, slugify: (v: Record<string, string>) => slugify(v?.title) } },
        fields: [
          { type: "string", name: "title", label: "Project title", isTitle: true, required: true },
          order,
          { type: "string", name: "client", label: "Client" },
          { type: "string", name: "scope", label: "Scope", description: "e.g. Rebranding and signage" },
          { type: "string", name: "text", label: "Description", ui: { component: "textarea" } },
          textList("results", "Key results"),
          img("image", "Photo"),
        ],
      },
      {
        name: "industries", label: "Industries", path: "content/industries", format: "json",
        ui: { filename: { readonly: false, slugify: (v: Record<string, string>) => slugify(v?.title) } },
        fields: [
          { type: "string", name: "title", label: "Industry", isTitle: true, required: true },
          order,
          { type: "string", name: "challenge", label: "Typical challenge" },
          { type: "string", name: "text", label: "How we help", ui: { component: "textarea" } },
          img("image", "Photo"),
        ],
      },
      // ---------- News ----------
      {
        name: "posts", label: "News / Blog", path: "content/posts", format: "md",
        ui: { filename: { readonly: false, slugify: (v: Record<string, string>) => slugify(v?.title) } },
        defaultItem: () => ({ date: new Date().toISOString(), author: "Chromelite Technologies", published: true }),
        fields: [
          { type: "string", name: "title", label: "Title", isTitle: true, required: true },
          { type: "datetime", name: "date", label: "Publish date" },
          { type: "string", name: "excerpt", label: "Summary", description: "One or two sentences, shown on cards and in Google results.", ui: { component: "textarea", validate: maxLen(200) } },
          img("cover", "Cover photo"),
          { type: "string", name: "tags", label: "Tags", list: true },
          { type: "string", name: "author", label: "Author" },
          { type: "boolean", name: "published", label: "Show on website", description: "Switch off to keep this as a draft." },
          { type: "rich-text", name: "body", label: "Article", isBody: true },
        ],
      },
      // ---------- People ----------
      {
        name: "team", label: "Team", path: "content/team", format: "json",
        ui: { filename: { readonly: false, slugify: (v: Record<string, string>) => slugify(v?.name) } },
        fields: [
          { type: "string", name: "name", label: "Full name", isTitle: true, required: true },
          { type: "string", name: "role", label: "Role" },
          order,
          img("photo", "Photo", "Portrait (upright) photo, at least 800 px wide."),
          { type: "string", name: "bio", label: "Short bio", ui: { component: "textarea" } },
          { type: "string", name: "linkedin", label: "LinkedIn URL" },
          { type: "string", name: "email", label: "Email" },
        ],
      },
      {
        name: "testimonials", label: "Testimonials", path: "content/testimonials", format: "json",
        ui: { filename: { readonly: false, slugify: (v: Record<string, string>) => slugify(`${v?.name}-${v?.company}`) } },
        fields: [
          { type: "string", name: "name", label: "Client name", isTitle: true, required: true },
          { type: "boolean", name: "published", label: "Show on website", description: "Only publish genuine quotes that the client has approved." },
          { type: "string", name: "quote", label: "Quote", ui: { component: "textarea" } },
          { type: "string", name: "role", label: "Job title" },
          { type: "string", name: "company", label: "Organisation" },
          img("logo", "Organisation logo (optional)", "Square logo, PNG or SVG."),
          order,
        ],
      },
    ],
  },
});
