"use client";

import { useState } from "react";
import { MapPin, Search, X } from "lucide-react";
import { Input, Select } from "@/components";
import { FIELD_CHROME } from "@/components/ui/Input";
import {
  SIZE_OPTIONS,
  SPECIES_EMOJI,
  SPECIES_LABEL,
  SPECIES_OPTIONS,
} from "@/constants";
import { useMotionVibe, type MotionVibe } from "@/lib/motion";
import type { PetSize, PetSpecies } from "@/types";
import { cn } from "@/utils";
import {
  CITY_MAX_LENGTH,
  hasActiveFilters,
  type BrowseFilters,
} from "./filters";

interface BrowseFilterBarProps {
  filters: BrowseFilters;
  onChange: (next: BrowseFilters) => void;
}

// Chip shape follows each vibe's button shape.
const CHIP_SHAPE: Record<MotionVibe, string> = {
  playful: "rounded-full",
  calm: "rounded-lg",
  bold: "rounded-[3px]",
};

const SIZE_FILTER_OPTIONS = [
  { value: "", label: "Any size" },
  ...SIZE_OPTIONS,
] as const;

const BrowseFilterBar: React.FC<BrowseFilterBarProps> = ({
  filters,
  onChange,
}) => {
  const { vibe } = useMotionVibe();

  // The city box is a draft until submitted. When the URL's city changes
  // under us (back button, "Clear filters"), mirror it into the box.
  const [cityDraft, setCityDraft] = useState(filters.city ?? "");
  const [syncedCity, setSyncedCity] = useState(filters.city);
  if (filters.city !== syncedCity) {
    setSyncedCity(filters.city);
    setCityDraft(filters.city ?? "");
  }

  const set = (patch: Partial<BrowseFilters>) =>
    onChange({ ...filters, ...patch });

  const submitCity = (e: React.FormEvent) => {
    e.preventDefault();
    const city = cityDraft.trim() || undefined;
    if (city !== filters.city) set({ city });
  };

  const clearCity = () => {
    setCityDraft("");
    if (filters.city) set({ city: undefined });
  };

  const chip = (active: boolean) =>
    cn(
      "inline-flex shrink-0 items-center gap-1.5 border-2 px-3.5 py-1.5 text-sm font-medium transition-colors",
      "focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:ring-offset-2",
      CHIP_SHAPE[vibe],
      active
        ? "border-transparent bg-pink-500 text-white"
        : cn(
            "border-gray-200 bg-white text-gray-700",
            FIELD_CHROME[vibe].hover,
          ),
    );

  return (
    <div className="space-y-4">
      <div
        role="group"
        aria-label="Species"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        <button
          type="button"
          aria-pressed={!filters.species}
          onClick={() => set({ species: undefined })}
          className={chip(!filters.species)}
        >
          All pets
        </button>
        {SPECIES_OPTIONS.map(({ value }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filters.species === value}
            onClick={() => set({ species: value as PetSpecies })}
            className={chip(filters.species === value)}
          >
            <span aria-hidden>{SPECIES_EMOJI[value]}</span>
            {SPECIES_LABEL[value]}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <form
          role="search"
          onSubmit={submitCity}
          className="flex flex-1 items-center gap-2"
        >
          <Input
            type="search"
            aria-label="City"
            placeholder="Search by city"
            icon={MapPin}
            value={cityDraft}
            onChange={(e) => setCityDraft(e.target.value)}
            maxLength={CITY_MAX_LENGTH}
            enterKeyHint="search"
            containerClassName="flex-1"
            className="[&::-webkit-search-cancel-button]:hidden"
            rightSlot={
              cityDraft ? (
                <button
                  type="button"
                  onClick={clearCity}
                  aria-label="Clear city"
                  className="rounded-full p-1 text-gray-400 hover:text-gray-700"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              ) : null
            }
          />
          <button
            type="submit"
            aria-label="Search city"
            className={cn(
              "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-gray-200 bg-white text-gray-700 transition-colors",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:ring-offset-2",
              FIELD_CHROME[vibe].hover,
            )}
          >
            <Search className="h-4 w-4" aria-hidden />
          </button>
        </form>

        <div className="flex items-center gap-3">
          <Select
            aria-label="Size"
            options={SIZE_FILTER_OPTIONS}
            value={filters.size ?? ""}
            onChange={(e) =>
              set({
                size: (e.target.value || undefined) as PetSize | undefined,
              })
            }
            containerClassName="w-full sm:w-40"
          />
          {hasActiveFilters(filters) && (
            <button
              type="button"
              onClick={() => onChange({})}
              className="shrink-0 text-sm font-medium text-pink-600 hover:text-pink-700"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BrowseFilterBar;
