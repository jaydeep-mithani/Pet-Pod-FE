import {
  cn,
  firstName,
  formatLocation,
  formatPetAge,
  formatRelativeTime,
  petDisplayName,
} from "./index";

describe("cn", () => {
  it("merges conditional classes and resolves Tailwind conflicts", () => {
    expect(cn("px-2", false && "hidden", "px-4")).toBe("px-4");
  });
});

describe("formatPetAge", () => {
  it.each([
    [3, "3 mo"],
    [11, "11 mo"],
    [12, "1 yr"],
    [23, "1 yr"],
    [36, "3 yrs"],
  ])("%i months → %s", (months, label) => {
    expect(formatPetAge(months)).toBe(label);
  });
});

describe("formatRelativeTime", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-06-15T12:00:00Z"));
  });
  afterEach(() => jest.useRealTimers());

  it.each([
    ["2026-06-15T11:59:30Z", "just now"],
    ["2026-06-15T11:45:00Z", "15m ago"],
    ["2026-06-15T09:00:00Z", "3h ago"],
    ["2026-06-13T12:00:00Z", "2d ago"],
  ])("%s → %s", (iso, label) => {
    expect(formatRelativeTime(iso)).toBe(label);
  });

  it("falls back to a date after a week", () => {
    expect(formatRelativeTime("2026-05-01T12:00:00Z")).toBe(
      new Date("2026-05-01T12:00:00Z").toLocaleDateString(),
    );
  });
});

describe("formatLocation", () => {
  it("joins the parts that exist", () => {
    expect(formatLocation({ city: "Austin", region: "TX" })).toBe("Austin, TX");
    expect(formatLocation({ city: "Austin", region: null })).toBe("Austin");
  });
});

describe("petDisplayName", () => {
  it.each([
    [{ name: " Mochi ", species: "CAT" as const }, "Mochi"],
    [
      { name: "", breed: "Shiba mix", species: "DOG" as const },
      "Unnamed Shiba mix",
    ],
    [{ name: null, species: "DOG" as const }, "Unnamed Dog"],
    [{ species: "OTHER" as const }, "Unnamed Pet"],
  ])("%j → %s", (pet, label) => {
    expect(petDisplayName(pet)).toBe(label);
  });
});

describe("firstName", () => {
  it("takes the first word, with a friendly fallback", () => {
    expect(firstName({ name: "  Alex  Morgan " })).toBe("Alex");
    expect(firstName({ name: null })).toBe("there");
  });
});
