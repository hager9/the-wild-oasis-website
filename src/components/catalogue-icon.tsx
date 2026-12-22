import {
  AirVent,
  Bath,
  Bike,
  Car,
  ChefHat,
  Clock,
  Coffee,
  Compass,
  CookingPot,
  Croissant,
  Flame,
  Flower2,
  Landmark,
  Mountain,
  PlaneLanding,
  ShowerHead,
  Sofa,
  Sparkles,
  Sunset,
  Telescope,
  TreePalm,
  Utensils,
  Waves,
  WavesLadder,
  Wifi,
  type LucideProps,
} from "lucide-react";

/**
 * The icons the catalogue (extras, amenities) names in the database. A fixed
 * map keeps the bundle small; an unknown name falls back to a sparkle.
 */
const icons = {
  "air-vent": AirVent,
  bath: Bath,
  bike: Bike,
  car: Car,
  "chef-hat": ChefHat,
  clock: Clock,
  coffee: Coffee,
  compass: Compass,
  "cooking-pot": CookingPot,
  croissant: Croissant,
  flame: Flame,
  "flower-2": Flower2,
  landmark: Landmark,
  mountain: Mountain,
  "plane-landing": PlaneLanding,
  "shower-head": ShowerHead,
  sofa: Sofa,
  sparkles: Sparkles,
  sunset: Sunset,
  telescope: Telescope,
  "tree-palm": TreePalm,
  utensils: Utensils,
  waves: Waves,
  "waves-ladder": WavesLadder,
  wifi: Wifi,
};

export function CatalogueIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = icons[name as keyof typeof icons] ?? Sparkles;
  return <Icon {...props} />;
}

