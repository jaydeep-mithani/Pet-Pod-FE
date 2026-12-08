import { petsService } from "@/lib/services";
import type { PetListItem } from "@/types";
import sitemap from "./sitemap";

jest.mock("@/config/site", () => ({ SITE_URL: "https://petpod.test" }));
jest.mock("@/lib/services", () => ({ petsService: { list: jest.fn() } }));

const list = petsService.list as jest.Mock;
const page = (ids: string[], nextCursor: string | null) => ({
  items: ids.map((id) => ({ id }) as PetListItem),
  nextCursor,
});
const petUrls = async () =>
  (await sitemap())
    .map((entry) => entry.url)
    .filter((url) => url.includes("/pets/"));

describe("sitemap", () => {
  beforeEach(() => list.mockReset());

  it("lists the public pages and every page of pets", async () => {
    list
      .mockResolvedValueOnce(page(["p1", "p2"], "next"))
      .mockResolvedValueOnce(page(["p3"], null));

    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls).toEqual([
      "https://petpod.test/",
      "https://petpod.test/pets",
      "https://petpod.test/community",
      "https://petpod.test/safety",
      "https://petpod.test/terms",
      "https://petpod.test/privacy",
      "https://petpod.test/pets/p1",
      "https://petpod.test/pets/p2",
      "https://petpod.test/pets/p3",
    ]);
    expect(list.mock.calls).toEqual([
      [{ limit: 50, cursor: undefined }],
      [{ limit: 50, cursor: "next" }],
    ]);
  });

  it("stays under the API's rate limit however many pets there are", async () => {
    list.mockResolvedValue(page(["p1"], "more"));
    await sitemap();
    expect(list).toHaveBeenCalledTimes(40);
  });

  it("keeps what it has when the API fails", async () => {
    const error = jest.spyOn(console, "error").mockImplementation(() => {});
    list
      .mockResolvedValueOnce(page(["p1"], "next"))
      .mockRejectedValueOnce(new Error("down"));

    expect(await petUrls()).toEqual(["https://petpod.test/pets/p1"]);

    list.mockRejectedValue(new Error("down"));
    expect(await sitemap()).toHaveLength(6);
    expect(error).toHaveBeenCalledTimes(2);
    error.mockRestore();
  });
});
