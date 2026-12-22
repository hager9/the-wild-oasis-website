import Image from "next/image";
import type { ReactNode } from "react";
import { Reveal } from "@/components/motion";
import { getCatalogue } from "@/lib/catalogue";

/** Sign-in and sign-up: the form beside a photo of the lodge. */
export async function AuthShell({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  const { accommodations } = await getCatalogue();
  const photo = accommodations.find((a) => a.category.slug === "dune-villas")?.photos[0]?.url ?? accommodations[0]?.cover_photo_url;
  return (
    <section className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex items-center justify-center px-5 pt-28 pb-16 sm:px-8">
        <Reveal className="w-full max-w-md space-y-8">
          <div className="space-y-3">
            <h1 className="text-4xl sm:text-5xl">{title}</h1>
            <p className="text-muted-foreground">{body}</p>
          </div>
          {children}
        </Reveal>
      </div>
      <div className="relative hidden overflow-hidden lg:block">
        {photo && <Image src={photo} alt="" fill priority sizes="50vw" className="animate-drift object-cover motion-reduce:animate-none" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      </div>
    </section>
  );
}
