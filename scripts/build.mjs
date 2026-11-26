// Build script used by Vercel, GitHub Actions and `npm run build`.
//
// - On Vercel (staging) with Tina Cloud keys set, it also builds the CMS editor at /admin.
// - Everywhere else (the production FTP build, CI checks, your Mac) it builds the website only,
//   so the live site never carries an editor and the build never depends on Tina Cloud.
import { execSync } from "node:child_process";
import { rmSync } from "node:fs";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });
const hasTinaKeys = Boolean(process.env.NEXT_PUBLIC_TINA_CLIENT_ID && process.env.TINA_TOKEN);
const isProduction = process.env.NEXT_PUBLIC_SITE_ENV === "production";

rmSync("public/admin", { recursive: true, force: true });

if (hasTinaKeys && !isProduction) {
  console.log("› Building the CMS editor (/admin) with Tina Cloud");
  run("npx tinacms build --noTelemetry");
} else {
  console.log("› Skipping the CMS editor (no Tina Cloud keys, or a production build)");
}

run("npx next build");
