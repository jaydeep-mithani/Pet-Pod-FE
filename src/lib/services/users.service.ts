import { api } from "@/lib/api/client";
import type { User, UserMini } from "@/types";

export interface UpdateMeInput {
  name?: string;
  avatarUrl?: string | null;
  bio?: string | null;
  city?: string | null;
  region?: string | null;
  country?: string | null;
  messageEmails?: boolean;
}

/** Public-facing user profile (no email). */
export interface PublicUser {
  id: string;
  name: string;
  avatarUrl: string | null;
  bio: string | null;
  city: string | null;
  region: string | null;
  country: string | null;
  createdAt: string;
}

export interface BlockedUser {
  createdAt: string;
  blocked: UserMini;
}

export const usersService = {
  updateMe: (input: UpdateMeInput) => api.patch<User>("/users/me", input),
  getPublic: (id: string) => api.get<PublicUser>(`/users/${id}`),

  /** Block someone: no new conversations or messages either way. */
  block: (id: string) => api.post<{ blocked: true }>(`/users/${id}/block`),
  unblock: (id: string) => api.delete<{ blocked: false }>(`/users/${id}/block`),
  listBlocks: () => api.get<BlockedUser[]>("/users/me/blocks"),

  /**
   * Anonymize-delete the current account. Accounts with a password must
   * re-confirm it; Google-only accounts confirm in the UI instead. The BE
   * clears the auth cookies, so callers should reset local auth state after.
   */
  deleteMe: (password?: string) =>
    api.delete<{ ok: true }>("/users/me", password ? { password } : {}),
};
