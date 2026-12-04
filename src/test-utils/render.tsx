import { render, type RenderOptions } from "@testing-library/react";
import { MotionThemeProvider } from "@/lib/motion";

/** Render inside the providers every themed component expects. */
export function renderWithProviders(
  ui: React.ReactElement,
  options?: Omit<RenderOptions, "wrapper">,
) {
  return render(ui, { wrapper: MotionThemeProvider, ...options });
}
