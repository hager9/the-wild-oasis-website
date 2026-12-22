import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false } };

export default function AccountLayout({ children }: LayoutProps<"/[locale]/account">) {
  return children;
}
