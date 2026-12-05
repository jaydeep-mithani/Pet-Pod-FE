import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { ApiError } from "@/lib/api/errors";
import { reportsService } from "@/lib/services/reports.service";
import { renderWithProviders } from "@/test-utils/render";
import ReportDialog from "./ReportDialog";

jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
jest.mock("@/lib/services/reports.service", () => ({
  ...jest.requireActual("@/lib/services/reports.service"),
  reportsService: { create: jest.fn() },
}));

const create = reportsService.create as jest.Mock;

function setup() {
  jest.clearAllMocks();
  const onClose = jest.fn();
  renderWithProviders(
    <ReportDialog
      open
      onClose={onClose}
      target={{ userId: "u-2", conversationId: "c-1" }}
      subject="Sam"
    />,
  );
  return { onClose, user: userEvent.setup() };
}

describe("ReportDialog", () => {
  it("needs a reason before it can send", async () => {
    const { user } = setup();
    expect(
      screen.getByRole("dialog", { name: "Report Sam" }),
    ).toBeInTheDocument();
    const send = screen.getByRole("button", { name: "Send report" });
    expect(send).toBeDisabled();

    await user.click(screen.getByRole("radio", { name: /scam/i }));
    expect(send).toBeEnabled();
    // The reason's hint explains what counts.
    expect(screen.getByText(/rehoming is free/i)).toBeInTheDocument();
  });

  it("sends the target, reason and trimmed details, then closes", async () => {
    const { onClose, user } = setup();
    create.mockResolvedValue({ id: "r-1" });

    await user.click(screen.getByRole("radio", { name: /harassment/i }));
    await user.type(
      screen.getByLabelText(/anything else/i),
      "  Kept messaging after I said no  ",
    );
    await user.click(screen.getByRole("button", { name: "Send report" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(create).toHaveBeenCalledWith({
      userId: "u-2",
      conversationId: "c-1",
      reason: "HARASSMENT",
      details: "Kept messaging after I said no",
    });
    expect(toast.success).toHaveBeenCalledWith(
      "Thanks for telling us. Our team will take a look.",
    );
  });

  it("leaves out empty details", async () => {
    const { user } = setup();
    create.mockResolvedValue({ id: "r-1" });

    await user.click(screen.getByRole("radio", { name: /spam/i }));
    await user.type(screen.getByLabelText(/anything else/i), "   ");
    await user.click(screen.getByRole("button", { name: "Send report" }));

    await waitFor(() => expect(create).toHaveBeenCalled());
    expect(create.mock.calls[0][0].details).toBeUndefined();
  });

  it("stays open and shows the server's message when sending fails", async () => {
    const { onClose, user } = setup();
    create.mockRejectedValue(
      new ApiError(429, "You've sent a lot of reports. Try again later."),
    );

    await user.click(screen.getByRole("radio", { name: /something else/i }));
    await user.click(screen.getByRole("button", { name: "Send report" }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        "You've sent a lot of reports. Try again later.",
      ),
    );
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Send report" })).toBeEnabled();
  });
});
