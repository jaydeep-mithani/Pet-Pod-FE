import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { usersService } from "@/lib/services/users.service";
import { renderWithProviders } from "@/test-utils/render";
import BlockedPeople from "./BlockedPeople";

jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
jest.mock("@/lib/services/users.service", () => ({
  usersService: { listBlocks: jest.fn(), unblock: jest.fn() },
}));

const listBlocks = usersService.listBlocks as jest.Mock;
const unblock = usersService.unblock as jest.Mock;

const entry = (id: string, name: string) => ({
  createdAt: new Date().toISOString(),
  blocked: { id, name, avatarUrl: null },
});

beforeEach(() => jest.clearAllMocks());

describe("BlockedPeople", () => {
  it("lists blocked people and unblocks one", async () => {
    listBlocks.mockResolvedValue([
      entry("u-2", "Sam Rivera"),
      entry("u-3", "Alex Kim"),
    ]);
    unblock.mockResolvedValue({ blocked: false });
    const user = userEvent.setup();
    renderWithProviders(<BlockedPeople />);

    const list = await screen.findByRole("list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);

    await user.click(
      screen.getByRole("button", { name: "Unblock Sam Rivera" }),
    );

    await waitFor(() =>
      expect(screen.queryByText("Sam Rivera")).not.toBeInTheDocument(),
    );
    expect(unblock).toHaveBeenCalledWith("u-2");
    expect(toast.success).toHaveBeenCalledWith("You unblocked Sam.");
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(
      screen.getByRole("button", { name: "Unblock Alex Kim" }),
    ).toBeInTheDocument();
  });

  it("says so when nobody is blocked", async () => {
    listBlocks.mockResolvedValue([]);
    renderWithProviders(<BlockedPeople />);
    expect(
      await screen.findByText(/you haven't blocked anyone/i),
    ).toBeInTheDocument();
  });

  it("hides itself when the list can't be loaded", async () => {
    listBlocks.mockRejectedValue(new Error("404"));
    renderWithProviders(<BlockedPeople />);
    await waitFor(() =>
      expect(screen.queryByText("Blocked people")).not.toBeInTheDocument(),
    );
  });
});
