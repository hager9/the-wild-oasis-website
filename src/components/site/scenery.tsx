import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * Background scenery for the site: dunes, light, stars and palms, drawn in SVG
 * and moved with CSS only, so they cost nothing to hydrate. Every piece is
 * decorative (aria-hidden) and stops moving for visitors who prefer less motion.
 */

/** Contour lines like wind-drawn dunes, drifting slowly sideways. */
export function DuneLines({ className, lines = 7 }: { className?: string; lines?: number }) {
  return (
    <svg
      aria-hidden
      className={cn("pointer-events-none absolute inset-x-0 w-[120%] max-w-none text-accent-foreground/15", className)}
      viewBox="0 0 1440 320"
      preserveAspectRatio="none"
      fill="none"
    >
      {Array.from({ length: lines }, (_, i) => {
        const y = 40 + i * 38;
        const a = 26 + (i % 3) * 12;
        return (
          <path
            key={i}
            d={`M-40 ${y} C 200 ${y - a}, 360 ${y + a}, 620 ${y} S 1040 ${y - a}, 1260 ${y} S 1480 ${y + a / 2}, 1520 ${y}`}
            stroke="currentColor"
            strokeWidth={i % 3 === 0 ? 1.4 : 0.8}
            className={cn(i % 2 ? "animate-dune-slow" : "animate-dune", "motion-reduce:animate-none")}
            style={{ animationDelay: `${-i * 2.3}s` }}
          />
        );
      })}
    </svg>
  );
}

/** Soft coloured light that drifts behind a section. */
export function GlowOrbs({ className, tone = "sand" }: { className?: string; tone?: "sand" | "night" }) {
  const colours =
    tone === "night"
      ? ["oklch(0.55 0.1 165 / 0.35)", "oklch(0.7 0.12 82 / 0.22)", "oklch(0.5 0.12 260 / 0.25)"]
      : ["oklch(0.85 0.09 82 / 0.45)", "oklch(0.8 0.08 45 / 0.3)", "oklch(0.75 0.06 162 / 0.25)"];
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}>
      <div
        className="absolute -top-1/4 -start-1/4 size-[60vmax] animate-float rounded-full blur-3xl motion-reduce:animate-none"
        style={{ background: `radial-gradient(circle, ${colours[0]}, transparent 65%)` }}
      />
      <div
        className="absolute -end-1/4 top-1/4 size-[50vmax] animate-float-slow rounded-full blur-3xl motion-reduce:animate-none"
        style={{ background: `radial-gradient(circle, ${colours[1]}, transparent 65%)` }}
      />
      <div
        className="absolute -bottom-1/3 start-1/3 size-[45vmax] animate-float rounded-full blur-3xl motion-reduce:animate-none"
        style={{ background: `radial-gradient(circle, ${colours[2]}, transparent 65%)`, animationDelay: "-8s" }}
      />
    </div>
  );
}

/** The same "random" sky on server and browser: a tiny seeded generator. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** A night sky: twinkling stars and the odd shooting star. */
export function Starfield({ className, count = 90, seed = 7, shooting = true }: { className?: string; count?: number; seed?: number; shooting?: boolean }) {
  const rand = seeded(seed);
  const stars = Array.from({ length: count }, () => ({
    x: rand() * 100,
    y: rand() * 100,
    size: rand() < 0.12 ? 2.5 : rand() < 0.5 ? 1.5 : 1,
    delay: -rand() * 6,
    duration: 3 + rand() * 4,
  }));
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}>
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute animate-twinkle rounded-full bg-white motion-reduce:animate-none"
          style={{
            left: `${s.x.toFixed(2)}%`,
            top: `${s.y.toFixed(2)}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay.toFixed(2)}s`,
            animationDuration: `${s.duration.toFixed(2)}s`,
            boxShadow: s.size > 2 ? "0 0 6px 1px rgb(255 255 255 / 0.6)" : undefined,
          }}
        />
      ))}
      {shooting &&
        [
          { top: "8%", left: "78%", delay: "1s" },
          { top: "22%", left: "48%", delay: "4.5s" },
        ].map((s) => (
          <span
            key={s.left}
            className="absolute h-px w-28 animate-shooting bg-gradient-to-l from-white to-transparent motion-reduce:hidden"
            style={{ top: s.top, left: s.left, animationDelay: s.delay }}
          />
        ))}
    </div>
  );
}

