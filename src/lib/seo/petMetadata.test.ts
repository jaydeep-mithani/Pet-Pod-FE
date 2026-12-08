import type { PetListItem } from "@/types";
import { petHeadline, petMetadata } from "./petMetadata";

const pet = (overrides: Partial<PetListItem> = {}): PetListItem => ({
  id: "p1",
  name: "Biscuit",
  species: "DOG",
  breed: "Beagle",
  ageMonths: 30,
  size: "MEDIUM",
  shortDescription: "Gentle,\n  and great with kids.",
  city: "Austin",
  region: "TX",
  country: "USA",
  status: "AVAILABLE",
  createdAt: "2026-12-01T00:00:00Z",
  photos: [],
  ...overrides,
});

const photo = (url: string) => [{ id: "ph1", url, order: 0 }];
const SITE_IMAGE = [{ url: "https://petpod.test/opengraph-image" }];

describe("petHeadline", () => {
  it.each<[Partial<PetListItem>, string]>([
    [{}, "Biscuit the Beagle is looking for a home in Austin, TX"],
    [
      { breed: "", region: null },
      "Biscuit the dog is looking for a home in Austin",
    ],
    [{ name: " " }, "This Beagle is looking for a home in Austin, TX"],
    [
      { name: null, breed: null, species: "SMALL" },
      "This small pet is looking for a home in Austin, TX",
    ],
    [
      { breed: null, species: "OTHER" },
      "Biscuit is looking for a home in Austin, TX",
    ],
    [
      { name: null, breed: null, species: "OTHER" },
      "This pet is looking for a home in Austin, TX",
    ],
    [{ status: "PENDING" }, "Biscuit the Beagle has an adoption pending"],
    [{ status: "ADOPTED" }, "Biscuit the Beagle has found a home"],
  ])("%j → %s", (overrides, headline) => {
    expect(petHeadline(pet(overrides))).toBe(headline);
  });
});

describe("petMetadata", () => {
  it("describes the pet on one line and points at its own page", () => {
    const meta = petMetadata(pet(), SITE_IMAGE);
    const headline = "Biscuit the Beagle is looking for a home in Austin, TX";
    const description = "2 yrs · Medium · Gentle, and great with kids.";

    expect(meta.title).toBe(`${headline} | Pet Pod`);
    expect(meta.description).toBe(description);
    expect(meta.alternates?.canonical).toBe("/pets/p1");
    expect(meta.openGraph).toMatchObject({
      title: headline,
      description,
      url: "/pets/p1",
      siteName: "Pet Pod",
    });
  });

  it("crops a Cloudinary photo to preview size", () => {
    const meta = petMetadata(
      pet({
        photos: photo(
          "https://res.cloudinary.com/demo/image/upload/v17/pet-pod/u1/a.heic",
        ),
      }),
      SITE_IMAGE,
    );
    expect(meta.openGraph?.images).toEqual([
      {
        url: "https://res.cloudinary.com/demo/image/upload/c_fill,g_auto,w_1200,h_630,q_auto,f_jpg/v17/pet-pod/u1/a.heic",
        alt: "Photo of Biscuit",
        width: 1200,
        height: 630,
      },
    ]);
  });

  it("uses a photo hosted elsewhere as it is", () => {
    const url = "https://images.example.com/a.jpg?w=1200";
    const meta = petMetadata(pet({ photos: photo(url) }), SITE_IMAGE);
    expect(meta.openGraph?.images).toEqual([{ url, alt: "Photo of Biscuit" }]);
  });

  it("falls back to the site's image without a photo", () => {
    const meta = petMetadata(pet(), SITE_IMAGE);
    expect(meta.openGraph?.images).toBe(SITE_IMAGE);
  });

  // Setting `robots` at all would override the dev site's noindex.
  it("only touches the robots tag for adopted pets", () => {
    expect(petMetadata(pet(), SITE_IMAGE)).not.toHaveProperty("robots");
    expect(
      petMetadata(pet({ status: "PENDING" }), SITE_IMAGE),
    ).not.toHaveProperty("robots");
    expect(petMetadata(pet({ status: "ADOPTED" }), SITE_IMAGE).robots).toEqual({
      index: false,
      follow: true,
    });
  });
});
