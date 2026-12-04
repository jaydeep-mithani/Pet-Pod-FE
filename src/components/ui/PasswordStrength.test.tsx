import { screen } from "@testing-library/react";
import { renderWithProviders } from "@/test-utils/render";
import PasswordStrength from "./PasswordStrength";

describe("PasswordStrength", () => {
  it.each([
    ["", "Password strength"],
    ["abc", "Very weak"],
    ["abcdefgh1", "Weak"],
    ["Abcdefgh1", "Medium"],
    ["Abcdefgh1!", "Strong"],
    ["Abcdefgh1!xy", "Very strong"],
  ])("labels %j as %s", (value, label) => {
    renderWithProviders(<PasswordStrength value={value} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it("announces changes to screen readers", () => {
    const { container } = renderWithProviders(<PasswordStrength value="abc" />);
    expect(container.firstChild).toHaveAttribute("aria-live", "polite");
  });
});
