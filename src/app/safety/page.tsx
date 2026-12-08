import type { Metadata } from "next";
import InfoPage, {
  ContactLink,
  TextLink,
  type InfoSection,
} from "@/components/layouts/InfoPage";
import { APP_NAME } from "@/constants";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  title: `Safety tips | ${APP_NAME}`,
  description:
    "How to spot a pet scam, meet safely, and hand over or adopt a pet with care.",
  alternates: { canonical: ROUTES.safety },
};

const SECTIONS: InfoSection[] = [
  {
    id: "never-pay",
    title: "Never pay for a pet here",
    body: (
      <>
        <p>
          Every pet on Pet Pod is free. If someone asks for money, it’s against
          our rules and very likely a scam, whatever the reason:
        </p>
        <ul>
          <li>a deposit to “hold” the pet;</li>
          <li>shipping, a courier, a travel crate or insurance;</li>
          <li>vet bills, vaccines or paperwork to be paid in advance;</li>
          <li>gift cards, crypto or a bank transfer of any kind.</li>
        </ul>
        <p>Don’t pay. Report them and stop replying.</p>
      </>
    ),
  },
  {
    id: "warning-signs",
    title: "Other warning signs",
    body: (
      <ul>
        <li>They won’t meet, or won’t do a video call first.</li>
        <li>They rush you, or say someone else is about to take the pet.</li>
        <li>They want to move to another app straight away.</li>
        <li>
          The photos look professional, or appear elsewhere online. An image
          search can tell you.
        </li>
        <li>Their story changes, or they avoid simple questions.</li>
        <li>They ask for codes, passwords, bank details or ID documents.</li>
      </ul>
    ),
  },
  {
    id: "before-you-meet",
    title: "Before you meet",
    body: (
      <ul>
        <li>
          Keep the conversation on Pet Pod, so there is a record if you need to
          report it.
        </li>
        <li>Have a video call and ask to see the pet live.</li>
        <li>
          Don’t share your home address, workplace or daily routine until you
          trust the person. Check that your photos don’t give them away.
        </li>
        <li>Tell a friend who you’re meeting, where and when.</li>
      </ul>
    ),
  },
  {
    id: "meeting",
    title: "When you meet",
    body: (
      <ul>
        <li>Meet in daylight in a public place. A vet clinic is ideal.</li>
        <li>Bring someone with you, and get there and back on your own.</li>
        <li>
          Keep the pet on a lead or in a carrier, and let it approach new people
          in its own time.
        </li>
        <li>
          If you later visit a home, don’t go alone. If anything feels wrong,
          leave. You don’t owe anyone an explanation.
        </li>
      </ul>
    ),
  },
  {
    id: "giving-a-pet",
    title: "If you’re rehoming a pet",
    body: (
      <ul>
        <li>
          Ask about their home, their experience with animals, and what they
          would do if it doesn’t work out.
        </li>
        <li>
          Be careful with anyone who wants the pet today without asking about
          it, or who is collecting several animals. Some people take free pets
          to resell, breed or harm them.
        </li>
        <li>
          If you can, have the pet neutered, vaccinated and checked by a vet
          first.
        </li>
        <li>You can say no at any point, even at the handover.</li>
      </ul>
    ),
  },
  {
    id: "adopting-a-pet",
    title: "If you’re adopting a pet",
    body: (
      <ul>
        <li>
          See the pet in person before you agree, ideally where it lives now.
        </li>
        <li>
          Ask for vet records and the microchip number, and check that the
          person is the registered owner.
        </li>
        <li>
          Ask directly about illness, bites, fears, and life with children or
          other animals.
        </li>
        <li>Book a vet visit for the first few days.</li>
      </ul>
    ),
  },
  {
    id: "handover",
    title: "At the handover",
    body: (
      <ul>
        <li>
          Write down and sign that the pet is being given for free, with the
          date and both names, and keep a copy each.
        </li>
        <li>Hand over the vet records, and transfer the microchip.</li>
        <li>
          Check the local rules on licences, vaccination and travel, especially
          if the pet is crossing a border.
        </li>
      </ul>
    ),
  },
  {
    id: "something-wrong",
    title: "If something goes wrong",
    body: (
      <>
        <p>
          <strong>
            If a person or an animal is in danger, contact your local emergency
            services or animal welfare organisation first.
          </strong>{" "}
          We can’t respond to emergencies.
        </p>
        <ul>
          <li>
            <strong>Report a listing</strong> with the link on its page.
          </li>
          <li>
            <strong>Report or block a person</strong> from the menu at the top
            of your chat. They aren’t told.
          </li>
          <li>
            <strong>If you lost money,</strong> contact your bank and the police
            straight away, and keep the messages.
          </li>
          <li>
            For anything else, write to <ContactLink />.
          </li>
        </ul>
      </>
    ),
  },
];

export default function SafetyPage() {
  return (
    <InfoPage
      title="Safety tips"
      intro={
        <p>
          Most people here just want a good home for a pet. These tips help you
          spot the few who don’t. We don’t check the people or pets on Pet Pod,
          so please take your time. The rules are in our{" "}
          <TextLink href={ROUTES.terms}>Terms of Use</TextLink>.
        </p>
      }
      sections={SECTIONS}
    />
  );
}
