"use client";

import { FieldKitProvider, type FieldKitTranslator } from "@features/field-kit";
import { FormKitProvider } from "@features/form-kit";
import { Button } from "@packages/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@packages/ui/components/dropdown-menu";
import { Languages } from "lucide-react";
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";

export type DocsLocale = "en-US" | "ur-PK";
type DocsDirection = "ltr" | "rtl";
export type DocsLocalizationSettings = {
  enabled: boolean;
  locale: DocsLocale;
  direction: DocsDirection;
};

const storageKey = "feature-kit:docs-localization:v1";
const defaults: DocsLocalizationSettings = {
  enabled: true,
  locale: "en-US",
  direction: "ltr",
};

const urduMessages: Readonly<Record<string, string>> = {
  "field.select.placeholder": "منتخب کریں…",
  "field.select.empty": "کوئی آپشن دستیاب نہیں۔",
  "field.searchable.placeholder": "آپشن تلاش کریں…",
  "field.searchable.multiPlaceholder": "تلاش کریں اور منتخب کریں…",
  "field.searchable.empty": "کوئی آپشن دستیاب نہیں۔",
  "field.searchable.noResults": "کوئی مماثل آپشن نہیں ملا۔",
  "field.searchable.noSelection": "کوئی آپشن منتخب نہیں کیا گیا۔",
  "field.searchable.create": "«{label}» بنائیں",
  "field.searchable.newChoice": "نیا آپشن",
  "field.searchable.clear": "صاف کریں",
  "field.searchable.clearAll": "سب صاف کریں",
  "field.searchable.remove": "{label} ہٹائیں",
  "field.group.required": "کم از کم ایک آپشن منتخب کریں۔",
  "field.dateRange.start": "شروع ہونے کی تاریخ",
  "field.dateRange.end": "ختم ہونے کی تاریخ",
  "field.quarter.year": "سال",
  "field.quarter.label": "سہ ماہی",
  "field.quarter.option": "سہ ماہی {quarter} · {start}–{end}",
  "field.loading": "لوڈ ہو رہا ہے…",
  "field.password.show": "پاس ورڈ دکھائیں",
  "field.password.hide": "پاس ورڈ چھپائیں",
  "form.submit": "جمع کریں",
  "form.submitting": "جمع ہو رہا ہے…",
  "form.reset": "دوبارہ ترتیب دیں",
  "form.error": "کچھ غلط ہو گیا۔ دوبارہ کوشش کریں۔",
};

