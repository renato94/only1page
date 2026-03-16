import * as React from "react";

import { cn } from "@/lib/utils";

export function AppShell({
  title,
  subtitle,
  children,
  right,
  className,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-h-screen bg-zinc-50", className)}>
      <header className="border-b border-zinc-200 bg-white/70 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-6 py-4">
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold tracking-tight">
              {title}
            </div>
            {subtitle ? (
              <div className="truncate text-xs text-zinc-600">{subtitle}</div>
            ) : null}
          </div>
          {right ? <div className="flex items-center gap-2">{right}</div> : null}
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}

