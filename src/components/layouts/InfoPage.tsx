import Link from "next/link";
import Footer from "@/components/sections/Footer";
import { CONTACT_EMAIL } from "@/constants/legal";
import { cn } from "@/utils";

export interface InfoSection {
  /** Anchor, e.g. "cookies" for /privacy#cookies. */
  id: string;
  title: string;
  body: React.ReactNode;
}

interface InfoPageProps {
  title: string;
  intro: React.ReactNode;
  /** "Last updated" date; leave out for pages that aren't policies. */
  updated?: string;
  sections: InfoSection[];
}

// Spacing and list styles for section bodies, so pages can use plain tags.
// No colours here: the vibe themes recolour by class name, which a nested
// selector like [&_a]:text-pink-600 would miss. Links use TextLink instead.
//
// Write ’ “ ” in the copy, not &apos; etc.: in a multi-line text node with an
// entity, the compiler drops the space after a preceding tag.
const BODY = cn(
  "mt-3 space-y-3 text-base leading-relaxed text-gray-600",
  "[&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5",
  "[&_strong]:font-semibold",
);

/** Long-form text page (Terms, Privacy, Safety tips) with a contents list. */
const InfoPage: React.FC<InfoPageProps> = ({
  title,
  intro,
  updated,
  sections,
}) => (
  <main className="min-h-screen bg-white pt-28 sm:pt-32">
    <section className="bg-gradient-to-b from-rose-50/60 to-white pb-10">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          {title}
        </h1>
        {updated && (
          <p className="mt-2 text-sm text-gray-500">Last updated {updated}</p>
        )}
        <div className={BODY}>{intro}</div>
      </div>
    </section>

    <div className="mx-auto max-w-3xl px-4 pb-24 sm:px-6 lg:px-8">
      <nav
        aria-label="On this page"
        className="rounded-2xl border border-gray-200 bg-white p-5"
      >
        <p className="text-sm font-semibold text-gray-900">On this page</p>
        <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="text-sm text-gray-600 transition-colors hover:text-pink-600"
              >
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {sections.map((s) => (
        <section
          key={s.id}
          id={s.id}
          aria-labelledby={`${s.id}-title`}
          className="scroll-mt-28 pt-10"
        >
          <h2
            id={`${s.id}-title`}
            className="text-xl font-semibold text-gray-900"
          >
            {s.title}
          </h2>
          <div className={BODY}>{s.body}</div>
        </section>
      ))}
    </div>

    <Footer />
  </main>
);

interface TextLinkProps {
  href: string;
  children: React.ReactNode;
}

/** Underlined link inside body text; internal, external or mailto. */
export const TextLink: React.FC<TextLinkProps> = ({ href, children }) => (
  <Link
    href={href}
    className="font-medium text-pink-600 underline underline-offset-2 hover:text-pink-700"
  >
    {children}
  </Link>
);

export const ContactLink: React.FC = () => (
  <TextLink href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</TextLink>
);

export default InfoPage;
