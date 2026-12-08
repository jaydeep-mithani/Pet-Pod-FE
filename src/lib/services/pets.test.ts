import { api } from "@/lib/api/client";
import { petsService } from "@/lib/services";
import type { PetListItem } from "@/types";

jest.mock("@/lib/api/client", () => ({ api: { get: jest.fn() } }));

const get = api.get as jest.Mock;
const pet = { id: "p1", name: "Biscuit" } as PetListItem;

describe("petsService.list", () => {
  beforeEach(() => get.mockReset());

  it("sends filters and the cursor as query params", async () => {
    get.mockResolvedValue({ items: [], nextCursor: null });
    await petsService.list({
      species: "CAT",
      size: "SMALL",
      city: "Pune",
      limit: 24,
      cursor: "abc",
    });
    expect(get).toHaveBeenCalledWith(
      "/pets?species=CAT&size=SMALL&city=Pune&limit=24&cursor=abc",
    );
  });

  it("returns the API's page as is", async () => {
    get.mockResolvedValue({ items: [pet], nextCursor: "next" });
    await expect(petsService.list()).resolves.toEqual({
      items: [pet],
      nextCursor: "next",
    });
  });

  // Vercel prerenders the home page against whichever API is deployed, which
  // may still be the pre-pagination one.
  it("treats the old bare-array response as a single last page", async () => {
    get.mockResolvedValue([pet]);
    await expect(petsService.list()).resolves.toEqual({
      items: [pet],
      nextCursor: null,
    });
    await expect(petsService.listFeatured(8)).resolves.toEqual([pet]);
    expect(get).toHaveBeenLastCalledWith("/pets?limit=8");
  });
});
