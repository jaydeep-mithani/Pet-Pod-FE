import { cache } from "react";
import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, MapPin, ShieldCheck } from "lucide-react";
import { Footer, UserAvatar } from "@/components";
import MessageOwnerButton from "@/components/sections/MessageOwnerButton";
import PetOwnerActions from "@/components/sections/PetOwnerActions";
import PetPhotoGallery from "@/components/sections/PetPhotoGallery";
import ReportListingButton from "@/components/sections/ReportListingButton";
import {
  SIZE_LABEL,
  SPECIES_EMOJI,
  SPECIES_LABEL,
  STATUS_LABEL,
} from "@/constants";
import { petsService } from "@/lib/services";
import { ROUTES } from "@/lib/routes";
import { ApiError } from "@/lib/api/errors";
import { petMetadata } from "@/lib/seo/petMetadata";
import {
  cn,
  formatLocation,
  formatPetAge,
  formatRelativeTime,
  petDisplayName,
  petShortName,
} from "@/utils";
import type { PetDetail, PetStatus } from "@/types";

const STATUS_BANNER: Partial<
  Record<PetStatus, { message: string; className: string }>
> = {
  PENDING: {
    message:
      "Adoption pending — someone is currently talking with the owner about this pet.",
    className: "bg-amber-50 text-amber-900 ring-1 ring-amber-200",
  },
  ADOPTED: {
    message: "Already adopted — this pet has found a new home.",
    className: "bg-gray-100 text-gray-800 ring-1 ring-gray-200",
  },
  REMOVED: {
    message: "Listing removed — this pet is no longer available.",
    className: "bg-gray-100 text-gray-700 ring-1 ring-gray-200",
  },
};

const STATUS_BADGE_CLASS: Record<PetStatus, string> = {
  AVAILABLE: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  PENDING: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
  ADOPTED: "bg-gray-200/80 text-gray-700 ring-1 ring-gray-300",
  REMOVED: "bg-gray-200/80 text-gray-600 ring-1 ring-gray-300",
};

export const dynamic = "force-dynamic";

