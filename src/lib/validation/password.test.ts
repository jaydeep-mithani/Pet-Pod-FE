import {
  checkPasswordRules,
  isPasswordStrongEnough,
  scorePasswordStrength,
} from "./password";

// Same table as Pet-Pod-BE/src/common/validators/is-strong-password.validator.spec.ts:
// the meter and the server gate must agree on every input.
describe("scorePasswordStrength", () => {
  it.each([
    ["", 0],
    ["abc", 1],
    ["abcdefghij", 1],
    ["abcdefghij1", 2],
    ["Abcdefghi1", 3],
    ["Abcdefgh1!", 4],
    ["Abcdefgh1!xy", 5],
  ])("scores %j as %i", (password, expected) => {
    expect(scorePasswordStrength(password)).toBe(expected);
  });
});

describe("checkPasswordRules", () => {
  it("evaluates each requirement independently", () => {
    expect(checkPasswordRules("Abcdefgh1!")).toEqual([
      { id: "length", label: "At least 10 characters", met: true },
      { id: "uppercase", label: "One uppercase letter (A-Z)", met: true },
      { id: "number", label: "One number (0-9)", met: true },
      { id: "special", label: "One special character (!@#$...)", met: true },
    ]);
    expect(
      checkPasswordRules("abcdefghi").every((rule) => rule.met === false),
    ).toBe(true);
  });
});

describe("isPasswordStrongEnough", () => {
  it("accepts passwords meeting all requirements", () => {
    expect(isPasswordStrongEnough("Abcdefgh1!")).toBe(true);
    expect(isPasswordStrongEnough("Correct-Horse-42!")).toBe(true);
  });

  it.each([
    ["shorter than 10 characters", "Abcdef1!x"],
    ["missing uppercase letter", "abcdefgh1!"],
    ["missing number", "Abcdefghi!"],
    ["missing special character", "Abcdefghi1"],
  ])("rejects passwords %s", (_label, password) => {
    expect(isPasswordStrongEnough(password)).toBe(false);
  });

  it("supports a custom minimum length", () => {
    expect(isPasswordStrongEnough("Abcdef1!", 8)).toBe(true);
    expect(isPasswordStrongEnough("Abcdef1!", 10)).toBe(false);
  });
});
