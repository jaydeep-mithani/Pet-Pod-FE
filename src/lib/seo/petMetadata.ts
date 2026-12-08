import type { Metadata } from "next";
import { OPEN_GRAPH_BASE } from "@/config/site";
import { APP_NAME, SIZE_LABEL, SPECIES_LABEL } from "@/constants";
import { ROUTES } from "@/lib/routes";
import type { PetListItem } from "@/types";
import { formatLocation, formatPetAge, petDisplayName } from "@/utils";

type ShareImages = NonNullable<Metadata["openGraph"]>["images"];

const CLOUDINARY_UPLOAD =
  /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//;

// The size every network crops to, as a JPEG small enough for WhatsApp.
// g_auto keeps the animal in frame.
const SHARE_SIZE = { width: 1200, height: 630 };
const SHARE_TRANSFORM = `c_fill,g_auto,w_${SHARE_SIZE.width},h_${SHARE_SIZE.height},q_auto,f_jpg/`;

function shareImage(url: string, alt: string) {
  // Photos hosted elsewhere can't be resized, so their size is unknown.
  if (!CLOUDINARY_UPLOAD.test(url)) return { url, alt };
  return {
    url: url.replace(CLOUDINARY_UPLOAD, (prefix) => prefix + SHARE_TRANSFORM),
    alt,
    ...SHARE_SIZE,
  };
}

/** "Biscuit the Beagle is looking for a home in Austin, TX" */
export function petHeadline(pet: PetListItem): string {
  const name = pet.name?.trim();
  const kind =
    pet.breed?.trim() ||
    (pet.species === "OTHER" ? "" : SPECIES_LABEL[pet.species].toLowerCase());
  const who = name
    ? [name, kind && `the ${kind}`].filter(Boolean).join(" ")
    : `This ${kind || "pet"}`;

  if (pet.status === "ADOPTED") return `${who} has found a home`;
  if (pet.status === "PENDING") return `${who} has an adoption pending`;
  return `${who} is looking for a home in ${formatLocation(pet)}`;
}

/**
 * What search results and link previews show for a listing. `fallbackImages`
 * is the site's own preview image, for listings without a photo.
 */
export function petMetadata(
  pet: PetListItem,
  fallbackImages: ShareImages,
): Metadata {
  const title = petHeadline(pet);
  const description = [
    formatPetAge(pet.ageMonths),
    SIZE_LABEL[pet.size],
    pet.shortDescription.replace(/\s+/g, " ").trim(),
  ].join(" · ");
  const url = ROUTES.petDetail(pet.id);
  const photo = pet.photos[0];

  return {
    title: `${title} | ${APP_NAME}`,
    description,
    alternates: { canonical: url },
    openGraph: {
      ...OPEN_GRAPH_BASE,
      title,
      description,
      url,
      images: photo
        ? [shareImage(photo.url, `Photo of ${petDisplayName(pet)}`)]
        : fallbackImages,
    },
    // Adopted pets can still be shared, but nobody should find one by
    // searching for a pet to adopt.
    ...(pet.status === "ADOPTED"
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}
