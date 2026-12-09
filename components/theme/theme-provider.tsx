"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/** Follows the system theme first and remembers the user's choice in this browser. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
