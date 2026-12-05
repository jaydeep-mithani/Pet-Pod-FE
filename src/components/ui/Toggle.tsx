"use client";

import { cn } from "@/utils";

interface ToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  /** id of the element naming the setting. */
  labelledBy: string;
  /** id of the element explaining it. */
  describedBy?: string;
}

/** On/off switch for a single setting. */
const Toggle: React.FC<ToggleProps> = ({
  checked,
  onChange,
  disabled,
  labelledBy,
  describedBy,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-labelledby={labelledBy}
    aria-describedby={describedBy}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={cn(
      "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70",
      checked ? "bg-pink-500" : "bg-gray-300",
    )}
  >
    <span
      aria-hidden
      className={cn(
        "inline-block h-5 w-5 rounded-full bg-white shadow transition-transform",
        checked ? "translate-x-5.5" : "translate-x-0.5",
      )}
    />
  </button>
);

export default Toggle;
