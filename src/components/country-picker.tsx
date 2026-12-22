"use client";

import { Check, ChevronsUpDown } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Flag } from "@/components/flag";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { localeInfo } from "@/i18n/routing";
import { cn } from "@/lib/utils";

/** Where the lodge's guests come from: Egypt and its neighbours, Europe, the Gulf and long-haul markets. */
const CODES = [
  "AE", "AR", "AT", "AU", "BE", "BH", "BR", "CA", "CH", "CL", "CN", "CO", "CZ", "DE", "DK", "DZ", "EG", "ES",
  "FI", "FR", "GB", "GR", "HK", "HU", "ID", "IE", "IL", "IN", "IQ", "IS", "IT", "JO", "JP", "KE", "KR", "KW",
  "LB", "LY", "MA", "MX", "MY", "NG", "NL", "NO", "NZ", "OM", "PH", "PL", "PT", "QA", "RO", "RU", "SA", "SD",
  "SE", "SG", "SY", "TH", "TN", "TR", "TW", "UA", "US", "VN", "YE", "ZA",
];

/** A searchable country list, names in the current language. */
export function CountryPicker({ value, onChange, id }: { value?: string | null; onChange: (code: string) => void; id?: string }) {
  const t = useTranslations("book");
  const f = { locale: localeInfo[useLocale()].intl };
  const [open, setOpen] = useState(false);

  const countries = useMemo(() => {
    const names = new Intl.DisplayNames([f.locale], { type: "region" });
    const list = CODES.map((code) => ({ code, name: names.of(code) ?? code }));
    if (value && !CODES.includes(value)) list.push({ code: value, name: names.of(value) ?? value });
    return list.sort((a, b) => a.name.localeCompare(b.name, f.locale));
  }, [f.locale, value]);

  const selected = countries.find((c) => c.code === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button id={id} variant="outline" role="combobox" aria-expanded={open} className="w-full justify-between font-normal">
          {selected ? (
            <span className="flex items-center gap-2 truncate">
              <Flag code={selected.code} />
              {selected.name}
            </span>
          ) : (
            <span className="text-muted-foreground">{t("countryPlaceholder")}</span>
          )}
          <ChevronsUpDown className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-60 p-0" align="start">
        <Command>
          <CommandInput placeholder={t("countrySearch")} />
          <CommandList>
            <CommandEmpty>{t("countryNone")}</CommandEmpty>
            <CommandGroup>
              {countries.map((c) => (
                <CommandItem
                  key={c.code}
                  value={`${c.name} ${c.code}`}
                  onSelect={() => {
                    onChange(c.code);
                    setOpen(false);
                  }}
                >
                  <Flag code={c.code} />
                  {c.name}
                  <Check className={cn("ms-auto", c.code === value ? "opacity-100" : "opacity-0")} />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
