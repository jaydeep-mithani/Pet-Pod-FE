import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";
import { ROUTES } from "@/lib/routes";
import { petsService } from "@/lib/services";

export const revalidate = 3600;

const STATIC_ROUTES = [
  ROUTES.home,
  ROUTES.pets,
  ROUTES.community,
  ROUTES.safety,
  ROUTES.terms,
  ROUTES.privacy,
];

// The API returns at most 50 pets a page and allows 120 requests a minute, so
// this lists the newest 2,000. Past that, give the API an endpoint for it.
const PAGE_SIZE = 50;
const MAX_PAGES = 40;

async function availablePetIds(): Promise<string[]> {
  const ids: string[] = [];
  let cursor: string | undefined;
  try {
    for (let i = 0; i < MAX_PAGES; i++) {
      const page = await petsService.list({ limit: PAGE_SIZE, cursor });
      ids.push(...page.items.map((pet) => pet.id));
      if (!page.nextCursor) break;
      cursor = page.nextCursor;
    }
  } catch (err) {
    // This also runs at build time, when the API may be asleep. A short
    // sitemap is fine: missing pets come back with the next hourly refresh.
    console.error("Sitemap: couldn't list every pet", err);
  }
  return ids;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const petIds = await availablePetIds();
  return [...STATIC_ROUTES, ...petIds.map(ROUTES.petDetail)].map((path) => ({
    url: new URL(path, SITE_URL).href,
  }));
}
