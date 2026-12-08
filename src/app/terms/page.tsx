import type { Metadata } from "next";
import InfoPage, {
  ContactLink,
  TextLink,
  type InfoSection,
} from "@/components/layouts/InfoPage";
import { APP_NAME } from "@/constants";
import { LEGAL_UPDATED, MINIMUM_AGE, OPERATOR_NAME } from "@/constants/legal";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  title: `Terms of Use | ${APP_NAME}`,
  description:
    "The rules for using Pet Pod: no money for pets, honest listings, and who is responsible for what.",
  alternates: { canonical: ROUTES.terms },
};

const SECTIONS: InfoSection[] = [
  {
    id: "what-pet-pod-is",
    title: "What Pet Pod is",
    body: (
      <>
        <p>
          Pet Pod is a free website where people who can’t keep a pet meet
          people who can. It is a personal project run by {OPERATOR_NAME}, not a
          business. In these terms, “we” means {OPERATOR_NAME}.
        </p>
        <p>
          We are not a shelter, breeder, vet or pet shop. We don’t own, inspect,
          transport or look after any animal, and we are not part of any
          agreement between the people who meet here.
        </p>
      </>
    ),
  },
  {
    id: "who-can-use-it",
    title: "Who can use it",
    body: (
      <ul>
        <li>You must be at least {MINIMUM_AGE} years old.</li>
        <li>
          Use your own details, keep them accurate, and keep your password to
          yourself. You are responsible for what happens on your account.
        </li>
        <li>
          If we suspended your account, don’t open another one. Write to us
          instead.
        </li>
      </ul>
    ),
  },
  {
    id: "no-money",
    title: "No money for pets",
    body: (
      <p>
        Pets on Pet Pod are given, never sold. You can’t ask for, offer or
        accept payment for a pet. That includes prices, adoption fees, deposits,
        shipping charges, gifts and trades. Breeding and resale are not allowed
        either.
      </p>
    ),
  },
  {
    id: "listing-a-pet",
    title: "Listing a pet",
    body: (
      <ul>
        <li>
          Only list a pet that is yours, or that you have the owner’s permission
          to rehome.
        </li>
        <li>
          Be honest, especially about health, behaviour and the reason for
          rehoming.
        </li>
        <li>
          Only list an animal that is legal to keep and to rehome where you
          live.
        </li>
        <li>Use photos you have the right to share.</li>
        <li>Update the listing when the pet has found a home.</li>
      </ul>
    ),
  },
  {
    id: "meeting-and-rehoming",
    title: "Meeting and rehoming",
    body: (
      <>
        <p>
          Whether to meet someone, hand over a pet or take one home is your
          decision. We don’t check identities, homes, listings or the health of
          any pet. Please read the{" "}
          <TextLink href={ROUTES.safety}>safety tips</TextLink> first.
        </p>
        <p>
          You are responsible for following the laws that apply to you, such as
          rules on ownership, vaccination, microchips, licences and moving
          animals between regions or countries.
        </p>
      </>
    ),
  },
  {
    id: "behaviour",
    title: "How to behave",
    body: (
      <>
        <p>Be kind to animals and to other people. Don’t:</p>
        <ul>
          <li>harass, threaten or discriminate against anyone;</li>
          <li>scam people, or pretend to be someone you’re not;</li>
          <li>post anything cruel to animals, illegal, sexual or hateful;</li>
          <li>send spam or advertising;</li>
          <li>share someone’s personal details without their permission;</li>
          <li>
            copy data from the site in bulk, break into it, overload it or get
            around its limits.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "your-content",
    title: "Your content",
    body: (
      <p>
        Your listings, photos and messages stay yours. You give us permission to
        store them, resize them and show them as needed to run Pet Pod, for as
        long as they are on it. What happens when you delete something is in the{" "}
        <TextLink href={`${ROUTES.privacy}#how-long`}>Privacy Policy</TextLink>.
      </p>
    ),
  },
  {
    id: "reports-and-suspensions",
    title: "Reports, takedowns and suspensions",
    body: (
      <>
        <p>
          You can report a listing or a person, and block people you don’t want
          to hear from. We may take down a listing or suspend an account that
          breaks these terms or puts people or animals at risk, without notice
          if needed. We can’t promise to review every report or to catch every
          problem.
        </p>
        <p>
          If you think we got it wrong, write to <ContactLink />.
        </p>
      </>
    ),
  },
  {
    id: "leaving",
    title: "Leaving",
    body: (
      <p>
        You can stop using Pet Pod at any time and delete your account in{" "}
        <TextLink href={ROUTES.settingsAccount}>Settings</TextLink>.
      </p>
    ),
  },
  {
    id: "no-guarantees",
    title: "No guarantees",
    body: (
      <p>
        Pet Pod is a free project provided as it is. It may have mistakes, be
        unavailable, change or shut down. We don’t guarantee that a listing is
        accurate, that a pet is healthy or suitable, or that another person is
        who they say they are.
      </p>
    ),
  },
  {
    id: "responsibility",
    title: "Our responsibility to you",
    body: (
      <>
        <p>
          As far as the law allows, we are not responsible for losses or harm
          that come from a pet, a meeting, a rehoming, something another person
          did or said, or the site being unavailable.
        </p>
        <p>
          Nothing in these terms limits responsibility that can’t legally be
          limited, or takes away rights you have under the laws of the place
          where you live.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms, and the date at the top shows when we last
        did. If you keep using Pet Pod after a change, the new terms apply. If
        you don’t agree with them, please stop using it and delete your account.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        Questions about these terms: <ContactLink />.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <InfoPage
      title="Terms of Use"
      updated={LEGAL_UPDATED}
      intro={
        <p>
          These are the rules for using Pet Pod. By creating an account or using
          the site, you agree to them. The{" "}
          <TextLink href={ROUTES.privacy}>Privacy Policy</TextLink> explains
          what we do with your information.
        </p>
      }
      sections={SECTIONS}
    />
  );
}
