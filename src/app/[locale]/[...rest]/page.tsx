import { notFound } from "next/navigation";

/** Any path the site doesn't know shows the lodge's own not-found page. */
export default function CatchAll() {
  notFound();
}
