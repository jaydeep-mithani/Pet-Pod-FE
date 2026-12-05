import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { ApiError } from "@/lib/api/errors";
import {
  adminService,
  type AdminPerson,
  type AdminReport,
} from "@/lib/services/reports.service";
import { renderWithProviders } from "@/test-utils/render";
import AdminReportsPage from "./page";

let mockAuth: { user: { id: string; role?: "USER" | "ADMIN" } | null };

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: jest.fn(), push: jest.fn() }),
  usePathname: () => "/admin/reports",
}));
jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
jest.mock("@/lib/auth/AuthProvider", () => ({
  useAuth: () => ({ ...mockAuth, status: "authed" }),
}));
jest.mock("@/lib/services/reports.service", () => ({
  ...jest.requireActual("@/lib/services/reports.service"),
  adminService: {
    listReports: jest.fn(),
    dismissReport: jest.fn(),
    takeDownPet: jest.fn(),
    suspendUser: jest.fn(),
  },
}));

const listReports = adminService.listReports as jest.Mock;

const person = (id: string, name: string): AdminPerson => ({
  id,
  name,
  email: `${id}@example.com`,
  avatarUrl: null,
  deletedAt: null,
  suspendedAt: null,
});

const listingReport: AdminReport = {
  id: "r-1",
  reason: "SCAM",
  details: "Asked me for a $200 shipping fee.",
  status: "OPEN",
  createdAt: new Date().toISOString(),
  resolvedAt: null,
  resolutionNote: null,
  conversationId: null,
  reporter: person("u-1", "Riley Adopter"),
  reportedUser: person("u-2", "Sam Owner"),
  resolvedBy: null,
  pet: {
    id: "p-1",
    name: "Mochi",
    species: "DOG",
    status: "AVAILABLE",
    photos: [],
  },
};

function setup(role: "USER" | "ADMIN" = "ADMIN") {
  jest.clearAllMocks();
  mockAuth = { user: { id: "admin-1", role } };
  renderWithProviders(<AdminReportsPage />);
  return userEvent.setup();
}

describe("AdminReportsPage", () => {
  it("looks like a missing page to anyone who isn't an admin", () => {
    setup("USER");
    expect(screen.getByText("This page doesn't exist.")).toBeInTheDocument();
    expect(listReports).not.toHaveBeenCalled();
  });

  it("shows open reports with the listing, both people and the details", async () => {
    listReports.mockResolvedValue([listingReport]);
    setup();

    const card = await screen.findByRole("listitem", {
      name: "Scam or asking for money report",
    });
    expect(listReports).toHaveBeenCalledWith("OPEN");
    expect(within(card).getByText("Mochi")).toBeInTheDocument();
    expect(within(card).getByText("Sam Owner")).toBeInTheDocument();
    expect(within(card).getByText("Riley Adopter")).toBeInTheDocument();
    expect(
      within(card).getByText("Asked me for a $200 shipping fee."),
    ).toBeInTheDocument();
  });

  it("switches tabs", async () => {
    listReports.mockResolvedValue([]);
    const user = setup();
    expect(await screen.findByText(/no open reports/i)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Dismissed" }));
    await waitFor(() =>
      expect(listReports).toHaveBeenLastCalledWith("DISMISSED"),
    );
    expect(screen.getByRole("tab", { name: "Dismissed" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("dismisses a report with a note, then reloads", async () => {
    listReports.mockResolvedValueOnce([listingReport]).mockResolvedValue([]);
    jest.mocked(adminService.dismissReport).mockResolvedValue(listingReport);
    const user = setup();

    await user.click(await screen.findByRole("button", { name: "Dismiss" }));
    const dialog = screen.getByRole("dialog", {
      name: "Dismiss this report?",
    });
    await user.type(
      within(dialog).getByLabelText(/note for the record/i),
      "Fee was for a vet check",
    );
    await user.click(within(dialog).getByRole("button", { name: "Dismiss" }));

    await waitFor(() =>
      expect(adminService.dismissReport).toHaveBeenCalledWith(
        "r-1",
        "Fee was for a vet check",
      ),
    );
    expect(toast.success).toHaveBeenCalledWith("Report dismissed.");
    expect(await screen.findByText(/no open reports/i)).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("suspends the reported person and says what changed", async () => {
    listReports.mockResolvedValue([listingReport]);
    jest.mocked(adminService.suspendUser).mockResolvedValue({
      userId: "u-2",
      suspendedAt: new Date().toISOString(),
      removedListings: 2,
      resolvedReports: 1,
    });
    const user = setup();

    await user.click(
      await screen.findByRole("button", { name: "Suspend Sam Owner" }),
    );
    const dialog = screen.getByRole("dialog", { name: "Suspend Sam Owner?" });
    await user.click(within(dialog).getByRole("button", { name: "Suspend" }));

    await waitFor(() =>
      expect(adminService.suspendUser).toHaveBeenCalledWith("u-2", undefined),
    );
    expect(toast.success).toHaveBeenCalledWith(
      "Sam Owner suspended. 2 listings taken down, 1 report closed.",
    );
  });

  it("keeps the dialog open when an action fails", async () => {
    listReports.mockResolvedValue([listingReport]);
    jest
      .mocked(adminService.takeDownPet)
      .mockRejectedValue(new ApiError(409, "Already resolved"));
    const user = setup();

    await user.click(
      await screen.findByRole("button", { name: "Take down listing" }),
    );
    const dialog = screen.getByRole("dialog", {
      name: "Take down this listing?",
    });
    await user.click(within(dialog).getByRole("button", { name: "Take down" }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Already resolved"),
    );
    expect(dialog).toBeInTheDocument();
  });
});
