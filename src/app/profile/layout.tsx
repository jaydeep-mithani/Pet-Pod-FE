import type { Metadata } from "next";

// Profiles are public, but people's names and cities don't belong in search
// results. The Privacy Policy says so too.
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function ProfileLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
