import {
  loginSchema,
  makeChangePasswordSchema,
  resetPasswordSchema,
  signupSchema,
} from "./auth";

const STRONG = "Correct-Horse-42!";

/** Map of field path → first error message, for readable assertions. */
function errors(result: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) {
  if (result.success) return {};
  return Object.fromEntries(
    result.error!.issues.map((i) => [i.path.join("."), i.message]),
  );
}

describe("loginSchema", () => {
  it("needs a valid email and any password", () => {
    expect(
      loginSchema.safeParse({ email: "a@b.co", password: "x" }).success,
    ).toBe(true);
    expect(
      errors(loginSchema.safeParse({ email: "nope", password: "" })),
    ).toEqual({
      email: "Invalid email",
      password: "Password is required",
    });
  });
});

describe("signupSchema", () => {
  const valid = {
    name: "  Alex  ",
    email: "alex@example.com",
    password: STRONG,
    confirmPassword: STRONG,
  };

  it("accepts a valid signup and trims the name", () => {
    const result = signupSchema.safeParse(valid);
    expect(result.success).toBe(true);
    expect(result.data?.name).toBe("Alex");
  });

  it.each([
    ["Abcdef1!x", "Password must be at least 10 characters"],
    ["abcdefgh1!", "Password must include at least one uppercase letter"],
    ["Abcdefghi!", "Password must include at least one number"],
    ["Abcdefghi1", "Password must include at least one special character"],
  ])("rejects %j with a specific message", (password, message) => {
    expect(
      errors(
        signupSchema.safeParse({
          ...valid,
          password,
          confirmPassword: password,
        }),
      ).password,
    ).toBe(message);
  });

  it("flags a mismatched confirmation on the confirm field", () => {
    expect(
      errors(
        signupSchema.safeParse({ ...valid, confirmPassword: "Other-Pass-1!" }),
      ),
    ).toEqual({ confirmPassword: "Passwords don't match" });
  });
});

describe("resetPasswordSchema", () => {
  it("requires at least 10 characters", () => {
    expect(
      errors(
        resetPasswordSchema.safeParse({
          password: "Abcdef1!",
          confirmPassword: "Abcdef1!",
        }),
      ).password,
    ).toBe("Password must be at least 10 characters");
  });
});

describe("makeChangePasswordSchema", () => {
  it("requires the current password when the account has one", () => {
    const schema = makeChangePasswordSchema(true);
    expect(
      errors(
        schema.safeParse({
          currentPassword: "",
          newPassword: STRONG,
          confirmPassword: STRONG,
        }),
      ),
    ).toEqual({ currentPassword: "Enter your current password" });
  });

  it("lets a Google-only account set a first password without one", () => {
    const schema = makeChangePasswordSchema(false);
    expect(
      schema.safeParse({ newPassword: STRONG, confirmPassword: STRONG })
        .success,
    ).toBe(true);
  });

  it("checks strength and confirmation of the new password", () => {
    const schema = makeChangePasswordSchema(false);
    expect(
      errors(
        schema.safeParse({ newPassword: STRONG, confirmPassword: "different" }),
      ),
    ).toEqual({ confirmPassword: "Passwords don't match" });
    expect(
      errors(
        schema.safeParse({
          newPassword: "Abcdefghij",
          confirmPassword: "Abcdefghij",
        }),
      ).newPassword,
    ).toBe("Password must include at least one special character");
  });
});
