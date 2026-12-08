"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components";
import { ROUTES } from "@/lib/routes";

/** Shown when the API fails; a pet that doesn't exist gets the 404 page. */
export default function PetDetailError({ reset }: { reset: () => void }) {
  const router = useRouter();
  const [retrying, startRetry] = useTransition();

  // reset() alone re-renders the failed result; refresh() asks the server again.
  const retry = () =>
    startRetry(() => {
      router.refresh();
      reset();
    });

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-4 pt-28 text-center">
      <h1 className="text-xl font-semibold text-gray-900">
        We couldn’t load this pet right now
      </h1>
      <p className="mt-2 text-sm text-gray-600">
        Please check your connection and try again.
      </p>
      <div className="mt-6">
        <Button variant="primary" size="md" onClick={retry} disabled={retrying}>
          {retrying ? "Trying again…" : "Try again"}
        </Button>
      </div>
      <Link
        href={ROUTES.pets}
        className="mt-4 text-sm font-medium text-pink-600 hover:text-pink-700"
      >
        Browse pets
      </Link>
    </main>
  );
}
