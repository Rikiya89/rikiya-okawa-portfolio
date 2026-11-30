// Canonical origin for metadata, sitemap and robots.
// VERCEL_URL changes with every deployment, so the project's production domain is preferred over it.
const resolveSiteUrl = () => {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
};

export const siteUrl = resolveSiteUrl().replace(/\/$/, "");
export const japaneseHomePath = process.env.NEXT_PUBLIC_JAPANESE_HOME_PATH ?? "/jp";
