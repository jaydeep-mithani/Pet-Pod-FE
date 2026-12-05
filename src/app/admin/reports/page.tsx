"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { UserAvatar } from "@/components";
import AdminActionDialog, {
  type PendingAdminAction,
} from "./AdminActionDialog";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useRequireAuth } from "@/lib/auth/useRequireAuth";
import { ApiError } from "@/lib/api/errors";
import {
  adminService,
  REPORT_REASON_LABEL,
  type AdminPerson,
  type AdminReport,
  type ReportStatus,
} from "@/lib/services/reports.service";
import { ROUTES } from "@/lib/routes";
import { cn, formatRelativeTime, petDisplayName } from "@/utils";

const TABS: { status: ReportStatus; label: string; empty: string }[] = [
  { status: "OPEN", label: "Open", empty: "No open reports. Nice." },
  {
    status: "ACTIONED",
    label: "Actioned",
    empty: "Nothing has been taken down yet.",
  },
  { status: "DISMISSED", label: "Dismissed", empty: "No dismissed reports." },
];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export default function AdminReportsPage() {
  const status = useRequireAuth();
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const [tab, setTab] = useState<ReportStatus>("OPEN");
  const [reports, setReports] = useState<AdminReport[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingAdminAction | null>(null);

  // Bumped after an action so the current tab reloads in place.
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (status !== "authed" || !isAdmin) return;
    let cancelled = false;
    adminService.listReports(tab).then(
      (list) => {
        if (cancelled) return;
        setReports(list);
        setLoadError(null);
      },
      (err: unknown) => {
        if (cancelled) return;
        setLoadError(
          err instanceof ApiError ? err.message : "Couldn't load reports.",
        );
      },
    );
    return () => {
      cancelled = true;
    };
  }, [status, isAdmin, tab, reloadKey]);

  const selectTab = (next: ReportStatus) => {
    if (next === tab) return;
    setReports(null);
    setLoadError(null);
    setTab(next);
  };

  const runAction = async (action: PendingAdminAction, note?: string) => {
    const { kind, report } = action;
    try {
      if (kind === "dismiss") {
        await adminService.dismissReport(report.id, note);
        toast.success("Report dismissed.");
      } else if (kind === "takedown" && report.pet) {
        const res = await adminService.takeDownPet(report.pet.id, note);
        toast.success(
          `Listing taken down. ${plural(res.resolvedReports, "report")} closed.`,
        );
      } else if (kind === "suspend") {
        const res = await adminService.suspendUser(
          report.reportedUser.id,
          note,
        );
        toast.success(
          `${report.reportedUser.name} suspended. ${plural(res.removedListings, "listing")} taken down, ${plural(res.resolvedReports, "report")} closed.`,
        );
      }
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "That didn't work. Try again.",
      );
      throw err;
    }
    setReloadKey((k) => k + 1);
  };

  if (status !== "authed" || !user) {
    return (
      <main className="flex min-h-[100svh] items-center justify-center bg-white pt-28">
        <p className="text-sm text-gray-500">Loading…</p>
      </main>
    );
  }

  // Same answer as an unknown URL, so the page doesn't advertise itself.
  if (!isAdmin) {
    return (
      <main className="flex min-h-[100svh] flex-col items-center justify-center bg-white pt-28">
        <p className="text-sm text-gray-700">This page doesn&apos;t exist.</p>
        <Link
          href={ROUTES.home}
          className="mt-3 text-sm font-medium text-pink-600 hover:text-pink-700"
        >
          Go home
        </Link>
      </main>
    );
  }

  const current = TABS.find((t) => t.status === tab)!;

  return (
    <main className="min-h-screen bg-white pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          Reports
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          What people have flagged. Open reports are oldest first.
        </p>

        <div
          role="tablist"
          aria-label="Report status"
          className="mt-6 inline-flex rounded-full border border-gray-200 bg-white p-1"
        >
          {TABS.map((t) => (
            <button
              key={t.status}
              type="button"
              role="tab"
              aria-selected={tab === t.status}
              onClick={() => selectTab(t.status)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                tab === t.status
                  ? "bg-pink-50 text-pink-700"
                  : "text-gray-600 hover:text-gray-900",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div role="tabpanel" aria-label={current.label} className="mt-6">
          {loadError ? (
            <p className="text-sm text-red-600">{loadError}</p>
          ) : reports === null ? (
            <p className="text-sm text-gray-500">Loading…</p>
          ) : reports.length === 0 ? (
            <p className="rounded-3xl border border-dashed border-gray-200 p-8 text-center text-sm text-gray-500">
              {current.empty}
            </p>
          ) : (
            <ul className="space-y-4">
              {reports.map((report) => (
                <ReportCard
                  key={report.id}
                  report={report}
                  onAction={(kind) => setPending({ kind, report })}
                />
              ))}
            </ul>
          )}
        </div>
      </div>

      <AdminActionDialog
        action={pending}
        onClose={() => setPending(null)}
        onConfirm={runAction}
      />
    </main>
  );
}

const CHIP =
  "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold";

const PersonLine: React.FC<{ person: AdminPerson; label: string }> = ({
  person,
  label,
}) => (
  <div className="flex min-w-0 items-center gap-2.5">
    <UserAvatar name={person.name} avatarUrl={person.avatarUrl} size="sm" />
    <div className="min-w-0">
      <p className="text-[11px] uppercase tracking-wider text-gray-400">
        {label}
      </p>
      <p className="truncate text-sm text-gray-900">
        <Link
          href={ROUTES.publicProfile(person.id)}
          className="font-medium hover:text-pink-600"
        >
          {person.name}
        </Link>{" "}
        <span className="text-gray-500">{person.email}</span>
        {person.suspendedAt && (
          <span className={cn(CHIP, "ml-1.5 bg-red-50 text-red-700")}>
            Suspended
          </span>
        )}
        {person.deletedAt && (
          <span className={cn(CHIP, "ml-1.5 bg-gray-100 text-gray-600")}>
            Deleted
          </span>
        )}
      </p>
    </div>
  </div>
);

interface ReportCardProps {
  report: AdminReport;
  onAction: (kind: PendingAdminAction["kind"]) => void;
}

const ReportCard: React.FC<ReportCardProps> = ({ report, onAction }) => {
  const { pet, reportedUser } = report;
  const isOpen = report.status === "OPEN";
  const canTakeDown = !!pet && pet.status !== "REMOVED";
  const canSuspend = !reportedUser.suspendedAt && !reportedUser.deletedAt;
  const cover = pet?.photos[0]?.url;

  return (
    <li
      aria-label={`${REPORT_REASON_LABEL[report.reason]} report`}
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className={cn(CHIP, "bg-pink-50 text-pink-700")}>
          {REPORT_REASON_LABEL[report.reason]}
        </span>
        <span className="text-xs text-gray-500">
          {pet ? "Listing" : "Person"}
          {report.conversationId ? ", from a chat" : ""} ·{" "}
          {formatRelativeTime(report.createdAt)}
        </span>
      </div>

      {pet && (
        <Link
          href={ROUTES.petDetail(pet.id)}
          className="mt-4 flex items-center gap-3 rounded-2xl bg-gray-50 p-3 hover:bg-gray-100"
        >
          <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-gray-200">
            {cover && (
              <Image
                src={cover}
                alt=""
                fill
                sizes="48px"
                className="object-cover"
              />
            )}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-gray-900">
              {petDisplayName(pet)}
            </span>
            <span className="text-xs text-gray-500">
              {pet.status === "REMOVED"
                ? "Taken down"
                : pet.status.toLowerCase()}
            </span>
          </span>
        </Link>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <PersonLine
          person={reportedUser}
          label={pet ? "Listed by" : "Reported person"}
        />
        <PersonLine person={report.reporter} label="Reported by" />
      </div>

      {report.details && (
        <blockquote className="mt-4 whitespace-pre-wrap break-words border-l-2 border-gray-200 pl-3 text-sm text-gray-700">
          {report.details}
        </blockquote>
      )}

      {!isOpen && (
        <p className="mt-4 text-xs text-gray-500">
          {report.status === "ACTIONED" ? "Actioned" : "Dismissed"}
          {report.resolvedBy ? ` by ${report.resolvedBy.name}` : ""}
          {report.resolvedAt ? ` ${formatRelativeTime(report.resolvedAt)}` : ""}
          {report.resolutionNote ? `: ${report.resolutionNote}` : ""}
        </p>
      )}

      {isOpen && (
        <div className="mt-5 flex flex-wrap gap-2">
          {canTakeDown && (
            <ActionButton danger onClick={() => onAction("takedown")}>
              Take down listing
            </ActionButton>
          )}
          {canSuspend && (
            <ActionButton danger onClick={() => onAction("suspend")}>
              Suspend {reportedUser.name}
            </ActionButton>
          )}
          <ActionButton onClick={() => onAction("dismiss")}>
            Dismiss
          </ActionButton>
        </div>
      )}
    </li>
  );
};

const ActionButton: React.FC<{
  children: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}> = ({ children, onClick, danger }) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
      danger
        ? "border-red-200 text-red-700 hover:bg-red-50"
        : "border-gray-200 text-gray-700 hover:bg-gray-50",
    )}
  >
    {children}
  </button>
);
