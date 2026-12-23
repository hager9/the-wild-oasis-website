"use client";

import { ArrowUpRight } from "lucide-react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import { Fragment, useRef, useState, type ReactNode } from "react";
import { Starfield, Sun } from "@/components/site/scenery";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

/** A heading whose words rise one after another out of a mask. */
export function SplitTitle({ text, className, delay = 0, as: Tag = "h1" }: { text: string; className?: string; delay?: number; as?: "h1" | "h2" }) {
  const words = text.split(" ");
  const MotionTag = Tag === "h1" ? motion.h1 : motion.h2;
  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
      variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: delay } } }}
      aria-label={text}
    >
      {words.map((w, i) => (
        <Fragment key={i}>
          <span aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
            <motion.span
              className="inline-block"
              variants={{ hidden: { y: "110%", rotate: 4 }, show: { y: "0%", rotate: 0, transition: { duration: 1, ease } } }}
            >
              {w}
            </motion.span>
          </span>
          {i < words.length - 1 && " "}
        </Fragment>
      ))}
    </MotionTag>
  );
}

/**
 * A full-height photo hero: the photo sinks and the words fade as the page
 * scrolls away. `below` (a search bar, say) stays solid: fading it would
 * also wash out its frosted glass.
 */
export function HeroParallax({
  src,
  alt,
  children,
  below,
  aside,
  className,
}: {
  src: string;
  alt: string;
  children: ReactNode;
  below?: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "28%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.12]);
  const fade = useTransform(scrollYProgress, [0.1, 0.55], [1, 0]);
  const lift = useTransform(scrollYProgress, [0, 1], ["0px", reduce ? "0px" : "-90px"]);

  return (
    <section ref={ref} className={cn("relative isolate flex min-h-[100svh] items-end overflow-hidden bg-black text-white", className)}>
      <motion.div style={{ y, scale }} className="absolute inset-0 -z-10">
        <Image src={src} alt={alt} fill priority sizes="100vw" quality={80} className="animate-drift object-cover opacity-90 motion-reduce:animate-none" />
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/30 to-black/50" />
      <div className="absolute inset-x-0 top-0 -z-10 h-1/2 bg-gradient-to-b from-black/40 to-transparent" />
      <div className="w-full">
        <motion.div style={{ opacity: fade, y: lift }}>{children}</motion.div>
        {below}
      </div>
      {aside}
    </section>
  );
}

/** Moves its content against the scroll, for a sense of depth. */
export function Parallax({ children, className, distance = 60 }: { children: ReactNode; className?: string; distance?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [distance, -distance]);
  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

export type Panel = { href: string; photo: string; name: string; body: string; meta: string };

/** Collections as tall panels; the one under the pointer opens wide. */
export function CollectionPanels({ panels }: { panels: Panel[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="flex flex-col gap-4 lg:h-[36rem] lg:flex-row lg:gap-3">
      {panels.map((p, i) => {
        const open = active === i;
        return (
          <motion.div
            key={p.href}
            layout
            transition={{ duration: 0.7, ease }}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            className={cn("relative min-h-[22rem] overflow-hidden rounded-[1.75rem] lg:min-h-0", open ? "lg:flex-[4]" : "lg:flex-1")}
          >
            <Link href={p.href} className="group absolute inset-0 block text-white">
              <Image
                src={p.photo}
                alt={p.name}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className={cn("object-cover transition-transform duration-[1.6s] ease-out", open ? "scale-100" : "scale-110")}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10" />
              {/* Collapsed: the name runs up the panel. */}
              <span
                className={cn(
                  "absolute inset-x-0 bottom-8 hidden justify-center transition-opacity duration-300 lg:flex",
                  open ? "opacity-0" : "opacity-100 delay-300",
                )}
              >
                <span className="rotate-180 font-heading text-2xl whitespace-nowrap [writing-mode:vertical-rl] rtl:font-sans">{p.name}</span>
              </span>
              <div
                className={cn(
                  "absolute inset-x-0 bottom-0 space-y-3 p-6 transition-all duration-500 sm:p-8",
                  open ? "translate-y-0 opacity-100 delay-200" : "lg:pointer-events-none lg:translate-y-6 lg:opacity-0",
                )}
              >
                <p className="text-xs font-medium tracking-[0.16em] text-white/70 uppercase rtl:tracking-normal">{p.meta}</p>
                <h3 className="text-3xl leading-tight sm:text-4xl">{p.name}</h3>
                <p className="line-clamp-2 max-w-md text-sm text-white/80">{p.body}</p>
                <span className="inline-flex size-11 items-center justify-center rounded-full bg-white text-black transition-transform group-hover:rotate-45">
                  <ArrowUpRight className="size-5 rtl:-scale-x-100" />
                </span>
              </div>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}

export type Moment = { time: string; title: string; body: string };

// Sky colours from dawn to night, one per moment.
const SKY_TOP = ["#f3b8a1", "#9cc9e6", "#bfe0f0", "#f0c27b", "#c9637a", "#0d1530"];
const SKY_BOTTOM = ["#fbe3c4", "#e8f2f4", "#f6edd8", "#f7dca3", "#f2a65e", "#1d2a4d"];
const DUNE_NEAR = ["#c98d5f", "#d29a63", "#d9a66b", "#c98448", "#8e4c3a", "#141c33"];
const DUNE_FAR = ["#dfae84", "#e3b884", "#e8c38c", "#dca266", "#b46a4c", "#1c2644"];

/**
 * A day at the lodge, dawn to night. The sky in the sticky panel changes
 * colour and the sun crosses it as the reader moves down the list.
 */
export function DayInOasis({ moments, label }: { moments: Moment[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.6", "end 0.6"] });
  const stops = moments.map((_, i) => i / (moments.length - 1));
  const top = useTransform(scrollYProgress, stops, SKY_TOP);
  const bottom = useTransform(scrollYProgress, stops, SKY_BOTTOM);
  const near = useTransform(scrollYProgress, stops, DUNE_NEAR);
  const far = useTransform(scrollYProgress, stops, DUNE_FAR);
  const sky = useTransform([top, bottom] as MotionValue<string>[], ([a, b]) => `linear-gradient(180deg, ${a}, ${b})`);
  // The sun climbs to noon and sets by the fifth moment; the moon rises for the last.
  const sunX = useTransform(scrollYProgress, [0, 0.8], ["8%", "86%"]);
  const sunY = useTransform(scrollYProgress, (p) => `${70 - Math.sin(Math.min(p / 0.8, 1) * Math.PI) * 55}%`);
  const sunOpacity = useTransform(scrollYProgress, [0, 0.78, 0.86], [1, 1, 0]);
  const night = useTransform(scrollYProgress, [0.78, 0.92], [0, 1]);
  const [index, setIndex] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (p) => setIndex(Math.min(moments.length - 1, Math.max(0, Math.round(p * (moments.length - 1))))));

  return (
    <div ref={ref} className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      <div className="sticky top-20 z-10 h-[42vh] lg:top-28 lg:h-[calc(100vh-9rem)]">
        <motion.div style={{ background: sky }} className="relative isolate h-full overflow-hidden rounded-[2rem] shadow-2xl shadow-black/10">
          <motion.div style={{ opacity: night }} className="absolute inset-0">
            <Starfield count={70} seed={11} />
          </motion.div>
          <motion.div style={{ left: sunX, top: sunY, opacity: sunOpacity }} className="absolute -translate-x-1/2 -translate-y-1/2">
            <Sun className="size-14 sm:size-20" />
          </motion.div>
          <motion.div style={{ opacity: night }} className="absolute top-[16%] right-[14%]">
            <Sun night className="size-10 sm:size-14" />
          </motion.div>
          <svg aria-hidden viewBox="0 0 600 220" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[45%] w-full">
            <motion.path style={{ fill: far }} d="M0 120 C 90 70, 170 70, 260 110 S 430 60, 600 95 L 600 220 L 0 220 Z" />
            <motion.path style={{ fill: near }} d="M0 170 C 120 120, 220 150, 320 160 S 500 110, 600 140 L 600 220 L 0 220 Z" />
          </svg>
          <div className="absolute start-6 top-6 sm:start-8 sm:top-8">
            <p className="text-xs font-semibold tracking-[0.22em] text-black/50 uppercase mix-blend-luminosity rtl:tracking-normal">{label}</p>
            <motion.p
              key={moments[index].time}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn("font-heading text-5xl tabular-nums sm:text-7xl rtl:font-sans", index === moments.length - 1 ? "text-white" : "text-black/75")}
            >
              {moments[index].time}
            </motion.p>
          </div>
        </motion.div>
      </div>
      <ol className="relative space-y-6 lg:py-[18vh]">
        {moments.map((m, i) => (
          <li key={m.time} className="lg:min-h-[52vh]">
            <motion.div
              initial={{ opacity: 0.25 }}
              whileInView={{ opacity: 1 }}
              viewport={{ margin: "-45% 0px -45% 0px" }}
              transition={{ duration: 0.5 }}
              className={cn("space-y-3 border-s-2 ps-6 transition-colors duration-500", index === i ? "border-chart-3" : "border-border")}
            >
              <p className="font-heading text-xl text-accent-foreground tabular-nums rtl:font-sans">{m.time}</p>
              <h3 className="text-3xl leading-tight sm:text-4xl">{m.title}</h3>
              <p className="max-w-md text-lg leading-relaxed text-muted-foreground">{m.body}</p>
            </motion.div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export type Stop = { name: string; note: string };

/**
 * The road to Siwa: Cairo along the coast to Marsa Matruh, then south across
 * the desert. The route draws itself as it scrolls into view.
 */
export function RouteMap({ stops, className }: { stops: [Stop, Stop, Stop]; className?: string }) {
  // Points in the drawing: Cairo (east), Marsa Matruh (north coast), Siwa (south-west).
  const pts = [
    { x: 520, y: 250 },
    { x: 330, y: 70 },
    { x: 90, y: 300 },
  ];
  const route = `M${pts[0].x} ${pts[0].y} C 470 160, 420 90, ${pts[1].x} ${pts[1].y} S 140 160, ${pts[2].x} ${pts[2].y}`;
  return (
    <div className={cn("relative overflow-hidden rounded-[2rem] border bg-[oklch(0.93_0.04_75)] dark:bg-[oklch(0.3_0.03_70)]", className)}>
      <motion.svg
        viewBox="0 0 600 380"
        className="h-auto w-full"
        role="img"
        aria-label={stops.map((s) => s.name).join(" → ")}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-15% 0px" }}
      >
        {/* The sea along the top, and a few dunes */}
        <path d="M0 0 H600 V40 C 500 60, 420 30, 330 50 S 140 30, 0 55 Z" className="fill-[oklch(0.75_0.07_220)] dark:fill-[oklch(0.4_0.06_220)]" />
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M${40 + i * 120} ${330 - (i % 2) * 40} q 30 -22 60 0 q 30 -16 60 0`}
            className="fill-none stroke-[oklch(0.65_0.08_60)] opacity-60"
            strokeWidth="1.5"
          />
        ))}
        <path d={route} fill="none" className="stroke-accent-foreground/30" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 9" />
        <motion.path
          d={route}
          fill="none"
          className="stroke-accent-foreground"
          strokeWidth="3"
          strokeLinecap="round"
          variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 2.4, ease: "easeInOut" } } }}
        />
        {pts.map((p, i) => (
          <motion.g
            key={i}
            variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { delay: 0.2 + i * 1, duration: 0.5, ease } } }}
          >
            <circle cx={p.x} cy={p.y} r={i === 2 ? 12 : 8} className={i === 2 ? "fill-primary" : "fill-foreground"} />
            <text
              x={p.x + (i === 0 ? -16 : 18)}
              y={p.y + (i === 1 ? 32 : 6)}
              textAnchor={i === 0 ? "end" : "start"}
              direction="ltr"
              style={{ direction: "ltr", unicodeBidi: "isolate" }}
              className="fill-foreground stroke-[oklch(0.93_0.04_75)] stroke-[5px] text-[17px] font-semibold [paint-order:stroke] dark:stroke-[oklch(0.3_0.03_70)]"
            >
              {stops[i].name}
            </text>
            {i === 2 && <circle cx={p.x} cy={p.y} r="22" className="animate-ping fill-primary/30 [transform-box:fill-box] [transform-origin:center]" />}
          </motion.g>
        ))}
      </motion.svg>
      <ol className="grid gap-px border-t bg-border sm:grid-cols-3">
        {stops.map((s, i) => (
          <li key={s.name} className="space-y-0.5 bg-card/90 px-5 py-4">
            <p className="text-xs font-semibold text-accent-foreground">0{i + 1}</p>
            <p className="text-sm text-muted-foreground">{s.note}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
