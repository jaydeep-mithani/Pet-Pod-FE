import type { Metadata } from "next";
import { APP_NAME } from "@/constants";

// Server only: these are Vercel's system variables, which the browser bundle
// doesn't get.
const env = process.env;

function resolveSiteUrl(): string {
  const host =
    env.VERCEL_ENV === "production"
      ? env.VERCEL_PROJECT_PRODUCTION_URL
      : (env.VERCEL_BRANCH_URL ?? env.VERCEL_URL);
  return host ? `https://${host}` : `http://localhost:${env.PORT ?? 3000}`;
}

/** Absolute origin of this deployment, without a trailing slash. */
export const SITE_URL = resolveSiteUrl();

/**
 * True only for the real site. The dev and staging projects are "production"
 * deployments too as far as Vercel is concerned, so the branch tells them
 * apart.
 */
export const IS_PUBLIC_SITE =
  env.VERCEL_ENV === "production" && env.VERCEL_GIT_COMMIT_REF === "main";

/**
 * Shared Open Graph fields. A page that sets its own `openGraph` replaces the
 * root layout's whole object, so it has to spread these in again.
 */
export const OPEN_GRAPH_BASE = {
  type: "website",
  siteName: APP_NAME,
  locale: "en_US",
} satisfies Metadata["openGraph"];
