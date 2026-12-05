import { FinalCTASection, Footer } from "@/components";
import { petsService } from "@/lib/services";
import type { PetPage } from "@/types";
import BrowseHeader from "./BrowseHeader";
import PetBrowser from "./PetBrowser";
import {
  BROWSE_PAGE_SIZE,
  parseBrowseFilters,
  type BrowseFilters,
  type RawSearchParams,
} from "./filters";

export const dynamic = "force-dynamic";

async function loadFirstPage(filters: BrowseFilters): Promise<PetPage | null> {
  try {
    return await petsService.list({ ...filters, limit: BROWSE_PAGE_SIZE });
  } catch {
    return null;
  }
}

export default async function PetsBrowsePage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const filters = parseBrowseFilters(await searchParams);
  const firstPage = await loadFirstPage(filters);

  return (
    <main className="min-h-screen bg-white">
      <section className="bg-gradient-to-b from-rose-50/60 to-white pb-10 pt-32 sm:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BrowseHeader />
        </div>
      </section>

      <section className="pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PetBrowser filters={filters} initialPage={firstPage} />
        </div>
      </section>

      <FinalCTASection />
      <Footer />
    </main>
  );
}