// Explicit dictionary for application-owned demonstration copy only.
// Real kit caller labels are immutable unless the application opts into translation.
const urduDemoCopy: Readonly<Record<string, string>> = {
  "Display name": "ظاہری نام",
  "Email address": "ای میل پتہ",
  Password: "پاس ورڈ",
  "Practice password": "مشقی پاس ورڈ",
  "Example password": "مثالی پاس ورڈ",
  "Page slug": "صفحے کا سلگ",
  "Example path": "مثالی راستہ",
  "Test amount": "آزمائشی رقم",
  "Formatted amount": "ترتیب شدہ رقم",
  Accent: "نمایاں رنگ",
  Blue: "نیلا",
  Green: "سبز",
  Rose: "گلابی",
  "Group name": "گروپ کا نام",
  "Save groups": "گروپس محفوظ کریں",
  "Validate example": "مثال کی جانچ کریں",
  "Confirm password": "پاس ورڈ کی تصدیق کریں",
  "Sign in": "سائن ان کریں",
  "Create account": "اکاؤنٹ بنائیں",
  "Request password reset": "پاس ورڈ دوبارہ ترتیب دینے کی درخواست",
  "Account settings": "اکاؤنٹ کی ترتیبات",
  "Workspace setup": "ورک اسپیس کی ترتیب",
  "Workspace name": "ورک اسپیس کا نام",
  "Workspace slug": "ورک اسپیس کا سلگ",
  Description: "تفصیل",
  "Remember me": "مجھے یاد رکھیں",
  "Save changes": "تبدیلیاں محفوظ کریں",
  "Create workspace": "ورک اسپیس بنائیں",
  "Send reset link": "ری سیٹ لنک بھیجیں",
  "Enter a valid email address.": "درست ای میل پتہ درج کریں۔",
  "Enter your password.": "اپنا پاس ورڈ درج کریں۔",
  "Passwords must match.": "دونوں پاس ورڈ ایک جیسے ہونے چاہییں۔",
  Heading: "سرخی",
  "Display density": "ڈسپلے کی کثافت",
  Compact: "مختصر",
  Comfortable: "کشادہ",
  Notices: "اطلاعات",
  Updates: "اپ ڈیٹس",
  Tips: "مشورے",
  Reminders: "یاد دہانیاں",
  "View label": "ویو کا لیبل",
  "Display label": "ظاہری لیبل",
  "Text scale": "متن کا سائز",
  "Show hints": "اشارے دکھائیں",
  "Save preferences": "ترجیحات محفوظ کریں",
  Color: "رنگ",
  "Choose colors": "رنگ منتخب کریں",
  "Palette group": "رنگوں کا گروپ",
  Warm: "گرم رنگ",
  Cool: "ٹھنڈے رنگ",
  "High contrast": "زیادہ تضاد",
  "Color palette": "رنگوں کا پیلیٹ",
  "Select a color": "رنگ منتخب کریں",
  "Choose a color": "رنگ چنیں",
  "First name": "پہلا نام",
  "Last name": "آخری نام",
  Title: "عنوان",
  Amount: "رقم",
  Quantity: "مقدار",
  Enabled: "فعال",
  Disabled: "غیر فعال",
  "Read only": "صرف پڑھنے کے لیے",
  Start: "آغاز",
  End: "اختتام",
  Min: "کم از کم",
  Max: "زیادہ سے زیادہ",
  "Date range": "تاریخوں کی حد",
  Quarter: "سہ ماہی",
  Year: "سال",
  Month: "مہینہ",
  "Phone number": "فون نمبر",
  Website: "ویب سائٹ",
  Feedback: "رائے",
  Language: "زبان",
  "Preferred language": "ترجیحی زبان",
  Active: "فعال",
  Inactive: "غیر فعال",
  "Add one": "ایک اور شامل کریں",
  "Include archived items": "محفوظ شدہ آئٹمز شامل کریں",
  "Compact layout": "مختصر لے آؤٹ",
  "Choose size": "سائز منتخب کریں",
  Small: "چھوٹا",
  Medium: "درمیانہ",
  Large: "بڑا",
  "Reading density": "مطالعے کی کثافت",
  "Search colors…": "رنگ تلاش کریں…",
  "No matching colors.": "کوئی مماثل رنگ نہیں ملا۔",
  Grid: "گرڈ",
  Guides: "رہنما لکیریں",
  Labels: "لیبلز",
  "Example value": "مثالی قدر",
  "Loading field…": "فیلڈ لوڈ ہو رہی ہے…",
  "Field ready.": "فیلڈ تیار ہے۔",
  "Show loaded value": "لوڈ شدہ قدر دکھائیں",
  "Show loading state": "لوڈ ہونے کی حالت دکھائیں",
  Name: "نام",
  Email: "ای میل",
  Department: "شعبہ",
  Design: "ڈیزائن",
  Engineering: "انجینئرنگ",
  Search: "تلاش",
  "Search projects": "پروجیکٹس تلاش کریں",
  Status: "حالت",
  All: "سب",
  Open: "کھلا",
  Closed: "بند",
  "Only active projects": "صرف فعال پروجیکٹس",
  "Clear filters": "فلٹرز صاف کریں",
  Seats: "نشستیں",
  Notes: "نوٹس",
  Notifications: "اطلاعات",
  "Email notifications": "ای میل کی اطلاعات",
  "Receive updates": "اپ ڈیٹس وصول کریں",
  "Start date": "شروع ہونے کی تاریخ",
  "End date": "ختم ہونے کی تاریخ",
  "Opening time": "کھلنے کا وقت",
  "Scheduled meeting": "طے شدہ ملاقات",
  "Project name": "پروجیکٹ کا نام",
  "Save profile": "پروفائل محفوظ کریں",
  "Save project": "پروجیکٹ محفوظ کریں",
  "Saving…": "محفوظ ہو رہا ہے…",
  "Review invoice": "انوائس کا جائزہ لیں",
  "Review invitations": "دعوت ناموں کا جائزہ لیں",
  Reset: "دوبارہ ترتیب دیں",
  Submit: "جمع کریں",
  "Submitting…": "جمع ہو رہا ہے…",
  Clear: "صاف کریں",
  "Clear all": "سب صاف کریں",
  "Review this value.": "اس قدر کا جائزہ لیں۔",
  "Example amount": "مثالی رقم",
  "Practice code": "مشقی کوڈ",
  Intensity: "شدت",
  "Sample identifier": "نمونہ شناخت کنندہ",
};

