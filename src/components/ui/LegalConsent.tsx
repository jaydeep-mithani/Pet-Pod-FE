import Link from "next/link";
import { MINIMUM_AGE } from "@/constants/legal";
import { ROUTES } from "@/lib/routes";

interface LegalConsentProps {
  /** Start of the sentence, e.g. "By creating an account". */
  action: string;
}

// New tab, so reading the terms doesn't wipe a half-filled form.
const LINK = {
  target: "_blank",
  className: "font-medium text-pink-600 hover:text-pink-700",
} as const;

/** The "you agree to our Terms" line shown wherever an account can be made. */
const LegalConsent: React.FC<LegalConsentProps> = ({ action }) => (
  <p className="text-center text-xs leading-relaxed text-gray-500">
    {action}, you confirm that you’re {MINIMUM_AGE} or older and agree to our{" "}
    <Link href={ROUTES.terms} {...LINK}>
      Terms of Use
    </Link>
    . Our{" "}
    <Link href={ROUTES.privacy} {...LINK}>
      Privacy Policy
    </Link>{" "}
    explains how we handle your information.
  </p>
);

export default LegalConsent;
