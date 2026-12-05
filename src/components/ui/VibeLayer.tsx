"use client";

import { usePathname } from "next/navigation";
import ScrollTracker from "./ScrollTracker";
import VibeEffectsLayer from "./VibeEffectsLayer";
import { NAVBAR_HIDDEN_ROUTES } from "@/lib/routes";

/**
 * Mounts the vibe-system chrome (scroll tracker, reactive effects) on content
 * pages. Auth/onboarding pages stay clean. Themes are switched in
 * Settings › Appearance.
 */
const VibeLayer: React.FC = () => {
  const pathname = usePathname();

  const hidden = (NAVBAR_HIDDEN_ROUTES as readonly string[]).includes(pathname);
  if (hidden) return null;

  return (
    <>
      <ScrollTracker />
      <VibeEffectsLayer />
    </>
  );
};

export default VibeLayer;
