"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Ban, Flag, MoreVertical, ShieldCheck, UserCheck } from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ReportDialog from "@/components/ui/ReportDialog";
import { useClickOutside } from "@/hooks";
import { ApiError } from "@/lib/api/errors";
import { usersService } from "@/lib/services/users.service";
import { useMotionVibe, type MotionVibe } from "@/lib/motion";
import { ROUTES } from "@/lib/routes";
import { cn, firstName } from "@/utils";
import type { UserMini } from "@/types";

// Same surface treatment as the account menu, per vibe.
const MENU_SURFACE: Record<MotionVibe, string> = {
  playful: "border-gray-100 ring-1 ring-black/5",
  calm: "border-stone-200 ring-1 ring-stone-200/60",
  bold: "border-fuchsia-500/40 ring-1 ring-fuchsia-500/20 shadow-[0_0_24px_-2px_rgba(217,70,239,0.45)]",
};

const TRIGGER_HOVER: Record<MotionVibe, string> = {
  playful: "hover:bg-gray-100 hover:text-gray-900",
  calm: "hover:bg-stone-100 hover:text-gray-900",
  bold: "hover:bg-white/10 hover:text-white",
};

const ITEM =
  "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-pink-50 hover:text-pink-700";

interface ChatSafetyMenuProps {
  conversationId: string;
  /** The other person in the chat. */
  other: UserMini;
  blockedByMe: boolean;
  /** Runs after a block or unblock so the page can reload the conversation. */
  onBlockChange: () => void;
}

/** The "⋮" menu in the chat header: report or block the other person. */
const ChatSafetyMenu: React.FC<ChatSafetyMenuProps> = ({
  conversationId,
  other,
  blockedByMe,
  onBlockChange,
}) => {
  const { vibe } = useMotionVibe();
  const [open, setOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useClickOutside<HTMLDivElement>(() => setOpen(false), open);
  const name = firstName(other);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const block = async () => {
    setBusy(true);
    try {
      await usersService.block(other.id);
      toast.success(`You blocked ${name}.`);
      setConfirmBlock(false);
      onBlockChange();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Couldn't block.");
    } finally {
      setBusy(false);
    }
  };

  const unblock = async () => {
    setOpen(false);
    try {
      await usersService.unblock(other.id);
      toast.success(`You unblocked ${name}.`);
      onBlockChange();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Couldn't unblock.");
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="More options"
        className={cn(
          "inline-flex h-9 w-9 items-center justify-center rounded-full text-gray-600 transition-colors",
          TRIGGER_HOVER[vibe],
        )}
      >
        <MoreVertical className="h-4 w-4" aria-hidden />
      </button>

      {open && (
        <div
          role="menu"
          className={cn(
            "absolute right-0 z-20 mt-2 w-56 origin-top-right rounded-2xl border bg-white p-2 shadow-xl",
            MENU_SURFACE[vibe],
          )}
        >
          <Link
            href={ROUTES.safety}
            role="menuitem"
            className={ITEM}
            onClick={() => setOpen(false)}
          >
            <ShieldCheck className="h-4 w-4" aria-hidden />
            Safety tips
          </Link>
          <button
            type="button"
            role="menuitem"
            className={ITEM}
            onClick={() => {
              setOpen(false);
              setReporting(true);
            }}
          >
            <Flag className="h-4 w-4" aria-hidden />
            Report {name}
          </button>
          {blockedByMe ? (
            <button
              type="button"
              role="menuitem"
              className={ITEM}
              onClick={() => void unblock()}
            >
              <UserCheck className="h-4 w-4" aria-hidden />
              Unblock {name}
            </button>
          ) : (
            <button
              type="button"
              role="menuitem"
              className={ITEM}
              onClick={() => {
                setOpen(false);
                setConfirmBlock(true);
              }}
            >
              <Ban className="h-4 w-4" aria-hidden />
              Block {name}
            </button>
          )}
        </div>
      )}

      <ReportDialog
        open={reporting}
        onClose={() => setReporting(false)}
        target={{ userId: other.id, conversationId }}
        subject={name}
      />
      <ConfirmDialog
        open={confirmBlock}
        onClose={() => setConfirmBlock(false)}
        onConfirm={block}
        title={`Block ${name}?`}
        description={`Neither of you will be able to message the other, about this pet or any other. ${name} won't be told. You can unblock them in Settings.`}
        confirmLabel="Block"
        tone="danger"
        loading={busy}
      />
    </div>
  );
};

export default ChatSafetyMenu;
