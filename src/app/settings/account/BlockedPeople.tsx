"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, UserAvatar } from "@/components";
import SettingsSection from "../SettingsSection";
import { ApiError } from "@/lib/api/errors";
import { usersService, type BlockedUser } from "@/lib/services/users.service";
import { firstName, formatRelativeTime } from "@/utils";

/**
 * People the signed-in user has blocked, with a way to unblock them.
 * Hidden entirely if the list can't be loaded (e.g. an older API).
 */
const BlockedPeople: React.FC = () => {
  const [blocks, setBlocks] = useState<BlockedUser[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    usersService
      .listBlocks()
      .then((list) => {
        if (!cancelled) setBlocks(list);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const unblock = async (entry: BlockedUser) => {
    setPendingId(entry.blocked.id);
    try {
      await usersService.unblock(entry.blocked.id);
      setBlocks(
        (curr) => curr?.filter((b) => b.blocked.id !== entry.blocked.id) ?? [],
      );
      toast.success(`You unblocked ${firstName(entry.blocked)}.`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Couldn't unblock.");
    } finally {
      setPendingId(null);
    }
  };

  if (failed) return null;

  return (
    <SettingsSection
      title="Blocked people"
      description="People you've blocked can't message you, and you can't message them."
    >
      {blocks === null ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : blocks.length === 0 ? (
        <p className="text-sm text-gray-500">
          You haven&apos;t blocked anyone. You can block someone from the menu
          in a chat.
        </p>
      ) : (
        <ul className="divide-y divide-gray-100">
          {blocks.map((entry) => (
            <li
              key={entry.blocked.id}
              className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
            >
              <UserAvatar
                name={entry.blocked.name}
                avatarUrl={entry.blocked.avatarUrl}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900">
                  {entry.blocked.name}
                </p>
                <p className="text-xs text-gray-500">
                  Blocked {formatRelativeTime(entry.createdAt)}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pendingId === entry.blocked.id}
                onClick={() => void unblock(entry)}
              >
                {pendingId === entry.blocked.id ? "Unblocking…" : "Unblock"}
                <span className="sr-only"> {entry.blocked.name}</span>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </SettingsSection>
  );
};

export default BlockedPeople;
