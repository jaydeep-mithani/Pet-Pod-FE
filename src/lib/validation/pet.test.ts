import { ageMonthsFrom, ageToYearsMonths, petFormSchema } from "./pet";

const valid = {
  name: "Biscuit",
  species: "DOG",
  breed: "",
  years: 1,
  months: 6,
  size: "MEDIUM",
  shortDescription: "Friendly beagle who loves long walks.",
  story: "",
  reasonForRehoming: "",
  city: "  Austin ",
  region: "",
  country: "us",
} as const;

describe("petFormSchema", () => {
  it("normalizes input: trims and upper-cases the country", () => {
    const result = petFormSchema.safeParse(valid);
    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({ city: "Austin", country: "US" });
  });

  it("keeps blank optionals as empty strings so an edit can clear them", () => {
    // undefined would be dropped from the PATCH body and leave the old value.
    const result = petFormSchema.safeParse({
      ...valid,
      breed: "   ",
      region: "",
    });
    expect(result.data).toMatchObject({ breed: "", region: "", story: "" });
  });

  it("rejects a zero age on the months field", () => {
    const result = petFormSchema.safeParse({ ...valid, years: 0, months: 0 });
    expect(result.success).toBe(false);
    expect(result.error!.issues).toEqual([
      expect.objectContaining({
        path: ["months"],
        message: "Age can't be zero",
      }),
    ]);
  });

  it("never offers REMOVED as a status", () => {
    expect(
      petFormSchema.safeParse({ ...valid, status: "ADOPTED" }).success,
    ).toBe(true);
    expect(
      petFormSchema.safeParse({ ...valid, status: "REMOVED" }).success,
    ).toBe(false);
  });

  it.each([
    ["a too-short description", { shortDescription: "Too short" }],
    ["a 3-letter country", { country: "USA" }],
    ["12+ months in the months field", { months: 12 }],
    ["a blank city", { city: "   " }],
  ])("rejects %s", (_label, override) => {
    expect(petFormSchema.safeParse({ ...valid, ...override }).success).toBe(
      false,
    );
  });
});

describe("age helpers", () => {
  it("round-trips between months and years+months", () => {
    expect(ageMonthsFrom({ years: 2, months: 3 })).toBe(27);
    expect(ageToYearsMonths(27)).toEqual({ years: 2, months: 3 });
    expect(ageToYearsMonths(11)).toEqual({ years: 0, months: 11 });
  });
});
