import { ImageResponse } from "next/og";
import { APP_NAME, APP_TAGLINE } from "@/constants";

// Link preview for every page without an image of its own. Built once, at
// build time.
export const alt = `${APP_NAME}: ${APP_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Lucide's Heart, as in the navbar logo.
const HEART_PATH =
  "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: "white",
        backgroundImage: "linear-gradient(135deg, #ec4899, #9333ea)",
      }}
    >
      <svg
        width="150"
        height="150"
        viewBox="0 0 24 24"
        fill="none"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={HEART_PATH} />
      </svg>
      <div style={{ marginTop: 28, fontSize: 120, letterSpacing: -4 }}>
        {APP_NAME}
      </div>
      <div style={{ marginTop: 20, fontSize: 42, opacity: 0.92 }}>
        {APP_TAGLINE}
      </div>
    </div>,
    size,
  );
}
