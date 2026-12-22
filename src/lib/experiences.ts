import type { Extra } from "@/lib/catalogue";

/** How the experiences page groups the lodge's extras (by slug; new extras land in "lodge"). */
const groups = {
  land: ["sand-sea-safari", "salt-lake-float", "oracle-tour"],
  travel: ["matruh-transfer", "cairo-transfer"],
} as const;

export type ExperienceGroup = "land" | "lodge" | "travel";

export function experienceGroup(extra: Pick<Extra, "slug">): ExperienceGroup {
  if ((groups.land as readonly string[]).includes(extra.slug)) return "land";
  if ((groups.travel as readonly string[]).includes(extra.slug)) return "travel";
  return "lodge";
}
