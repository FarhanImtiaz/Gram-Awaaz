"use client";

import type { ReactNode } from "react";
import { useSettings } from "@/lib/settings";

/** A phone-width screen in Design D: warm ground, generous padding, centred
 *  on larger displays. `dark` is used for the villager's phone.
 *  Hidden until the phone's saved language is read, so text never flashes
 *  in the wrong language on load. */
export function Screen({ children, dark = false, className = "" }: { children?: ReactNode; dark?: boolean; className?: string }) {
  const [, , ready] = useSettings();
  return (
    <main
      style={{ visibility: ready ? "visible" : "hidden" }}
      className={`mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-5 pb-7 pt-5 ${dark ? "bg-ink text-white" : "bg-ground text-ink"} ${className}`}
    >
      {children}
    </main>
  );
}

export function TopBar({ left, right }: { left: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">{left}</div>
      {right}
    </div>
  );
}

export function Grow() {
  return <div className="flex-grow" />;
}
