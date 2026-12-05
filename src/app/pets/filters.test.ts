import {
  browseHref,
  CITY_MAX_LENGTH,
  hasActiveFilters,
  parseBrowseFilters,
} from "./filters";

describe("parseBrowseFilters", () => {
  it("reads species, size and city from the URL", () => {
    expect(
      parseBrowseFilters({ species: "CAT", size: "SMALL", city: " Austin " }),
    ).toEqual({ species: "CAT", size: "SMALL", city: "Austin" });
  });

  it("accepts lower-case values from hand-typed URLs", () => {
    expect(parseBrowseFilters({ species: "dog", size: "large" })).toEqual({
      species: "DOG",
      size: "LARGE",
    });
  });

  it("drops unknown values instead of sending them to the API", () => {
    expect(
      parseBrowseFilters({
        species: "DRAGON",
        size: "toString",
        city: "   ",
        page: "2",
      }),
    ).toEqual({});
  });

  it("uses the first value when a param repeats and caps the city", () => {
    expect(
      parseBrowseFilters({
        species: ["BIRD", "CAT"],
        city: "x".repeat(CITY_MAX_LENGTH + 20),
      }),
    ).toEqual({ species: "BIRD", city: "x".repeat(CITY_MAX_LENGTH) });
  });
});

describe("browseHref", () => {
  it("builds a shareable URL with only the active filters", () => {
    expect(browseHref({})).toBe("/pets");
    expect(browseHref({ species: "DOG", city: "San José" })).toBe(
      "/pets?species=DOG&city=San+Jos%C3%A9",
    );
  });

  it("round-trips through parseBrowseFilters", () => {
    const filters = {
      species: "RABBIT",
      size: "MEDIUM",
      city: "Pune",
    } as const;
    const qs = new URLSearchParams(browseHref(filters).split("?")[1]);
    expect(parseBrowseFilters(Object.fromEntries(qs))).toEqual(filters);
  });
});

it("hasActiveFilters", () => {
  expect(hasActiveFilters({})).toBe(false);
  expect(hasActiveFilters({ size: "SMALL" })).toBe(true);
});
