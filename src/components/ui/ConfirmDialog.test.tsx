import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ConfirmDialog from "./ConfirmDialog";

function setup(
  props: Partial<React.ComponentProps<typeof ConfirmDialog>> = {},
) {
  const onClose = jest.fn();
  const onConfirm = jest.fn();
  render(
    <ConfirmDialog
      open
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete your account?"
      description="There's no way back."
      confirmLabel="Delete"
      cancelLabel="Keep"
      {...props}
    />,
  );
  return { onClose, onConfirm, user: userEvent.setup() };
}

describe("ConfirmDialog", () => {
  it("renders nothing while closed", () => {
    setup({ open: false });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("is a labelled, described modal dialog", () => {
    setup();
    const dialog = screen.getByRole("dialog", { name: "Delete your account?" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("There's no way back.");
  });

  it("confirms, cancels and closes on Escape", async () => {
    const { onClose, onConfirm, user } = setup();
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Keep" }));
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("locks itself while the action is in flight", async () => {
    const { onClose, onConfirm, user } = setup({ loading: true });
    expect(screen.getByRole("button", { name: "Delete…" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Keep" })).toBeDisabled();

    await user.keyboard("{Escape}");
    expect(onClose).not.toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
