"use client";

import { animate, motion, useInView, useReducedMotion, type HTMLMotionProps } from "motion/react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocale } from "next-intl";
import { formatters } from "@/lib/format";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

/** Children marked <StaggerItem> rise into place one after another. */
export function Stagger({ children, className, delay = 0, ...props }: HTMLMotionProps<"div"> & { delay?: number }) {
  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: delay } } }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export const staggerItem = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease } },
};

export function StaggerItem({ children, className, ...props }: HTMLMotionProps<"div">) {
  return (
    <motion.div variants={staggerItem} className={className} {...props}>
      {children}
    </motion.div>
  );
}

/** Counts up to `value` when it first appears, and glides between values after. */
export function CountUp({ value, format, className }: { value: number; format: (n: number) => string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  // The number on screen right now, so an interrupted animation resumes from it.
  const shown = useRef(0);
  const reduce = useReducedMotion();
  // Callers pass a new format function each render; animate only when the
  // result would change (a new value, or a new language's digits).
  const formatRef = useRef(format);
  useLayoutEffect(() => {
    formatRef.current = format;
  });
  const label = format(value);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const render = (n: number) => {
      shown.current = n;
      node.textContent = formatRef.current(n);
    };
    if (reduce) return render(value);
    const controls = animate(shown.current, value, { duration: 1.1, ease, onUpdate: render });
    return () => controls.stop();
  }, [value, label, reduce]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {format(0)}
    </span>
  );
}

/** A bar that grows to its share when it scrolls into view. */
export function GrowBar({
  share,
  className,
  style,
  axis = "x",
  delay = 0,
}: {
  share: number;
  className?: string;
  style?: React.CSSProperties;
  axis?: "x" | "flex";
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const target = axis === "x" ? { width: `${share * 100}%` } : { flexGrow: share };
  const start = axis === "x" ? { width: "0%" } : { flexGrow: 0 };
  return (
    <motion.div
      ref={ref}
      className={className}
      style={style}
      initial={start}
      animate={inView ? target : start}
      transition={{ duration: 0.9, delay, ease }}
    />
  );
}

/** Rises into view the first time it scrolls on screen. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  ...props
}: HTMLMotionProps<"div"> & { delay?: number; y?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.8, delay, ease }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/** Like Stagger, but starts when the group scrolls into view. */
export function RevealGroup({ children, className, stagger = 0.08, ...props }: HTMLMotionProps<"div"> & { stagger?: number }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-10% 0px" }}
      variants={{ show: { transition: { staggerChildren: stagger } } }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export const revealItem = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
};

export function RevealItem({ children, className, ...props }: HTMLMotionProps<"div">) {
  return (
    <motion.div variants={revealItem} className={className} {...props}>
      {children}
    </motion.div>
  );
}

/** CountUp for server pages: formats in the page's language, with optional decimals and suffix. */
export function CountNumber({ value, digits = 0, suffix = "", className }: { value: number; digits?: number; suffix?: string; className?: string }) {
  const locale = useLocale();
  const f = formatters(locale);
  return <CountUp value={value} format={(n) => `${f.number(digits ? n : Math.round(n), digits)}${suffix}`} className={className} />;
}
