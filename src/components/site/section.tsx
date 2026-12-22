import type { ReactNode } from "react";
import { Reveal } from "@/components/motion";
import { cn } from "@/lib/utils";

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 text-xs font-semibold tracking-[0.22em] text-accent-foreground uppercase rtl:tracking-normal",
        className,
      )}
    >
      <span className="h-px w-8 bg-current opacity-60" aria-hidden />
      {children}
    </p>
  );
}

/** A section's eyebrow, title and lead paragraph, revealed as it scrolls in. */
export function SectionHeading({
  eyebrow,
  title,
  body,
  align = "start",
  className,
  action,
}: {
  eyebrow?: string;
  title: string;
  body?: string;
  align?: "start" | "center";
  className?: string;
  action?: ReactNode;
}) {
  return (
    <Reveal
      className={cn(
        "flex flex-wrap items-end justify-between gap-6",
        align === "center" && "flex-col items-center text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl space-y-4", align === "center" && "flex flex-col items-center")}>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className="text-4xl leading-[1.05] text-balance sm:text-5xl">{title}</h2>
        {body && <p className="text-lg leading-relaxed text-pretty text-muted-foreground">{body}</p>}
      </div>
      {action}
    </Reveal>
  );
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-5 sm:px-8", className)}>{children}</div>;
}

/** The top of an inner page, clear of the fixed header. */
export function PageIntro({ eyebrow, title, body, children }: { eyebrow: string; title: string; body?: string; children?: ReactNode }) {
  return (
    <Container className="pt-32 pb-10 sm:pt-40">
      <Reveal className="max-w-3xl space-y-5">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="text-5xl leading-[1.02] text-balance sm:text-6xl lg:text-7xl">{title}</h1>
        {body && <p className="max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground">{body}</p>}
      </Reveal>
      {children}
    </Container>
  );
}
