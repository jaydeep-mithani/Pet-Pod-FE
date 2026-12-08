import type { MetadataRoute } from "next";
import { IS_PUBLIC_SITE, SITE_URL } from "@/config/site";
import { ROUTES } from "@/lib/routes";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Pages that only work signed in, or from an emailed link. Pages that
      // are open to visitors but shouldn't be listed (profiles, adopted pets,
      // the whole dev site) use a noindex tag instead, which crawlers only see
      // if they may load the page.
      disallow: [
        ROUTES.chat,
        ROUTES.settings,
        ROUTES.newListing,
        "/pets/*/edit",
        ROUTES.welcome,
        ROUTES.verifyEmail,
        ROUTES.forgotPassword,
        ROUTES.resetPassword,
      ],
    },
    ...(IS_PUBLIC_SITE ? { sitemap: `${SITE_URL}/sitemap.xml` } : {}),
  };
}
