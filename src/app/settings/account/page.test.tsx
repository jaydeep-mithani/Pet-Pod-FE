import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { ApiError } from "@/lib/api/errors";
import { authService } from "@/lib/services/auth.service";
import { usersService } from "@/lib/services/users.service";
import { renderWithProviders } from "@/test-utils/render";
import type { User } from "@/types";
import SettingsAccountPage from "./page";

const mockRouter = { push: jest.fn(), replace: jest.fn() };
let mockAuth: {
  user: User | null;
  refresh: jest.Mock;
  logout: jest.Mock;
};

jest.mock("next/navigation", () => ({ useRouter: () => mockRouter }));
jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
jest.mock("@/lib/auth/AuthProvider", () => ({ useAuth: () => mockAuth }));
jest.mock("@/lib/services/auth.service", () => ({
  authService: { changePassword: jest.fn(), logoutAll: jest.fn() },
}));
jest.mock("@/lib/services/users.service", () => ({
  usersService: {
    deleteMe: jest.fn(),
    updateMe: jest.fn(),
    listBlocks: jest.fn().mockResolvedValue([]),
    unblock: jest.fn(),
  },
}));

const STRONG = "Correct-Horse-42!";

const baseUser: User = {
  id: "u1",
  email: "alex@example.com",
  name: "Alex",
  avatarUrl: null,
  bio: null,
  city: null,
  region: null,
  country: null,
  emailVerified: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  hasPassword: true,
  googleLinked: false,
  messageEmails: true,
};

function setup(overrides: Partial<User> = {}) {
  jest.clearAllMocks();
  mockAuth = {
    user: { ...baseUser, ...overrides },
    refresh: jest.fn().mockResolvedValue(undefined),
    logout: jest.fn().mockResolvedValue(undefined),
  };
  const user = userEvent.setup();
  renderWithProviders(<SettingsAccountPage />);
  return user;
}

async function fillNewPassword(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/^new password/i), STRONG);
  await user.type(screen.getByLabelText(/^confirm new password/i), STRONG);
}

describe("Settings › Account › password", () => {
  it("changes the password and confirms it", async () => {
    const user = setup();
    jest.mocked(authService.changePassword).mockResolvedValue({ ok: true });

    await user.type(screen.getByLabelText(/^current password/i), "old-one");
    await fillNewPassword(user);
    await user.click(screen.getByRole("button", { name: "Update password" }));

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith(
        "Password updated. Other devices were signed out.",
      ),
    );
    expect(authService.changePassword).toHaveBeenCalledWith({
      currentPassword: "old-one",
      newPassword: STRONG,
    });
    expect(mockAuth.refresh).toHaveBeenCalled();
    expect(screen.getByLabelText(/^new password/i)).toHaveValue("");
  });

  it("shows a 403 inline on the current-password field", async () => {
    const user = setup();
    jest
      .mocked(authService.changePassword)
      .mockRejectedValue(new ApiError(403, "Forbidden"));

    await user.type(screen.getByLabelText(/^current password/i), "wrong");
    await fillNewPassword(user);
    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(
      await screen.findByText("Current password is incorrect"),
    ).toBeInTheDocument();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("treats a 401 as an expired session, not a wrong password", async () => {
    const user = setup();
    jest
      .mocked(authService.changePassword)
      .mockRejectedValue(new ApiError(401, "Unauthorized"));

    await user.type(screen.getByLabelText(/^current password/i), "old-one");
    await fillNewPassword(user);
    await user.click(screen.getByRole("button", { name: "Update password" }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        "Your session expired. Please sign in again.",
      ),
    );
    expect(
      screen.queryByText("Current password is incorrect"),
    ).not.toBeInTheDocument();
  });

  it("blocks a weak new password before calling the server", async () => {
    const user = setup();
    await user.type(screen.getByLabelText(/^current password/i), "old-one");
    await user.type(screen.getByLabelText(/^new password/i), "abcdefghi1");
    await user.type(
      screen.getByLabelText(/^confirm new password/i),
      "abcdefghi1",
    );

    expect(screen.getByText("Weak")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(
      await screen.findByText(/at least one uppercase letter/i),
    ).toBeInTheDocument();
    expect(authService.changePassword).not.toHaveBeenCalled();
  });

  it("lets a Google-only account set a first password", async () => {
    const user = setup({ hasPassword: false, googleLinked: true });
    jest.mocked(authService.changePassword).mockResolvedValue({ ok: true });

    expect(screen.getByText("Set a password")).toBeInTheDocument();
    expect(
      screen.queryByLabelText(/^current password/i),
    ).not.toBeInTheDocument();

    await fillNewPassword(user);
    await user.click(screen.getByRole("button", { name: "Set password" }));

    await waitFor(() =>
      expect(authService.changePassword).toHaveBeenCalledWith({
        currentPassword: undefined,
        newPassword: STRONG,
      }),
    );
    expect(toast.success).toHaveBeenCalledWith(
      "Password set. You can now sign in with email too.",
    );
  });
});

describe("Settings › Account › notifications", () => {
  const toggle = () =>
    screen.getByRole("switch", { name: "Email me about new messages" });

  it("turns message emails off and refreshes the user", async () => {
    const user = setup();
    let resolve!: (u: User) => void;
    jest
      .mocked(usersService.updateMe)
      .mockReturnValue(new Promise((r) => (resolve = r)));

    expect(toggle()).toBeChecked();
    await user.click(toggle());

    // Shows the new value and blocks double-clicks while saving.
    expect(toggle()).not.toBeChecked();
    expect(toggle()).toBeDisabled();
    expect(usersService.updateMe).toHaveBeenCalledWith({
      messageEmails: false,
    });

    resolve({ ...baseUser, messageEmails: false });
    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith("Message emails turned off."),
    );
    expect(mockAuth.refresh).toHaveBeenCalled();
    expect(toggle()).toBeEnabled();
  });

  it("falls back to the saved value when saving fails", async () => {
    const user = setup();
    jest
      .mocked(usersService.updateMe)
      .mockRejectedValue(new ApiError(500, "Server error"));

    await user.click(toggle());

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Server error"),
    );
    expect(toggle()).toBeChecked();
    expect(mockAuth.refresh).not.toHaveBeenCalled();
  });

  it("tells unverified users they need to verify first", () => {
    setup({ emailVerified: false, messageEmails: true });
    expect(toggle()).toHaveAccessibleDescription(
      "Verify your email to get these.",
    );
  });

  it("hides the setting when the API doesn't support it yet", () => {
    setup({ messageEmails: undefined });
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });
});

