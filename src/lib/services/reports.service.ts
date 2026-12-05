import { api } from "@/lib/api/client";
import type { PetSpecies, PetStatus } from "@/types";

export type ReportReason =
  | "SCAM"
  | "ANIMAL_WELFARE"
  | "HARASSMENT"
  | "INAPPROPRIATE"
  | "SPAM"
  | "OTHER";

export type ReportStatus = "OPEN" | "ACTIONED" | "DISMISSED";

/** Report a listing (petId) or a person (userId). */
export interface CreateReportInput {
  petId?: string;
  userId?: string;
  /** The chat the report was made from, if any. */
  conversationId?: string;
  reason: ReportReason;
  details?: string;
}

export interface ReportReceipt {
  id: string;
  reason: ReportReason;
  status: ReportStatus;
  createdAt: string;
}

export interface AdminPerson {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  deletedAt: string | null;
  suspendedAt: string | null;
}

export interface AdminReport {
  id: string;
  reason: ReportReason;
  details: string | null;
  status: ReportStatus;
  createdAt: string;
  resolvedAt: string | null;
  resolutionNote: string | null;
  conversationId: string | null;
  reporter: AdminPerson;
  reportedUser: AdminPerson;
  resolvedBy: { id: string; name: string } | null;
  pet: {
    id: string;
    name: string | null;
    species: PetSpecies;
    status: PetStatus;
    photos: { url: string }[];
  } | null;
}

export const reportsService = {
  create: (input: CreateReportInput) =>
    api.post<ReportReceipt>("/reports", input),
};

export const adminService = {
  listReports: (status: ReportStatus = "OPEN") =>
    api.get<AdminReport[]>(`/admin/reports?status=${status}`),
  dismissReport: (id: string, note?: string) =>
    api.post<AdminReport>(`/admin/reports/${id}/dismiss`, { note }),
  takeDownPet: (petId: string, note?: string) =>
    api.post<{ petId: string; status: "REMOVED"; resolvedReports: number }>(
      `/admin/pets/${petId}/takedown`,
      { note },
    ),
  suspendUser: (userId: string, note?: string) =>
    api.post<{
      userId: string;
      suspendedAt: string;
      removedListings: number;
      resolvedReports: number;
    }>(`/admin/users/${userId}/suspend`, { note }),
};

export const REPORT_REASONS: {
  value: ReportReason;
  label: string;
  hint: string;
}[] = [
  {
    value: "SCAM",
    label: "Scam or asking for money",
    hint: "Pet Pod rehoming is free. Deposits, fees or shipping costs are red flags.",
  },
  {
    value: "ANIMAL_WELFARE",
    label: "Animal welfare concern",
    hint: "If an animal is in danger right now, contact local animal control or the police first.",
  },
  {
    value: "HARASSMENT",
    label: "Harassment or abuse",
    hint: "Threats, insults or unwanted contact.",
  },
  {
    value: "INAPPROPRIATE",
    label: "Inappropriate content",
    hint: "Offensive photos or text.",
  },
  {
    value: "SPAM",
    label: "Spam or fake listing",
    hint: "Ads, duplicates, or a pet that doesn't seem real.",
  },
  { value: "OTHER", label: "Something else", hint: "Tell us what happened." },
];

export const REPORT_REASON_LABEL = Object.fromEntries(
  REPORT_REASONS.map((r) => [r.value, r.label]),
) as Record<ReportReason, string>;
