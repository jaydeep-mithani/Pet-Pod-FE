import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { SUSPENDED_MESSAGE } from "@/constants/legal";
import { ApiError } from "@/lib/api/errors";
import { renderWithProviders } from "@/test-utils/render";
import LoginPage from "./page";

let mockQuery = "";
const mockLogin = jest.fn();
const mockRouter = { replace: jest.fn(), push: jest.fn() };

jest.mock("next/navigation", () => ({
  useRouter: () => mockRouter,
  useSearchParams: () => new URLSearchParams(mockQuery),
}));
jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
jest.mock("@/lib/auth/AuthProvider", () => ({
  useAuth: () => ({ login: mockLogin, status: "guest", user: null }),
}));

function setup(query = "") {
  jest.clearAllMocks();
  mockQuery = query;
  renderWithProviders(<LoginPage />);
  return userEvent.setup();
}

async function signIn(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/^email/i), "sam@example.com");
  await user.type(screen.getByLabelText(/^password/i), "Correct-Horse-42!");
  await user.click(screen.getByRole("button", { name: "Sign in" }));
}

describe("LoginPage", () => {
  it("tells a suspended person where to write, without blaming the password", async () => {
    const user = setup();
    mockLogin.mockRejectedValue(
      new ApiError(403, "This account has been suspended.", {
        code: "ACCOUNT_SUSPENDED",
      }),
    );
    await signIn(user);

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(SUSPENDED_MESSAGE),
    );
    expect(screen.queryByText("Incorrect email or password")).toBeNull();
  });

  it("shows the same message when Google sign-in is refused", () => {
    setup("error=suspended");
    expect(toast.error).toHaveBeenCalledWith(SUSPENDED_MESSAGE);
  });

  it("still marks the password field after a wrong password", async () => {
    const user = setup();
    mockLogin.mockRejectedValue(new ApiError(401, "Invalid credentials"));
    await signIn(user);

    expect(
      await screen.findByText("Incorrect email or password"),
    ).toBeInTheDocument();
  });

  it("links the terms and privacy policy in a new tab", () => {
    setup();
    for (const [name, href] of [
      ["Terms of Use", "/terms"],
      ["Privacy Policy", "/privacy"],
    ]) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("target", "_blank");
    }
  });
});
