import { SIZE_LABEL, SPECIES_LABEL } from "@/constants";
import { ROUTES } from "@/lib/routes";
import type { PetSize, PetSpecies } from "@/types";

/** Browse filters, kept in the URL so results can be shared and bookmarked. */
export interface BrowseFilters {
  species?: PetSpecies;
  size?: PetSize;
  city?: string;
}

export type RawSearchParams = Record<string, string | string[] | undefined>;

export const BROWSE_PAGE_SIZE = 24;
export const CITY_MAX_LENGTH = 100;

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

function pick<K extends string>(
  labels: Record<K, string>,
  value: string | undefined,
): K | undefined {
  const key = value?.trim().toUpperCase();
  return key && Object.hasOwn(labels, key) ? (key as K) : undefined;
}

/** Reads filters from the URL, dropping anything unknown or malformed. */
export function parseBrowseFilters(params: RawSearchParams): BrowseFilters {
  const species = pick(SPECIES_LABEL, first(params.species));
  const size = pick(SIZE_LABEL, first(params.size));
  const city = first(params.city)?.trim().slice(0, CITY_MAX_LENGTH);
  return {
    ...(species && { species }),
    ...(size && { size }),
    ...(city && { city }),
  };
}

export function browseHref(filters: BrowseFilters): string {
  const params = new URLSearchParams();
  if (filters.species) params.set("species", filters.species);
  if (filters.size) params.set("size", filters.size);
  if (filters.city) params.set("city", filters.city);
  const qs = params.toString();
  return qs ? `${ROUTES.pets}?${qs}` : ROUTES.pets;
}

export function hasActiveFilters(filters: BrowseFilters): boolean {
  return Boolean(filters.species || filters.size || filters.city);
}
