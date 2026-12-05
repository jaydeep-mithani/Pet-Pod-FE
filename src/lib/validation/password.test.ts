import {
  MIN_PASSWORD_STRENGTH,
  isPasswordStrongEnough,
  scorePasswordStrength,
} from "./password";

// Same table as Pet-Pod-BE/src/common/validators/is-strong-password.validator.spec.ts:
// the meter and the server gate must agree on every input.
describe("scorePasswordStrength", () => {
  it.each([
    ["", 0],
    ["abc", 1],
    ["abcdefgh", 1],
    ["abcdefgh1", 2],
    ["Abcdefgh1", 3],
    ["Abcdefgh1!", 4],
    ["Abcdefgh1!xy", 5],
  ])("scores %j as %i", (password, expected) => {
    expect(scorePasswordStrength(password)).toBe(expected);
  });
});

describe("isPasswordStrongEnough", () => {
  it("requires Medium (3)", () => {
    expect(MIN_PASSWORD_STRENGTH).toBe(3);
    expect(isPasswordStrongEnough("abcdefgh1")).toBe(false);
    expect(isPasswordStrongEnough("Abcdefgh1")).toBe(true);
  });
});
