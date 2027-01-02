"use client";

import { Check, Circle } from "lucide-react";
import { useMotionVibe } from "@/lib/motion";
import { cn } from "@/utils";
import {
  PASSWORD_MIN_LENGTH,
  checkPasswordRules,
  scorePasswordStrength,
} from "@/lib/validation/password";

const SEGMENTS = 5;

const LEVEL_META: Record<1 | 2 | 3 | 4 | 5, { label: string; bar: string }> = {
  1: { label: "Very weak", bar: "bg-red-500" },
  2: { label: "Weak", bar: "bg-orange-500" },
  3: { label: "Medium", bar: "bg-yellow-400" },
  4: { label: "Strong", bar: "bg-lime-500" },
  5: { label: "Very strong", bar: "bg-green-600" },
};

// The meter sits inside the auth input, which is light in playful/calm and
// dark in bold — so the label ink and idle-track colour flip for bold.
const LABEL_INK: Record<"light" | "dark", Record<1 | 2 | 3 | 4 | 5, string>> = {
  light: {
    1: "text-red-600",
    2: "text-orange-600",
    3: "text-yellow-600",
    4: "text-lime-600",
    5: "text-green-600",
  },
  dark: {
    1: "text-red-400",
    2: "text-orange-400",
    3: "text-yellow-300",
    4: "text-lime-300",
    5: "text-green-400",
  },
};

interface PasswordStrengthProps {
  value: string;
  minLength?: number;
  className?: string;
}

const PasswordStrength: React.FC<PasswordStrengthProps> = ({
  value,
  minLength = PASSWORD_MIN_LENGTH,
  className,
}) => {
  const { vibe } = useMotionVibe();
  const rawLevel = scorePasswordStrength(value);
  const rules = checkPasswordRules(value, minLength);
  const allRulesMet = rules.every((rule) => rule.met);
  // Never show Medium/Strong/Very strong while a required rule is still unmet
  // (e.g. a 9-char password with mixed case, digit, and symbol).
  const level =
    rawLevel > 0 && !allRulesMet ? (Math.min(rawLevel, 2) as 1 | 2) : rawLevel;

  const surface = vibe === "bold" ? "dark" : "light";
  const track = surface === "dark" ? "bg-white/20" : "bg-gray-300/70";
  const metInk = surface === "dark" ? "text-green-400" : "text-green-600";
  const unmetInk = surface === "dark" ? "text-gray-400" : "text-gray-500";

  // Narrows level away from 0 in the else branches so the 1–5 maps type-check.
  const activeBar = level === 0 ? null : LEVEL_META[level].bar;
  const label = level === 0 ? "Password strength" : LEVEL_META[level].label;
  const labelInk = level === 0 ? "text-gray-400" : LABEL_INK[surface][level];

  return (
    <div className={cn("space-y-2", className)} aria-live="polite">
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-1">
          {Array.from({ length: SEGMENTS }, (_, i) => i + 1).map((segment) => (
            <span
              key={segment}
              className={cn(
                "h-1.5 w-6 rounded-full transition-colors duration-300",
                activeBar && segment <= level ? activeBar : track,
              )}
            />
          ))}
        </div>
        <span className={cn("text-xs font-medium", labelInk)}>{label}</span>
      </div>
      <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
        {rules.map((rule) => (
          <li
            key={rule.id}
            className={cn(
              "flex items-center gap-1.5 text-xs transition-colors",
              rule.met ? metInk : unmetInk,
            )}
          >
            {rule.met ? (
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden />
            ) : (
              <Circle className="h-3 w-3 shrink-0" aria-hidden />
            )}
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PasswordStrength;