// Cached per request, so the metadata and the page share one API call.
// Only a missing pet is a 404. If the API is down we fail instead (error.tsx),
// or search engines would drop listings that still exist.
const loadPet = cache(async (id: string): Promise<PetDetail | null> => {
  try {
    return await petsService.getById(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
});

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { id } = await params;
  // Without a pet, keep the site's own title and image. The page itself shows
  // the 404 or the error.
  const pet = await loadPet(id).catch(() => null);
  return pet ? petMetadata(pet, (await parent).openGraph?.images) : {};
}

export default async function PetDetailPage({ params }: PageProps) {
  const { id } = await params;
  const pet = await loadPet(id);
  if (!pet) notFound();

  const location = formatLocation(pet);
  const hasPhotos = pet.photos.length > 0;
  const displayName = petDisplayName(pet);
  const shortName = petShortName(pet);
  const ownerFirstName = pet.owner.name.split(" ")[0];
  const statusBanner = STATUS_BANNER[pet.status];
  const isUnavailable = pet.status === "ADOPTED" || pet.status === "REMOVED";
  const showMobileCta = pet.status === "AVAILABLE" || pet.status === "PENDING";

  return (
    <main
      className={cn("min-h-screen bg-white", showMobileCta && "pb-24 lg:pb-0")}
    >
      <section className="bg-gradient-to-b from-rose-50/60 to-white pb-12 pt-28 sm:pt-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <Link
              href={ROUTES.pets}
              className="text-sm font-medium text-pink-600 hover:text-pink-700"
            >
              ← Back to browse
            </Link>
            <PetOwnerActions petId={pet.id} ownerId={pet.ownerId} />
          </div>

          <div className="mt-6 grid items-start gap-10 lg:grid-cols-[1.1fr_1fr]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              {hasPhotos ? (
                <PetPhotoGallery
                  photos={pet.photos}
                  alt={shortName}
                  dimmed={isUnavailable}
                />
              ) : (
                <div
                  className={cn(
                    "relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-gray-100 shadow-lg ring-1 ring-gray-200/70",
                    isUnavailable && "opacity-90",
                  )}
                >
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-rose-50 via-amber-50 to-rose-100 text-gray-500">
                    <span className="text-6xl" aria-hidden>
                      {SPECIES_EMOJI[pet.species]}
                    </span>
                    <span className="text-xs uppercase tracking-widest">
                      No photo yet
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-xs font-medium uppercase tracking-wider text-pink-700">
                  <span aria-hidden>{SPECIES_EMOJI[pet.species]}</span>
                  <span>{SPECIES_LABEL[pet.species]}</span>
                  {pet.breed && <span className="text-pink-400">•</span>}
                  {pet.breed && <span>{pet.breed}</span>}
                </div>
                {statusBanner && (
                  <p
                    role="status"
                    className={cn(
                      "mt-4 rounded-xl px-4 py-3 text-sm font-medium",
                      statusBanner.className,
                    )}
                  >
                    {statusBanner.message}
                  </p>
                )}
                <h1 className="mt-4 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
                  {displayName}
                </h1>
                <p className="mt-3 text-base text-gray-600 sm:text-lg">
                  {pet.shortDescription}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-4 rounded-2xl bg-gray-50 p-5 text-sm sm:grid-cols-3">
                <Stat label="Age" value={formatPetAge(pet.ageMonths)} />
                <Stat label="Size" value={SIZE_LABEL[pet.size]} />
                <Stat
                  label="Status"
                  value={STATUS_LABEL[pet.status]}
                  badgeClassName={STATUS_BADGE_CLASS[pet.status]}
                />
                <Stat
                  label="Location"
                  value={location || pet.country}
                  icon={<MapPin className="h-3.5 w-3.5" />}
                />
                <Stat
                  label="Posted"
                  value={formatRelativeTime(pet.createdAt)}
                  icon={<Calendar className="h-3.5 w-3.5" />}
                />
              </dl>

              {pet.story && (
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
                    The story
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-gray-700">
                    {pet.story}
                  </p>
                </div>
              )}

              {pet.reasonForRehoming && (
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
                    Why they need a new home
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-gray-700">
                    {pet.reasonForRehoming}
                  </p>
                </div>
              )}

              <div className="rounded-2xl border border-gray-200 bg-white p-5">
                <Link
                  href={ROUTES.publicProfile(pet.owner.id)}
                  className="flex items-center gap-3 transition-colors hover:text-pink-600"
                >
                  <UserAvatar
                    name={pet.owner.name}
                    avatarUrl={pet.owner.avatarUrl}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {pet.owner.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      Member since{" "}
                      {new Date(pet.owner.createdAt).toLocaleDateString(
                        undefined,
                        { month: "short", year: "numeric" },
                      )}
                    </p>
                  </div>
                </Link>
                <div className="mt-4">
                  <MessageOwnerButton
                    petId={pet.id}
                    ownerId={pet.ownerId}
                    ownerFirstName={ownerFirstName}
                  />
                </div>
              </div>
              <div className="flex items-center justify-between gap-4">
                <Link
                  href={ROUTES.safety}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 transition-colors hover:text-gray-800"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                  Safety tips
                </Link>
                <ReportListingButton petId={pet.id} ownerId={pet.ownerId} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />

      {showMobileCta && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur empty:hidden lg:hidden">
          <MessageOwnerButton
            petId={pet.id}
            ownerId={pet.ownerId}
            ownerFirstName={ownerFirstName}
          />
        </div>
      )}
    </main>
  );
}

interface StatProps {
  label: string;
  value: string;
  icon?: React.ReactNode;
  badgeClassName?: string;
}

const Stat: React.FC<StatProps> = ({ label, value, icon, badgeClassName }) => (
  <div>
    <dt className="text-xs font-medium uppercase tracking-wider text-gray-500">
      {label}
    </dt>
    <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium text-gray-900">
      {icon}
      {badgeClassName ? (
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
            badgeClassName,
          )}
        >
          {value}
        </span>
      ) : (
        <span>{value}</span>
      )}
    </dd>
  </div>
);
