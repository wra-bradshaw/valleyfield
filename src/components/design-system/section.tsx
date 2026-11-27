import type * as React from "react";
import { cn } from "@/lib/utils";

export function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      data-spacing-role="page-section"
      className="flex scroll-mt-8 flex-col gap-6 border-b border-border py-8 last:border-b-0 last:pb-0 sm:scroll-mt-20 sm:py-10"
    >
      <div data-spacing-role="content" className="flex flex-col gap-1.5">
        <h2 className="text-xl leading-snug font-semibold tracking-tight text-foreground sm:text-2xl">
          {title}
        </h2>
        {description ? (
          <p className="max-w-2xl text-base leading-normal text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      <div data-spacing-role="section-content" className="flex flex-col gap-6">
        {children}
      </div>
    </section>
  );
}

export function Subsection({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div data-spacing-role="section" className="flex min-w-0 flex-col gap-3">
      <h3 className="text-base leading-snug font-semibold text-foreground">
        {title}
      </h3>
      <div
        data-spacing-role="cluster"
        className={cn("flex min-w-0 flex-wrap items-center gap-3", className)}
      >
        {children}
      </div>
    </div>
  );
}
