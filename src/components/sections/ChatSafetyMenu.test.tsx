import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { usersService } from "@/lib/services/users.service";
import { renderWithProviders } from "@/test-utils/render";
import ChatSafetyMenu from "./ChatSafetyMenu";

jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
jest.mock("@/lib/services/users.service", () => ({
  usersService: { block: jest.fn(), unblock: jest.fn() },
}));

const other = { id: "u-2", name: "Sam Rivera", avatarUrl: null };

function setup(blockedByMe = false) {
  jest.clearAllMocks();
  const onBlockChange = jest.fn();
  renderWithProviders(
    <ChatSafetyMenu
      conversationId="c-1"
      other={other}
      blockedByMe={blockedByMe}
      onBlockChange={onBlockChange}
    />,
  );
  return { onBlockChange, user: userEvent.setup() };
}

describe("ChatSafetyMenu", () => {
  it("offers to report or block the other person", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "More options" }));
    expect(
      screen.getByRole("menuitem", { name: "Report Sam" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: "Block Sam" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: "Safety tips" }),
    ).toHaveAttribute("href", "/safety");

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("opens the report dialog for this person", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "More options" }));
    await user.click(screen.getByRole("menuitem", { name: "Report Sam" }));
    expect(
      screen.getByRole("dialog", { name: "Report Sam" }),
    ).toBeInTheDocument();
  });

  it("blocks only after confirming", async () => {
    const { onBlockChange, user } = setup();
    jest.mocked(usersService.block).mockResolvedValue({ blocked: true });

    await user.click(screen.getByRole("button", { name: "More options" }));
    await user.click(screen.getByRole("menuitem", { name: "Block Sam" }));
    expect(usersService.block).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Block" }));
    await waitFor(() => expect(onBlockChange).toHaveBeenCalled());
    expect(usersService.block).toHaveBeenCalledWith("u-2");
    expect(toast.success).toHaveBeenCalledWith("You blocked Sam.");
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("unblocks straight from the menu", async () => {
    const { onBlockChange, user } = setup(true);
    jest.mocked(usersService.unblock).mockResolvedValue({ blocked: false });

    await user.click(screen.getByRole("button", { name: "More options" }));
    expect(
      screen.queryByRole("menuitem", { name: "Block Sam" }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("menuitem", { name: "Unblock Sam" }));

    await waitFor(() => expect(onBlockChange).toHaveBeenCalled());
    expect(usersService.unblock).toHaveBeenCalledWith("u-2");
  });
});
