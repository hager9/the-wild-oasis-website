"use client";

import { ChevronLeft, ChevronRight, Images } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type GalleryPhoto = { url: string; alt: string };

/** A mosaic of the first five photos; any photo opens a full-screen viewer. */
export function Gallery({ photos, title }: { photos: GalleryPhoto[]; title: string }) {
  const t = useTranslations("room");
  const [open, setOpen] = useState<number | null>(null);
  const shown = photos.slice(0, 5);

  return (
    <>
      <div className="relative grid h-[52vh] min-h-80 grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-[1.75rem] sm:h-[62vh]">
        {shown.map((p, i) => (
          <button
            key={p.url}
            type="button"
            onClick={() => setOpen(i)}
            className={cn(
              "group relative overflow-hidden bg-muted focus-visible:outline-offset-[-4px]",
              i === 0 ? "col-span-4 row-span-2 sm:col-span-2" : "hidden sm:block",
              shown.length === 2 && i === 1 && "sm:col-span-2 sm:row-span-2",
              shown.length === 3 && i > 0 && "sm:col-span-2",
            )}
            aria-label={t("photoOf", { n: i + 1, total: photos.length })}
          >
            <Image
              src={p.url}
              alt={p.alt}
              fill
              priority={i === 0}
              sizes={i === 0 ? "(min-width: 640px) 50vw, 100vw" : "25vw"}
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </button>
        ))}
        {photos.length > 1 && (
          <Button
            variant="secondary"
            size="sm"
            className="absolute end-4 bottom-4 rounded-full shadow-lg"
            onClick={() => setOpen(0)}
          >
            <Images className="size-4" />
            {t("showPhotos", { count: photos.length })}
          </Button>
        )}
      </div>
      <Lightbox photos={photos} title={title} index={open} onIndex={setOpen} />
    </>
  );
}

function Lightbox({
  photos,
  title,
  index,
  onIndex,
}: {
  photos: GalleryPhoto[];
  title: string;
  index: number | null;
  onIndex: (i: number | null) => void;
}) {
  const t = useTranslations("room");
  const [direction, setDirection] = useState(1);
  const go = useCallback(
    (step: number) => {
      if (index === null) return;
      setDirection(step);
      onIndex((index + step + photos.length) % photos.length);
    },
    [index, onIndex, photos.length],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      const rtl = document.documentElement.dir === "rtl";
      if (e.key === "ArrowRight") go(rtl ? -1 : 1);
      if (e.key === "ArrowLeft") go(rtl ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index]);

  const photo = index !== null ? photos[index] : null;
  return (
    <Dialog open={index !== null} onOpenChange={(o) => !o && onIndex(null)}>
      <DialogContent className="h-[92vh] max-w-[min(96vw,1400px)] border-0 bg-black p-0 text-white sm:max-w-[min(96vw,1400px)]">
        <DialogTitle className="sr-only">{title}</DialogTitle>
        {photo && (
          <div className="relative h-full w-full overflow-hidden rounded-lg">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={photo.url}
                custom={direction}
                initial={{ opacity: 0, x: direction * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -60 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                <Image src={photo.url} alt={photo.alt} fill sizes="96vw" className="object-contain" />
              </motion.div>
            </AnimatePresence>
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 bg-gradient-to-t from-black/80 to-transparent p-5 text-sm">
              <span className="truncate">{photo.alt}</span>
              <span className="shrink-0 tabular-nums opacity-70">{t("photoOf", { n: (index ?? 0) + 1, total: photos.length })}</span>
            </div>
            <Button
              variant="secondary"
              size="icon"
              className="absolute start-4 top-1/2 -translate-y-1/2 rounded-full"
              onClick={() => go(-1)}
              aria-label={t("prev")}
            >
              <ChevronLeft className="rtl:-scale-x-100" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="absolute end-4 top-1/2 -translate-y-1/2 rounded-full"
              onClick={() => go(1)}
              aria-label={t("next")}
            >
              <ChevronRight className="rtl:-scale-x-100" />
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
