import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/routes";

// /profile/listings is the canonical My Listings page.
export default function SettingsListingsPage() {
  redirect(ROUTES.myListings);
}
