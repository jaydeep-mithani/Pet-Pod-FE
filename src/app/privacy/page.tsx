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
  title: `Privacy Policy | ${APP_NAME}`,
  description:
    "What Pet Pod collects, who can see it, which services handle it, how long it is kept and how to have it deleted.",
  alternates: { canonical: ROUTES.privacy },
};

// Keep this in step with what the app really does: the API's Prisma schema,
// the auth cookies, account deletion (UsersService.anonymizeMe) and the
// services both apps run on.
const SECTIONS: InfoSection[] = [
  {
    id: "who-we-are",
    title: "Who is responsible",
    body: (
      <p>
        Pet Pod is a personal project run by {OPERATOR_NAME}, who is responsible
        for your information (“we” on this page). For anything about privacy,
        write to <ContactLink />.
      </p>
    ),
  },
  {
    id: "what-we-collect",
    title: "What we collect",
    body: (
      <>
        <ul>
          <li>
            <strong>Your account:</strong> name, email address and password. We
            store only a one-way hash of the password, never the password
            itself.
          </li>
          <li>
            <strong>Google sign-in, if you use it:</strong> your name, email
            address, profile picture and Google account ID.
          </li>
          <li>
            <strong>Your profile, if you fill it in:</strong> photo, bio, city,
            region and country.
          </li>
          <li>
            <strong>Your listings:</strong> the pet’s details, story, photos,
            and the city, region and country you enter.
          </li>
          <li>
            <strong>Your chats:</strong> messages, and when they were sent,
            delivered and read.
          </li>
          <li>
            <strong>Safety records:</strong> people you block, and reports made
            by you or about you.
          </li>
          <li>
            <strong>Technical data:</strong> your IP address and basic request
            details, which our servers and hosting providers use to deliver the
            site, limit abuse and keep logs.
          </li>
        </ul>
        <p>
          We don’t use advertising or analytics trackers, we don’t read your
          device’s location, and we don’t take payments.
        </p>
      </>
    ),
  },
  {
    id: "how-we-use-it",
    title: "How we use it",
    body: (
      <>
        <ul>
          <li>
            To run the service you signed up for: your account, listings and
            chats.
          </li>
          <li>
            To send emails the service needs, such as verification codes and
            password resets.
          </li>
          <li>
            To email you about messages you missed. These emails include the
            start of the message. You can turn them off in{" "}
            <TextLink href={ROUTES.settingsAccount}>Settings</TextLink>.
          </li>
          <li>
            To keep people and animals safe: handling reports, and preventing
            scams and abuse.
          </li>
          <li>To meet legal obligations.</li>
        </ul>
        <p>
          Where the law asks for a legal basis, ours is providing the service
          you asked for, our legitimate interest in keeping it safe and working,
          and legal obligations. We don’t sell your information or use it for
          advertising.
        </p>
      </>
    ),
  },
  {
    id: "who-can-see-it",
    title: "Who can see it",
    body: (
      <ul>
        <li>
          <strong>Anyone, even without an account:</strong> your listings, and
          your name, photo, bio, city, region, country and the date you joined.
          Your email address is never shown on your profile or listings.
        </li>
        <li>
          <strong>Search engines and link previews:</strong> listings can appear
          in search results, and sharing a listing’s link shows its photo and
          details. We ask search engines not to list profiles or pets that have
          been adopted.
        </li>
        <li>
          <strong>Signed-in users:</strong> whether you are online.
        </li>
        <li>
          <strong>The person you chat with:</strong> your messages, when you are
          typing, and whether you received and read theirs.
        </li>
        <li>
          <strong>Pet Pod administrators:</strong> reports, including the names
          and email addresses of the people involved. Chats are not end-to-end
          encrypted. We only look at one when we need to, for example to handle
          a report, fix a problem or follow the law.
        </li>
        <li>
          <strong>Authorities:</strong> what the law requires us to share, or
          what is needed to protect someone from serious harm.
        </li>
      </ul>
    ),
  },
  {
    id: "services",
    title: "Services we rely on",
    body: (
      <>
        <p>These companies handle information so that Pet Pod can work:</p>
        <ul>
          <li>
            <strong>Vercel</strong> hosts the website.
          </li>
          <li>
            <strong>Render</strong> hosts our server.
          </li>
          <li>
            <strong>Neon</strong> hosts the database.
          </li>
          <li>
            <strong>Cloudinary</strong> stores photos.
          </li>
          <li>
            <strong>Google</strong> sends our emails through Gmail and provides
            Google sign-in.
          </li>
          <li>
            <strong>Unsplash</strong> provides the background photos on the
            sign-in pages. Your browser loads them from Unsplash, which
            therefore sees your IP address.
          </li>
        </ul>
        <p>
          They may store or process information in countries other than yours,
          where privacy laws can be different.
        </p>
      </>
    ),
  },
  {
    id: "google",
    title: "Information from Google",
    body: (
      <p>
        We use what Google gives us only to sign you in and to set up your Pet
        Pod account and profile. Our use of it follows the{" "}
        <TextLink href="https://developers.google.com/terms/api-services-user-data-policy">
          Google API Services User Data Policy
        </TextLink>
        , including its Limited Use requirements. You can remove Pet Pod’s
        access at any time in your{" "}
        <TextLink href="https://myaccount.google.com/connections">
          Google account settings
        </TextLink>
        .
      </p>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and browser storage",
    body: (
      <>
        <p>We only use what the site needs to work:</p>
        <ul>
          <li>
            <strong>pp_access</strong> and <strong>pp_refresh</strong> are
            cookies that keep you signed in. They last about 15 minutes and up
            to 30 days, and signing out removes them.
          </li>
          <li>
            <strong>pp-motion-vibe</strong> remembers your theme in your
            browser’s local storage.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "how-long",
    title: "How long we keep it",
    body: (
      <>
        <p>We keep your information while you have an account.</p>
        <ul>
          <li>
            <strong>If you delete a listing,</strong> its photos and every chat
            about it are deleted too, for both people.
          </li>
          <li>
            <strong>If you delete your account,</strong> we erase your name,
            email address, password, Google link, photo link, bio and location
            from it. Your messages stay visible to the people you wrote to,
            under the name “Deleted user”. Your listings are hidden, but their
            text and the photos you uploaded, including your profile photo, stay
            in our storage. To have those erased too, write to us.
          </li>
          <li>
            <strong>Reports and blocks</strong> are kept after that, so that we
            can deal with repeated abuse.
          </li>
          <li>
            Copies can remain for a limited time in backups and logs held by the
            services above.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "Your choices and rights",
    body: (
      <>
        <p>
          You can edit your profile and listings, turn off message emails and
          delete your account yourself in{" "}
          <TextLink href={ROUTES.settings}>Settings</TextLink>.
        </p>
        <p>
          Wherever you live, you can also ask us for a copy of your information,
          or ask us to correct it, delete it or stop using it in a certain way.
          Write to <ContactLink /> from the address on your account and we will
          answer within 30 days. Depending on where you live, you may also have
          the right to complain to your data protection authority.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <p>
        Connections to the site are encrypted and passwords are hashed. No
        system is perfectly secure, so use a password you don’t use anywhere
        else, and don’t put your home address or other sensitive details in a
        listing.
      </p>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        Pet Pod is for people aged {MINIMUM_AGE} and over. If you believe
        someone younger has an account, tell us and we will remove it.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We will update this page when what we do changes, and the date at the
        top shows when we last did.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <InfoPage
      title="Privacy Policy"
      updated={LEGAL_UPDATED}
      intro={
        <p>
          In short: we collect what Pet Pod needs to work, we don’t sell it, and
          there are no ads or trackers. The details are below.
        </p>
      }
      sections={SECTIONS}
    />
  );
}
