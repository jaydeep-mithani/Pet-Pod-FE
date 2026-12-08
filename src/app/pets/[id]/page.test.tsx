import { fireEvent, render, screen } from "@testing-library/react";
import type { ResolvingMetadata } from "next";
import { ApiError } from "@/lib/api/errors";
import { petsService } from "@/lib/services";
import PetDetailError from "./error";
import PetDetailPage, { generateMetadata } from "./page";

const mockRefresh = jest.fn();
jest.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
  useRouter: () => ({ refresh: mockRefresh }),
}));
jest.mock("@/lib/services", () => ({ petsService: { getById: jest.fn() } }));
// The page's sections need providers that its metadata doesn't.
jest.mock("@/components", () => ({
  Button: (props: React.ComponentProps<"button">) => (
    <button onClick={props.onClick}>{props.children}</button>
  ),
}));
jest.mock("@/components/sections/MessageOwnerButton", () => () => null);
jest.mock("@/components/sections/PetOwnerActions", () => () => null);
jest.mock("@/components/sections/PetPhotoGallery", () => () => null);
jest.mock("@/components/sections/ReportListingButton", () => () => null);

const getById = petsService.getById as jest.Mock;
const parent = Promise.resolve({
  openGraph: { images: [{ url: "https://petpod.test/opengraph-image" }] },
}) as unknown as ResolvingMetadata;
const props = (id: string) => ({ params: Promise.resolve({ id }) });
const metadataFor = (id: string) => generateMetadata(props(id), parent);

describe("pet page", () => {
  it("is titled after the pet, with the site's image without a photo", async () => {
    getById.mockResolvedValue({
      id: "p1",
      name: "Mochi",
      species: "CAT",
      breed: null,
      ageMonths: 5,
      size: "SMALL",
      shortDescription: "Sleeps a lot.",
      city: "Pune",
      region: null,
      status: "AVAILABLE",
      photos: [],
    });
    const meta = await metadataFor("p1");
    expect(meta.title).toBe(
      "Mochi the cat is looking for a home in Pune | Pet Pod",
    );
    expect(meta.openGraph?.images).toEqual([
      { url: "https://petpod.test/opengraph-image" },
    ]);
  });

  it("is a 404 for a missing pet, but not when the API is down", async () => {
    getById.mockRejectedValue(new ApiError(404, "Pet not found"));
    await expect(PetDetailPage(props("gone"))).rejects.toThrow("NOT_FOUND");
    await expect(metadataFor("gone")).resolves.toEqual({});

    getById.mockRejectedValue(new ApiError(503, "API is down"));
    await expect(PetDetailPage(props("p2"))).rejects.toThrow("API is down");
    await expect(metadataFor("p2")).resolves.toEqual({});
  });
});

describe("pet page error", () => {
  it("asks the server again when retrying", () => {
    const reset = jest.fn();
    render(<PetDetailError reset={reset} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(mockRefresh).toHaveBeenCalled();
    expect(reset).toHaveBeenCalled();
  });
});