describe("Settings › Account › delete", () => {
  const deleteButton = () =>
    screen.getByRole("button", { name: "Delete my account" });

  it("needs the password, then a confirmation, before deleting", async () => {
    const user = setup();
    jest.mocked(usersService.deleteMe).mockResolvedValue({ ok: true });

    expect(deleteButton()).toBeDisabled();
    await user.type(screen.getByLabelText(/^confirm your password/i), "pw");
    expect(deleteButton()).toBeEnabled();

    await user.click(deleteButton());
    const dialog = screen.getByRole("dialog", { name: "Delete your account?" });
    expect(usersService.deleteMe).not.toHaveBeenCalled();

    await user.click(
      within(dialog).getByRole("button", { name: "Delete my account" }),
    );

    await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith("/"));
    expect(usersService.deleteMe).toHaveBeenCalledWith("pw");
    expect(mockAuth.logout).toHaveBeenCalled();
  });

  it("closes the dialog and explains a wrong password (403)", async () => {
    const user = setup();
    jest
      .mocked(usersService.deleteMe)
      .mockRejectedValue(new ApiError(403, "Forbidden"));

    await user.type(screen.getByLabelText(/^confirm your password/i), "nope");
    await user.click(deleteButton());
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: "Delete my account",
      }),
    );

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("That password is incorrect."),
    );
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(mockAuth.logout).not.toHaveBeenCalled();
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });

  it("asks a Google-only account to type DELETE instead", async () => {
    const user = setup({ hasPassword: false, googleLinked: true });
    jest.mocked(usersService.deleteMe).mockResolvedValue({ ok: true });

    expect(
      screen.queryByLabelText(/^confirm your password/i),
    ).not.toBeInTheDocument();
    await user.type(screen.getByLabelText(/type delete to confirm/i), "delet");
    expect(deleteButton()).toBeDisabled();
    await user.type(screen.getByLabelText(/type delete to confirm/i), "e");
    expect(deleteButton()).toBeEnabled();

    await user.click(deleteButton());
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: "Delete my account",
      }),
    );
    await waitFor(() =>
      expect(usersService.deleteMe).toHaveBeenCalledWith(undefined),
    );
  });
});
