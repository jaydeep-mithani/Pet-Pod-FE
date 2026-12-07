import { render, screen, within } from "@testing-library/react";
import PrivacyPage from "@/app/privacy/page";
import SafetyPage from "@/app/safety/page";
import TermsPage from "@/app/terms/page";
import { CONTACT_EMAIL, LEGAL_UPDATED, OPERATOR_NAME } from "@/constants/legal";

const PAGES = [
  { title: "Terms of Use", Page: TermsPage, policy: true },
  { title: "Privacy Policy", Page: PrivacyPage, policy: true },
  { title: "Safety tips", Page: SafetyPage, policy: false },
];

describe.each(PAGES)("$title page", ({ title, Page, policy }) => {
  it("has a contents list whose links all land on a section", () => {
    const { container } = render(<Page />);
    expect(
      screen.getByRole("heading", { level: 1, name: title }),
    ).toBeInTheDocument();

    const contents = screen.getByRole("navigation", { name: "On this page" });
    const links = within(contents).getAllByRole("link");
    const ids = links.map((a) => a.getAttribute("href")!.slice(1));
    expect(new Set(ids).size).toBe(ids.length);
    for (const link of links) {
      const id = link.getAttribute("href")!.slice(1);
      expect(
        within(container.querySelector<HTMLElement>(`#${id}`)!).getByRole(
          "heading",
          { level: 2, name: link.textContent! },
        ),
      ).toBeInTheDocument();
    }
  });

  it("keeps the space after bold labels and links", () => {
    const { container } = render(<Page />);
    const glued = [...container.querySelectorAll("strong, p a, li a")]
      .map((el) => (el.nextSibling?.textContent ?? "").slice(0, 12))
      .filter((after) => /^[A-Za-z0-9]/.test(after));
    expect(glued).toEqual([]);
  });

  it("says how to get in touch", () => {
    render(<Page />);
    expect(
      screen.getAllByRole("link", { name: CONTACT_EMAIL })[0],
    ).toHaveAttribute("href", `mailto:${CONTACT_EMAIL}`);
  });

  it("shows the operator and date only on the policies", () => {
    const { container } = render(<Page />);
    const text = container.textContent;
    expect(text?.includes(OPERATOR_NAME)).toBe(policy);
    expect(text?.includes(`Last updated ${LEGAL_UPDATED}`)).toBe(policy);
  });
});

it("Terms links to a section that exists in the Privacy Policy", () => {
  const terms = render(<TermsPage />);
  const href = terms.container
    .querySelector('a[href^="/privacy#"]')!
    .getAttribute("href")!;
  terms.unmount();

  const privacy = render(<PrivacyPage />);
  expect(
    privacy.container.querySelector(`#${href.split("#")[1]}`),
  ).toBeInTheDocument();
});
