// Image resolution, run at build time.
// 1. Photos uploaded through the CMS are stored as /uploads/... and used exactly as given.
// 2. Illustration placeholders (/images/<name>.svg) are swapped for a real photo when
//    public/photos/<name>.webp|.jpg|.jpeg|.png exists. See PHOTO_GUIDE.md for the list of names.
import fs from "fs";
import path from "path";

const PHOTO_DIR = path.join(process.cwd(), "public", "photos");
const EXTENSIONS = [".webp", ".jpg", ".jpeg", ".png"];
const cache = new Map<string, string>();

export function resolveImage(src: string): string {
  if (!src) return "/images/abstract_hex.svg";
  if (cache.has(src)) return cache.get(src)!;
  let out = src;
  if (/^https?:\/\//.test(src)) out = src;
  else {
    const path_ = src.startsWith("/") ? src : `/images/${src}.svg`;
    out = path_;
    const m = path_.match(/^\/images\/([a-z0-9_-]+)\.svg$/i);
    if (m) {
      for (const ext of EXTENSIONS) {
        if (fs.existsSync(path.join(PHOTO_DIR, m[1] + ext))) {
          out = `/photos/${m[1]}${ext}`;
          break;
        }
      }
    }
  }
  cache.set(src, out);
  return out;
}
