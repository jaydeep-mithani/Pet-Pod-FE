"use client";

import { useId, useState } from "react";
import { Flag } from "lucide-react";
import { toast } from "sonner";
import Modal from "./Modal";
import Textarea from "./Textarea";
import { ApiError } from "@/lib/api/errors";
import {
  REPORT_REASONS,
  reportsService,
  type CreateReportInput,
  type ReportReason,
} from "@/lib/services/reports.service";
import { cn } from "@/utils";

export const REPORT_DETAILS_MAX = 1000;

interface ReportDialogProps {
  open: boolean;
  onClose: () => void;
  /** What is being reported: a listing (petId) or a person (userId). */
  target: Omit<CreateReportInput, "reason" | "details">;
  /** Shown in the title, e.g. "this listing" or "Sam". */
  subject: string;
}

/** Lets someone flag a listing or a person for the admins to review. */
const ReportDialog: React.FC<ReportDialogProps> = ({
  open,
  onClose,
  target,
  subject,
}) => {
  const titleId = useId();
  const descId = useId();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [sending, setSending] = useState(false);

  const close = () => {
    if (sending) return;
    setReason(null);
    setDetails("");
    onClose();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) return;
    setSending(true);
    try {
      await reportsService.create({
        ...target,
        reason,
        details: details.trim() || undefined,
      });
      toast.success("Thanks for telling us. Our team will take a look.");
      setSending(false);
      close();
    } catch (err) {
      setSending(false);
      toast.error(
        err instanceof ApiError ? err.message : "Couldn't send your report.",
      );
    }
  };

  const hint = REPORT_REASONS.find((r) => r.value === reason)?.hint;

  return (
    <Modal
      open={open}
      onClose={close}
      labelledBy={titleId}
      describedBy={descId}
      closeOnBackdropClick={!sending}
      closeOnEscape={!sending}
    >
      <form onSubmit={(e) => void submit(e)}>
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-pink-50 text-pink-600">
            <Flag className="h-5 w-5" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-lg font-semibold text-gray-900">
              Report {subject}
            </h2>
            <p
              id={descId}
              className="mt-1.5 text-sm leading-relaxed text-gray-600"
            >
              Reports go to the Pet Pod team, not to the person you&apos;re
              reporting.
            </p>
          </div>
        </div>

        <fieldset className="mt-6">
          <legend className="text-sm font-medium text-gray-800">
            What&apos;s wrong?
          </legend>
          <div className="mt-2 grid gap-2">
            {REPORT_REASONS.map((r) => (
              <label
                key={r.value}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-sm transition-colors",
                  reason === r.value
                    ? "border-pink-500 bg-pink-50 text-gray-900"
                    : "border-gray-200 text-gray-700 hover:border-gray-300",
                )}
              >
                <input
                  type="radio"
                  name="report-reason"
                  value={r.value}
                  checked={reason === r.value}
                  onChange={() => setReason(r.value)}
                  className="h-4 w-4 accent-pink-600"
                />
                {r.label}
              </label>
            ))}
          </div>
          {hint && (
            <p className="mt-2 text-xs leading-relaxed text-gray-500">{hint}</p>
          )}
        </fieldset>

        <Textarea
          containerClassName="mt-5"
          label="Anything else we should know? (optional)"
          rows={3}
          maxLength={REPORT_DETAILS_MAX}
          showCount
          value={details}
          onChange={(e) => setDetails(e.target.value)}
        />

        <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
          <button
            type="button"
            onClick={close}
            disabled={sending}
            className="inline-flex items-center justify-center rounded-full border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!reason || sending}
            className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-pink-500 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:from-pink-600 hover:to-purple-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {sending ? "Sending…" : "Send report"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ReportDialog;
