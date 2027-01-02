import { screen } from "@testing-library/react";
import { renderWithProviders } from "@/test-utils/render";
import PasswordStrength from "./PasswordStrength";

describe("PasswordStrength", () => {
  it.each([
    ["", "Password strength"],
    ["abc", "Very weak"],
    ["abcdefghij1", "Weak"],
    ["Abcdef1!x", "Weak"],
    ["abcdefgh1!", "Weak"],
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

  it("renders the required password checklist", () => {
    renderWithProviders(<PasswordStrength value="Abcdefgh1!" />);
    expect(screen.getByText("At least 10 characters")).toBeInTheDocument();
    expect(screen.getByText("One uppercase letter (A-Z)")).toBeInTheDocument();
    expect(screen.getByText("One number (0-9)")).toBeInTheDocument();
    expect(
      screen.getByText("One special character (!@#$...)"),
    ).toBeInTheDocument();
  });

  it("respects a custom minLength in the checklist", () => {
    renderWithProviders(<PasswordStrength value="Abcdef1!" minLength={12} />);
    expect(screen.getByText("At least 12 characters")).toBeInTheDocument();
  });
});