/** A date palm in silhouette, swaying from its base. */
export function Palm({ className, delay = 0 }: { className?: string; delay?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 200 320" className={cn("pointer-events-none", className)} fill="currentColor">
      <g className="origin-[100px_320px] animate-sway motion-reduce:animate-none" style={{ animationDelay: `${delay}s` }}>
        <path d="M96 320 C 98 250, 92 190, 104 120 L 110 121 C 100 190, 106 250, 106 320 Z" />
        <g transform="translate(106 118)">
          {[-160, -125, -95, -60, -25, 10, 45].map((r) => (
            <path
              key={r}
              transform={`rotate(${r})`}
              d="M0 0 C 30 -14, 62 -10, 92 6 C 70 0, 50 2, 30 8 L 40 14 C 24 12, 12 10, 0 4 Z"
            />
          ))}
          <circle cx="-2" cy="6" r="7" />
          <circle cx="8" cy="10" r="6" />
        </g>
      </g>
    </svg>
  );
}

/** A row of palms along the bottom of a section, like the edge of the oasis. */
export function PalmLine({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between", className)}>
      <Palm className="-ms-6 h-56 w-36 sm:h-80 sm:w-52" />
      <Palm className="-ms-24 h-36 w-24 opacity-80 sm:h-52 sm:w-32" delay={-2} />
      <div className="flex-1" />
      <Palm className="h-40 w-28 opacity-80 sm:h-60 sm:w-40" delay={-4} />
      <Palm className="-me-8 h-60 w-40 sm:h-96 sm:w-60" delay={-1} />
    </div>
  );
}

/** Words set around a slowly turning circle, with something at its centre. */
export function SpinBadge({ text, children, className }: { text: string; children?: ReactNode; className?: string }) {
  return (
    <div className={cn("relative grid size-32 place-items-center sm:size-36", className)}>
      <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 animate-spin-slow motion-reduce:animate-none">
        <defs>
          <path id="spin-circle" d="M50 50 m -38 0 a 38 38 0 1 1 76 0 a 38 38 0 1 1 -76 0" />
        </defs>
        <text className="fill-current text-[8.5px] font-medium tracking-[0.3em] uppercase">
          <textPath href="#spin-circle">{text}</textPath>
        </text>
      </svg>
      <span className="sr-only">{text}</span>
      {children}
    </div>
  );
}

/** A band of words that runs across the page without end. */
export function WordMarquee({ words, className, reverse }: { words: string[]; className?: string; reverse?: boolean }) {
  const row = (hidden?: boolean) => (
    <div aria-hidden={hidden} className="flex shrink-0 items-center gap-10 pe-10">
      {words.map((w) => (
        <span key={w} className="flex items-center gap-10 whitespace-nowrap">
          {w}
          <Sparkle className="size-5 shrink-0 text-chart-3" />
        </span>
      ))}
    </div>
  );
  return (
    <div className={cn("flex overflow-hidden mask-edges", className)} dir="ltr">
      <div className={cn("flex w-max", reverse ? "animate-marquee-reverse" : "animate-marquee", "motion-reduce:animate-none hover:[animation-play-state:paused]")}>
        {row()}
        {row(true)}
      </div>
    </div>
  );
}

export function Sparkle({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0Z" />
    </svg>
  );
}

/** A sun (or, at night, a moon) with a breathing glow. */
export function Sun({ className, night }: { className?: string; night?: boolean }) {
  return (
    <div aria-hidden className={cn("pointer-events-none relative", className)}>
      <div
        className="absolute inset-[-60%] animate-sun-glow rounded-full motion-reduce:animate-none"
        style={{ background: `radial-gradient(circle, ${night ? "oklch(0.95 0.02 90 / 0.35)" : "oklch(0.88 0.13 80 / 0.55)"}, transparent 65%)` }}
      />
      <div className={cn("relative size-full rounded-full", night ? "bg-[oklch(0.95_0.02_90)]" : "bg-[oklch(0.86_0.14_75)]")} />
    </div>
  );
}
