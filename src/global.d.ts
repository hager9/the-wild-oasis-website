import type { routing } from "@/i18n/routing";
import type { Messages } from "@/messages/en";

declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: Messages;
  }
}