function normalizeSettings(value: {
  enabled?: unknown;
  locale?: unknown;
}): DocsLocalizationSettings {
  // The earlier UI offered Arabic. Migrate that stored selection to the new RTL
  // Urdu demo rather than retaining an invisible language or stale direction.
  const locale =
    value.enabled !== false && (value.locale === "ur-PK" || value.locale === "ar-EG")
      ? "ur-PK"
      : "en-US";
  return {
    enabled: true,
    locale,
    direction: locale === "ur-PK" ? "rtl" : "ltr",
  };
}

function parseSettings(raw: string | null): DocsLocalizationSettings {
  if (!raw) return defaults;
  try {
    const value = JSON.parse(raw) as { enabled?: unknown; locale?: unknown } | null;
    if (!value || typeof value !== "object") return defaults;
    return normalizeSettings(value);
  } catch {
    return defaults;
  }
}

type DocsLocalizationContextValue = {
  settings: DocsLocalizationSettings;
  hydrated: boolean;
  update: (patch: Partial<DocsLocalizationSettings>) => void;
};
const DocsLocalizationContext = createContext<DocsLocalizationContextValue>({
  settings: defaults,
  hydrated: true,
  update: () => undefined,
});

export function DocsLocalizationProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(defaults);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    try {
      setSettings(parseSettings(window.localStorage.getItem(storageKey)));
    } catch {
      // Privacy restrictions may block localStorage: the controls remain session-local.
    }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(settings));
    } catch {
      // Do not block demo rendering when persistence is unavailable.
    }
  }, [hydrated, settings]);
  const value = useMemo(
    () => ({
      settings,
      hydrated,
      update: (patch: Partial<DocsLocalizationSettings>) =>
        setSettings((previous) => normalizeSettings({ ...previous, ...patch })),
    }),
    [hydrated, settings],
  );
  return (
    <DocsLocalizationContext.Provider value={value}>{children}</DocsLocalizationContext.Provider>
  );
}

export function useDocsLocalization() {
  return useContext(DocsLocalizationContext);
}

export function useDocsDemoText() {
  const { settings } = useDocsLocalization();
  return (fallback: string) =>
    settings.locale === "ur-PK"
      ? Object.hasOwn(urduDemoCopy, fallback)
        ? urduDemoCopy[fallback]
        : fallback
      : fallback;
}

export const translateUrdu: FieldKitTranslator = (key) => urduMessages[key];

/** Wrap only the live preview pane, so the source example and docs chrome remain readable. */
export function DocsPreviewLocalization({
  children,
  locale: override,
}: {
  children: ReactNode;
  locale?: DocsLocale;
}) {
  const context = useDocsLocalization();
  const settings = override
    ? normalizeSettings({ ...context.settings, enabled: true, locale: override })
    : context.settings;
  const { locale, direction: dir } = settings;
  const translate = locale === "ur-PK" ? translateUrdu : undefined;
  const translateCopy = translate ? (copy: string) => urduDemoCopy[copy] : undefined;
  return (
    <FieldKitProvider locale={locale} dir={dir} translate={translate} translateCopy={translateCopy}>
      <FormKitProvider
        locale={locale}
        dir={dir}
        translate={translate}
        translateCopy={translateCopy}
      >
        <div
          lang={locale}
          dir={dir}
          className="min-w-0 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0"
        >
          <DocsLocalizationContext.Provider value={{ ...context, settings }}>
            {children}
          </DocsLocalizationContext.Provider>
        </div>
      </FormKitProvider>
    </FieldKitProvider>
  );
}

export function DocsLocalizationSettingsFields({
  locale: override,
  onLocaleChange,
}: {
  locale?: DocsLocale;
  onLocaleChange?: (locale: DocsLocale) => void;
} = {}) {
  const { settings, hydrated, update } = useDocsLocalization();
  const locale = override ?? settings.locale;
  const language = locale === "ur-PK" ? "Urdu" : "English";
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={`Example language: ${language}`}
            title={`Example language: ${language}`}
            disabled={!hydrated}
            className="size-8 shrink-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          />
        }
      >
        <Languages aria-hidden className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent layered align="end" className="w-36 min-w-32 max-w-[calc(100vw-1rem)]">
        <DropdownMenuRadioGroup
          aria-label="Example language"
          value={locale}
          onValueChange={(selection) => {
            if (selection === "en-US" || selection === "ur-PK") {
              if (onLocaleChange) onLocaleChange(selection);
              else update({ locale: selection, enabled: true });
            }
          }}
        >
          <DropdownMenuRadioItem value="en-US" className="min-h-10">
            English
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="ur-PK" className="min-h-10">
            Urdu
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
