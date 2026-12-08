"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Heart, Loader2, SearchX } from "lucide-react";
import { toast } from "sonner";
import { Button, PetCard, VelocityTilt } from "@/components";
import { petsService } from "@/lib/services";
import { ROUTES } from "@/lib/routes";
import type { PetListItem, PetPage } from "@/types";
import { cn } from "@/utils";
import BrowseFilterBar from "./BrowseFilterBar";
import {
  BROWSE_PAGE_SIZE,
  browseHref,
  hasActiveFilters,
  type BrowseFilters,
} from "./filters";

interface PetBrowserProps {
  filters: BrowseFilters;
  /** First page, fetched on the server. Null if the API call failed. */
  initialPage: PetPage | null;
}

function appendUnique(a: PetListItem[], b: PetListItem[]): PetListItem[] {
  const seen = new Set(a.map((p) => p.id));
  return [...a, ...b.filter((p) => !seen.has(p.id))];
}

const PetBrowser: React.FC<PetBrowserProps> = ({ filters, initialPage }) => {
  const router = useRouter();
  const [isFiltering, startFiltering] = useTransition();
  const [loadingMore, setLoadingMore] = useState(false);

  // The server sends a fresh first page whenever the filters change; start
  // over from it, dropping any pages loaded with "Show more".
  const [page, setPage] = useState(initialPage);
  const [shownInitial, setShownInitial] = useState(initialPage);
  if (initialPage !== shownInitial) {
    setShownInitial(initialPage);
    setPage(initialPage);
  }

  const applyFilters = (next: BrowseFilters) => {
    startFiltering(() => {
      router.replace(browseHref(next), { scroll: false });
    });
  };

  const loadMore = async () => {
    if (!page?.nextCursor || loadingMore) return;
    const base = page;
    setLoadingMore(true);
    try {
      const next = await petsService.list({
        ...filters,
        limit: BROWSE_PAGE_SIZE,
        cursor: base.nextCursor ?? undefined,
      });
      // Ignore the result if the filters changed while it was loading.
      setPage((current) =>
        current === base
          ? {
              items: appendUnique(base.items, next.items),
              nextCursor: next.nextCursor,
            }
          : current,
      );
    } catch {
      toast.error("Couldn't load more pets. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  };

  const filtered = hasActiveFilters(filters);
  const items = page?.items ?? [];

  return (
    <>
      <div className="mb-8">
        <BrowseFilterBar filters={filters} onChange={applyFilters} />
      </div>

      <p className="sr-only" role="status">
        {isFiltering
          ? "Updating results"
          : page
            ? `${items.length} ${items.length === 1 ? "pet" : "pets"} shown`
            : ""}
      </p>

      <div
        aria-busy={isFiltering}
        className={cn(
          "transition-opacity duration-200",
          isFiltering && "pointer-events-none opacity-50",
        )}
      >
        {!page ? (
          <EmptyState
            icon={<Heart className="h-6 w-6" aria-hidden />}
            title="We couldn't load pets right now"
            body="Please check your connection and try again."
            action={
              <Button
                variant="primary"
                size="md"
                onClick={() => startFiltering(() => router.refresh())}
              >
                Try again
              </Button>
            }
          />
        ) : items.length > 0 ? (
          <>
            <VelocityTilt className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((pet, i) => (
                <PetCard key={pet.id} pet={pet} priority={i < 4} />
              ))}
            </VelocityTilt>
            {page.nextCursor && (
              <div className="mt-10 flex justify-center">
                <Button
                  variant="outline"
                  size="md"
                  onClick={loadMore}
                  disabled={loadingMore}
                  icon={
                    loadingMore ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    ) : undefined
                  }
                >
                  {loadingMore ? "Loading…" : "Show more pets"}
                </Button>
              </div>
            )}
          </>
        ) : filtered ? (
          <EmptyState
            icon={<SearchX className="h-6 w-6" aria-hidden />}
            title="No pets match these filters"
            body="Try another city or species, or clear the filters to see everyone looking for a home."
            action={
              <Button
                variant="primary"
                size="md"
                onClick={() => applyFilters({})}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={<Heart className="h-6 w-6" aria-hidden />}
            title="No pets listed yet"
            body="Be the first to share a pet's story. Someone out there is looking for exactly who you have to give."
            action={
              <Link href={ROUTES.newListing}>
                <Button variant="primary" size="md">
                  Rehome a pet
                </Button>
              </Link>
            }
          />
        )}
      </div>
    </>
  );
};

function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  action: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-rose-100 bg-rose-50/40 p-10 text-center">
      <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-100 to-rose-200 text-pink-600">
        {icon}
      </div>
      <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
      <p className="mt-2 text-sm text-gray-600">{body}</p>
      <div className="mt-6">{action}</div>
    </div>
  );
}

export default PetBrowser;
