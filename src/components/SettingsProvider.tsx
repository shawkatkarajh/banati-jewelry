"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SiteSettings } from "@/lib/settings";

const SettingsContext = createContext<SiteSettings | null>(null);

/** Makes the shop settings (from Sanity) available to client components. */
export function SettingsProvider({ value, children }: { value: SiteSettings; children: ReactNode }) {
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SiteSettings {
  const value = useContext(SettingsContext);
  if (!value) throw new Error("useSettings must be used inside <SettingsProvider>");
  return value;
}
