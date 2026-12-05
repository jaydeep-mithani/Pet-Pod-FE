"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Flag } from "lucide-react";
import ReportDialog from "@/components/ui/ReportDialog";
import { useAuth } from "@/lib/auth/AuthProvider";
import { ROUTES } from "@/lib/routes";

interface ReportListingButtonProps {
  petId: string;
  ownerId: string;
}

/** Quiet "Report this listing" link under the owner card. */
const ReportListingButton: React.FC<ReportListingButtonProps> = ({
  petId,
  ownerId,
}) => {
  const { user, status } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  if (user?.id === ownerId) return null;

  const handleClick = () => {
    if (status !== "authed") {
      router.push(
        `${ROUTES.login}?next=${encodeURIComponent(ROUTES.petDetail(petId))}`,
      );
      return;
    }
    setOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 transition-colors hover:text-gray-800"
      >
        <Flag className="h-3.5 w-3.5" aria-hidden />
        Report this listing
      </button>
      <ReportDialog
        open={open}
        onClose={() => setOpen(false)}
        target={{ petId }}
        subject="this listing"
      />
    </>
  );
};

export default ReportListingButton;
