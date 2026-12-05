"use client";

import { useId, useState } from "react";
import { AlertTriangle } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Textarea from "@/components/ui/Textarea";
import type { AdminReport } from "@/lib/services/reports.service";
import { cn, petDisplayName } from "@/utils";

export type AdminActionKind = "dismiss" | "takedown" | "suspend";

export interface PendingAdminAction {
  kind: AdminActionKind;
  report: AdminReport;
}

export const ADMIN_NOTE_MAX = 500;

function copyFor({ kind, report }: PendingAdminAction) {
  const person = report.reportedUser.name;
  switch (kind) {
    case "takedown":
      return {
        title: "Take down this listing?",
        description: `${report.pet ? petDisplayName(report.pet) : "The listing"} disappears from Browse and ${person} can't edit it any more. Open reports about it are closed. ${person} isn't emailed.`,
        confirm: "Take down",
        danger: true,
      };
    case "suspend":
      return {
        title: `Suspend ${person}?`,
        description: `${person} is signed out everywhere and can't sign in again. All of their listings are taken down, nobody can message them, and open reports about them are closed. There's no undo button yet.`,
        confirm: "Suspend",
        danger: true,
      };
    case "dismiss":
      return {
        title: "Dismiss this report?",
        description:
          "The report is closed without any action. The person who sent it isn't told.",
        confirm: "Dismiss",
        danger: false,
      };
  }
}

interface AdminActionDialogProps {
  action: PendingAdminAction | null;
  onClose: () => void;
  /** Should throw on failure so the dialog stays open. */
  onConfirm: (action: PendingAdminAction, note?: string) => Promise<void>;
}

/** Confirm step for an admin action, with an optional note for the record. */
const AdminActionDialog: React.FC<AdminActionDialogProps> = ({
  action,
  onClose,
  onConfirm,
}) => {
  const titleId = useId();
  const descId = useId();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const close = () => {
    if (busy) return;
    setNote("");
    onClose();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!action) return;
    setBusy(true);
    try {
      await onConfirm(action, note.trim() || undefined);
      setBusy(false);
      setNote("");
      onClose();
    } catch {
      // The caller already showed the error; keep the dialog open.
      setBusy(false);
    }
  };

  const copy = action ? copyFor(action) : null;

  return (
    <Modal
      open={!!action}
      onClose={close}
      labelledBy={titleId}
      describedBy={descId}
      closeOnBackdropClick={!busy}
      closeOnEscape={!busy}
    >
      {copy && (
        <form onSubmit={(e) => void submit(e)}>
          <div className="flex items-start gap-4">
            <div
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl",
                copy.danger
                  ? "bg-red-50 text-red-600"
                  : "bg-pink-50 text-pink-600",
              )}
            >
              <AlertTriangle className="h-5 w-5" aria-hidden />
            </div>
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="text-lg font-semibold text-gray-900">
                {copy.title}
              </h2>
              <p
                id={descId}
                className="mt-1.5 text-sm leading-relaxed text-gray-600"
              >
                {copy.description}
              </p>
            </div>
          </div>

          <Textarea
            containerClassName="mt-5"
            label="Note for the record (optional)"
            rows={2}
            maxLength={ADMIN_NOTE_MAX}
            showCount
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={close}
              disabled={busy}
              className="inline-flex items-center justify-center rounded-full border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className={cn(
                "inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
                copy.danger
                  ? "bg-red-600 hover:bg-red-700 focus:ring-red-500"
                  : "bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 focus:ring-pink-500",
              )}
            >
              {busy ? `${copy.confirm}…` : copy.confirm}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default AdminActionDialog;
