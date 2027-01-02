import { screen } from "@testing-library/react";
import { renderWithProviders } from "@/test-utils/render";
import type { PetListItem } from "@/types";
import PetCard from "./PetCard";

const basePet: PetListItem = {
  id: "pet-1",
  name: "Biscuit",
  species: "DOG",
  breed: "Beagle",
  ageMonths: 18,
  size: "MEDIUM",
  shortDescription: "Friendly dog who loves walks.",
  city: "Austin",
  region: "TX",
  country: "US",
  status: "AVAILABLE",
  createdAt: "2026-01-01T00:00:00.000Z",
  photos: [],
};

describe("PetCard", () => {
  it("shows the trimmed breed when provided", () => {
    renderWithProviders(<PetCard pet={{ ...basePet, breed: "  Beagle  " }} />);
    expect(screen.getByText("Beagle")).toBeInTheDocument();
  });

  it.each([null, "", "   "])(
    "falls back to the species label when breed is %j",
    (breed) => {
      renderWithProviders(<PetCard pet={{ ...basePet, breed }} />);
      expect(screen.getByText("Dog")).toBeInTheDocument();
    },
  );
});
