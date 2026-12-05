import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { petsService } from "@/lib/services";
import { renderWithProviders } from "@/test-utils/render";
import type { PetListItem, PetPage } from "@/types";
import PetBrowser from "./PetBrowser";
import type { BrowseFilters } from "./filters";

const mockRouter = { replace: jest.fn(), refresh: jest.fn() };

jest.mock("next/navigation", () => ({ useRouter: () => mockRouter }));
jest.mock("sonner", () => ({ toast: { error: jest.fn() } }));
jest.mock("@/lib/services", () => ({ petsService: { list: jest.fn() } }));
// The real card (carousel, hover effects) isn't what's under test here.
jest.mock("@/components/ui/PetCard", () => ({
  __esModule: true,
  default: ({ pet }: { pet: PetListItem }) => <article>{pet.name}</article>,
}));

const list = petsService.list as jest.Mock;

function pet(name: string): PetListItem {
  return {
    id: `id-${name}`,
    name,
    species: "DOG",
    breed: null,
    ageMonths: 12,
    size: "MEDIUM",
    shortDescription: "A very good dog who needs a home.",
    city: "Austin",
    region: null,
    country: "US",
    status: "AVAILABLE",
    createdAt: "2026-01-01T00:00:00.000Z",
    photos: [],
  };
}

const page = (names: string[], nextCursor: string | null = null): PetPage => ({
  items: names.map(pet),
  nextCursor,
});

function setup(filters: BrowseFilters, initialPage: PetPage | null) {
  jest.clearAllMocks();
  const user = userEvent.setup();
  const view = renderWithProviders(
    <PetBrowser filters={filters} initialPage={initialPage} />,
  );
  // Same element type, so React updates props in place (no remount), as it
  // does when the server re-renders the page. RTL re-applies the wrapper.
  const rerender = (f: BrowseFilters, p: PetPage | null) =>
    view.rerender(<PetBrowser filters={f} initialPage={p} />);
  return { user, rerender };
}

const cards = () =>
  screen.queryAllByRole("article").map((el) => el.textContent);

describe("PetBrowser: pagination", () => {
  it("appends the next page with the same filters, then stops", async () => {
    const { user } = setup({ species: "DOG" }, page(["A", "B"], "c1"));
    list.mockResolvedValueOnce(page(["C"]));

    await user.click(screen.getByRole("button", { name: "Show more pets" }));

    await waitFor(() => expect(cards()).toEqual(["A", "B", "C"]));
    expect(list).toHaveBeenCalledWith({
      species: "DOG",
      limit: 24,
      cursor: "c1",
    });
    expect(
      screen.queryByRole("button", { name: "Show more pets" }),
    ).not.toBeInTheDocument();
  });

  it("keeps what's shown and says so when a page fails to load", async () => {
    const { user } = setup({}, page(["A"], "c1"));
    list.mockRejectedValueOnce(new Error("offline"));

    await user.click(screen.getByRole("button", { name: "Show more pets" }));

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(cards()).toEqual(["A"]);
    expect(
      screen.getByRole("button", { name: "Show more pets" }),
    ).toBeEnabled();
  });

  it("starts over when the server sends a new first page", async () => {
    const { user, rerender } = setup({}, page(["A"], "c1"));
    list.mockResolvedValueOnce(page(["B"]));
    await user.click(screen.getByRole("button", { name: "Show more pets" }));
    await waitFor(() => expect(cards()).toEqual(["A", "B"]));

    rerender({ species: "CAT" }, page(["Kitty"]));

    expect(cards()).toEqual(["Kitty"]);
  });
});

describe("PetBrowser: filters", () => {
  it("puts the chosen species in the URL", async () => {
    const { user } = setup({ size: "SMALL" }, page(["A"]));

    await user.click(screen.getByRole("button", { name: /cat/i }));
    expect(mockRouter.replace).toHaveBeenLastCalledWith(
      "/pets?species=CAT&size=SMALL",
      { scroll: false },
    );

    await user.click(screen.getByRole("button", { name: "All pets" }));
    expect(mockRouter.replace).toHaveBeenLastCalledWith("/pets?size=SMALL", {
      scroll: false,
    });
  });

  it("marks the active species chip as pressed", () => {
    setup({ species: "BIRD" }, page(["A"]));
    expect(screen.getByRole("button", { name: /bird/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "All pets" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("searches by city on Enter, trimmed", async () => {
    const { user } = setup({ species: "DOG" }, page(["A"]));

    await user.type(
      screen.getByRole("searchbox", { name: "City" }),
      " Pune {Enter}",
    );

    expect(mockRouter.replace).toHaveBeenCalledWith(
      "/pets?species=DOG&city=Pune",
      { scroll: false },
    );
  });

  it("filters by size", async () => {
    const { user } = setup({}, page(["A"]));
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Size" }),
      "LARGE",
    );
    expect(mockRouter.replace).toHaveBeenCalledWith("/pets?size=LARGE", {
      scroll: false,
    });
  });

  it("mirrors a city change that came from the URL", () => {
    const { rerender } = setup({ city: "Austin" }, page(["A"]));
    const box = screen.getByRole("searchbox", { name: "City" });
    expect(box).toHaveValue("Austin");

    rerender({}, page(["A"])); // e.g. "Clear filters"
    expect(box).toHaveValue("");
  });
});

describe("PetBrowser: empty and error states", () => {
  it("offers to clear filters when nothing matches", async () => {
    const { user } = setup({ city: "Nowhere" }, page([]));

    expect(
      screen.getByRole("heading", { name: "No pets match these filters" }),
    ).toBeInTheDocument();
    const [, clearInEmptyState] = screen.getAllByRole("button", {
      name: "Clear filters",
    });
    await user.click(clearInEmptyState);
    expect(mockRouter.replace).toHaveBeenCalledWith("/pets", { scroll: false });
  });

  it("invites the first listing when there are no pets at all", () => {
    setup({}, page([]));
    expect(
      screen.getByRole("heading", { name: "No pets listed yet" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Clear filters" }),
    ).not.toBeInTheDocument();
  });

  it("shows an error with a retry when the first page failed", async () => {
    const { user } = setup({}, null);
    expect(
      screen.getByRole("heading", { name: "We couldn't load pets right now" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(mockRouter.refresh).toHaveBeenCalled();
  });
});
