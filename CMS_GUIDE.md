# Chromelite website: CMS guide (TinaCMS)

The website's content now lives in the `content/` folder instead of inside the code. You can edit it in a browser-based editor at **/admin**, with forms for every page, service, project, article and photo.

## What you can edit

| In the editor | What it controls |
|---|---|
| Settings › Company details | Name, address, phone numbers, emails, WhatsApp, social links, TIN (leave empty to hide) |
| Settings › Page banners & gallery | Every page banner, the home before/after and workshop photos, and the Projects gallery |
| Pages › Home | Key figures, "How we work" steps, "Why choose us", home FAQs |
| Pages › About | Core values, journey (with photos), compliance, leadership text |
| Services | All five service pages: text, offerings, photos, FAQs, search titles. Add a new file to create a new service page. |
| Projects | Case studies on the Projects and Home pages |
| Industries | The Industries page |
| News / Blog | Articles with cover photo, tags, and a draft switch |
| Team | Staff cards on the Team page (/team/) |
| Testimonials | Client quotes on the Home, About and Team pages. Only published ones appear. |

**Every save is a Git commit.** Changes made in the editor go into GitHub just like your own commits, so they follow the same pipeline: staging first, then a pull request to go live.

---

## Step 1: Bring the CMS branch into your project

You received `chromelite-cms.bundle`, a Git file containing a new branch called `feature/cms`. In the VS Code terminal, inside your project folder, run:

```
git switch develop
git pull
git fetch ~/Downloads/chromelite-cms.bundle feature/cms:feature/cms
git switch feature/cms
npm install
```

(Change `~/Downloads/` if you saved the file somewhere else.)

This branch already includes the two commits you made directly on `main` (the TIN removal and "rectified errors"), so merging it later also brings `develop` and `main` back in line.

## Step 2: Try the editor on your Mac (no account needed)

```
npm run dev
```

- Website: http://localhost:3000
- Editor: **http://localhost:3000/admin/index.html**. Click **Enter Edit Mode**.

In local mode, **Save** writes straight to the files on your Mac. Change something (for example a service summary), save, and refresh the website tab to see it. Then commit as usual:

```
git add .
git commit -m "Edit content"
git push -u origin feature/cms
```

Vercel builds a **preview link** for `feature/cms` (look under Deployments). Check it, then open a pull request **feature/cms → develop** and merge it. That puts the CMS on staging.

> `npm run dev:site` starts the website alone, without the editor, if you ever need it.

## Step 3: Edit online on staging (Tina Cloud, free)

This lets you, or a colleague, edit at **chromelite.vercel.app/admin** from any computer, with no VS Code involved.

1. Go to **app.tina.io** and sign in with your **GitHub** account.
2. Click **Create project** and choose **Import your site**. Select the repository **Andrew-Kyeyune/chromelite**. Set the site URL to `https://chromelite.vercel.app`.
3. In the project's **Configuration**, make sure the branch **develop** is listed.
4. Copy the **Client ID**. Then open the **Tokens** tab, create a **Read-only token**, and copy it.
5. In **Vercel**, go to **chromelite › Settings › Environment Variables** and add two variables. Tick **Production only**, which is your `develop` branch:
   - `NEXT_PUBLIC_TINA_CLIENT_ID` = the Client ID
   - `TINA_TOKEN` = the read-only token
6. In Vercel **Deployments**, redeploy the latest `develop` build. (Any new push also triggers a deploy.)
7. Open **https://chromelite.vercel.app/admin/index.html**, log in with your Tina account, and edit.

When you click **Save**, Tina commits the change to `develop` on GitHub. Vercel then rebuilds staging in a minute or two. To publish to the live site, open the usual pull request **develop → main**.

**Adding an editor:** in Tina Cloud, open **Collaborators** and invite them by email. The free plan includes 2 users.

**Production stays clean:** the live server build never includes `/admin`. The editor exists only on staging and on your Mac.

## One important habit: pull before you work locally

Edits made online land on GitHub, not on your Mac. Before editing files in VS Code, always run:

```
git switch develop
git pull
```

Otherwise your next push can clash with changes made in the editor.

## Photos

See **PHOTO_GUIDE.md**. In short, there are two options:

- **Upload in the editor.** Click any image field and upload. Files are stored in `public/uploads/`.
- **Drop into a folder.** Name a photo after the illustration it replaces (e.g. `server_rack.jpg`), put it in `public/photos/`, and push. It replaces that illustration everywhere it appears.

## Where things are (for developers)

- `content/`: all editable content (JSON, plus Markdown for articles)
- `tina/config.ts`: editor forms (fields, labels, help text)
- `lib/data.ts`: reads `content/` at build time
- `lib/images.ts`: the photo-override logic
- `scripts/build.mjs`: builds `/admin` only on Vercel when the Tina keys are set
