"use client";

import { FieldKitProvider, type FieldKitTranslator } from "@features/field-kit";
import { FormKitProvider } from "@features/form-kit";
import { Button } from "@packages/ui/components/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@packages/ui/components/popover";
import { cn } from "@packages/ui/lib/utils";
import { Languages, RotateCcw } from "lucide-react";
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";

type DocsLocale = "en-US" | "ar-EG";
type DocsDirection = "inherit" | "ltr" | "rtl";
export type DocsLocalizationSettings = {
  enabled: boolean;
  locale: DocsLocale;
  direction: DocsDirection;
};

const storageKey = "feature-kit:docs-localization:v1";
const defaults: DocsLocalizationSettings = {
  enabled: false,
  locale: "en-US",
  direction: "inherit",
};

const arabicMessages: Readonly<Record<string, string>> = {
  "field.select.placeholder": "اختر…",
  "field.select.empty": "لا توجد خيارات.",
  "field.searchable.placeholder": "ابحث عن خيار…",
  "field.searchable.multiPlaceholder": "ابحث واختر…",
  "field.searchable.empty": "لا توجد خيارات.",
  "field.searchable.noResults": "لا توجد نتائج مطابقة.",
  "field.searchable.noSelection": "لم تُحدَّد خيارات.",
  "field.searchable.create": "أنشئ «{label}»",
  "field.searchable.newChoice": "خيار جديد",
  "field.searchable.clear": "مسح",
  "field.searchable.clearAll": "مسح الكل",
  "field.searchable.remove": "إزالة {label}",
  "field.group.required": "اختر خيارًا واحدًا على الأقل.",
  "field.dateRange.start": "تاريخ البدء",
  "field.dateRange.end": "تاريخ الانتهاء",
  "field.quarter.year": "السنة",
  "field.quarter.label": "الربع",
  "field.quarter.option": "الربع {quarter} · {start}–{end}",
  "field.loading": "جارٍ التحميل…",
  "field.password.show": "إظهار كلمة المرور",
  "field.password.hide": "إخفاء كلمة المرور",
  "form.submit": "إرسال",
  "form.submitting": "جارٍ الإرسال…",
  "form.reset": "إعادة تعيين",
  "form.error": "حدث خطأ. حاول مرة أخرى.",
};

// Explicit dictionary for application-owned demonstration copy only.
// Real kit caller labels are immutable unless the application opts into translation.
const arabicDemoCopy: Readonly<Record<string, string>> = {
  "Display name": "اسم العرض",
  "Email address": "عنوان البريد الإلكتروني",
  Password: "كلمة المرور",
  "Practice password": "كلمة مرور تجريبية",
  "Example password": "كلمة مرور تجريبية",
  "Page slug": "معرّف الصفحة",
  "Example path": "مسار تجريبي",
  "Test amount": "مبلغ تجريبي",
  "Formatted amount": "المبلغ المنسق",
  Accent: "لون التمييز",
  Blue: "أزرق",
  Green: "أخضر",
  Rose: "وردي",
  "Group name": "اسم المجموعة",
  "Save groups": "حفظ المجموعات",
  "Validate example": "تحقق من المثال",
  "Confirm password": "تأكيد كلمة المرور",
  "Sign in": "تسجيل الدخول",
  "Create account": "إنشاء حساب",
  "Request password reset": "طلب إعادة تعيين كلمة المرور",
  "Account settings": "إعدادات الحساب",
  "Workspace setup": "إعداد مساحة العمل",
  "Workspace name": "اسم مساحة العمل",
  "Workspace slug": "معرّف مساحة العمل",
  Description: "الوصف",
  "Remember me": "تذكرني",
  "Save changes": "حفظ التغييرات",
  "Create workspace": "إنشاء مساحة العمل",
  "Send reset link": "إرسال رابط إعادة التعيين",
  "Enter a valid email address.": "أدخل عنوان بريد إلكتروني صالحًا.",
  "Enter your password.": "أدخل كلمة المرور.",
  "Passwords must match.": "يجب أن تتطابق كلمتا المرور.",
  Heading: "العنوان",
  "Display density": "كثافة العرض",
  Compact: "مدمج",
  Comfortable: "مريح",
  Notices: "الإشعارات",
  Updates: "التحديثات",
  Tips: "النصائح",
  Reminders: "التذكيرات",
  "View label": "تسمية العرض",
  "Display label": "تسمية العرض",
  "Text scale": "حجم النص",
  "Show hints": "عرض التلميحات",
  "Save preferences": "حفظ التفضيلات",
  Color: "اللون",
  "Choose colors": "اختر الألوان",
  "Palette group": "مجموعة الألوان",
  Warm: "دافئ",
  Cool: "بارد",
  "High contrast": "تباين عالٍ",
  "Color palette": "لوحة الألوان",
  "Select a color": "اختر لونًا",
  "Choose a color": "اختر لونًا",
  "First name": "الاسم الأول",
  "Last name": "اسم العائلة",
  Title: "العنوان",
  Amount: "المبلغ",
  Quantity: "الكمية",
  Enabled: "مفعّل",
  Disabled: "معطّل",
  "Read only": "للقراءة فقط",
  Start: "البداية",
  End: "النهاية",
  Min: "الحد الأدنى",
  Max: "الحد الأقصى",
  "Date range": "الفترة الزمنية",
  Quarter: "الربع",
  Year: "السنة",
  Month: "الشهر",
  "Phone number": "رقم الهاتف",
  Website: "الموقع الإلكتروني",
  Feedback: "الملاحظات",
  Language: "اللغة",
  "Preferred language": "اللغة المفضلة",
  Active: "نشط",
  Inactive: "غير نشط",
  "Add one": "أضف واحدًا",
  "Include archived items": "تضمين العناصر المؤرشفة",
  "Compact layout": "تخطيط مدمج",
  "Choose size": "اختر الحجم",
  Small: "صغير",
  Medium: "متوسط",
  Large: "كبير",
  "Reading density": "كثافة القراءة",
  "Search colors…": "ابحث عن الألوان…",
  "No matching colors.": "لا توجد ألوان مطابقة.",
  Grid: "شبكة",
  Guides: "أدلة",
  Labels: "تسميات",
  "Example value": "قيمة تجريبية",
  "Loading field…": "جارٍ تحميل الحقل…",
  "Field ready.": "الحقل جاهز.",
  "Show loaded value": "عرض القيمة المحمّلة",
  "Show loading state": "عرض حالة التحميل",
  Name: "الاسم",
  Email: "البريد الإلكتروني",
  Department: "القسم",
  Design: "التصميم",
  Engineering: "الهندسة",
  Search: "بحث",
  "Search projects": "ابحث عن المشاريع",
  Status: "الحالة",
  All: "الكل",
  Open: "مفتوح",
  Closed: "مغلق",
  "Only active projects": "المشاريع النشطة فقط",
  "Clear filters": "مسح عوامل التصفية",
  Seats: "المقاعد",
  Notes: "الملاحظات",
  Notifications: "الإشعارات",
  "Email notifications": "إشعارات البريد الإلكتروني",
  "Receive updates": "تلقي التحديثات",
  "Start date": "تاريخ البدء",
  "End date": "تاريخ الانتهاء",
  "Opening time": "وقت الافتتاح",
  "Scheduled meeting": "الاجتماع المجدول",
  "Project name": "اسم المشروع",
  "Save profile": "حفظ الملف الشخصي",
  "Save project": "حفظ المشروع",
  "Saving…": "جارٍ الحفظ…",
  "Review invoice": "مراجعة الفاتورة",
  "Review invitations": "مراجعة الدعوات",
  Reset: "إعادة تعيين",
  Submit: "إرسال",
  "Submitting…": "جارٍ الإرسال…",
  Clear: "مسح",
  "Clear all": "مسح الكل",
  "Review this value.": "راجع هذه القيمة.",
  "Example amount": "المبلغ",
  "Practice code": "رمز تجريبي",
  Intensity: "المستوى",
  "Sample identifier": "المعرّف التجريبي",
};

function parseSettings(raw: string | null): DocsLocalizationSettings {
  if (!raw) return defaults;
  try {
    const value = JSON.parse(raw) as Partial<DocsLocalizationSettings> | null;
    if (!value || typeof value !== "object") return defaults;
    return {
      enabled: value.enabled === true,
      locale: value.locale === "ar-EG" ? "ar-EG" : "en-US",
      direction:
        value.direction === "ltr" || value.direction === "rtl" ? value.direction : "inherit",
    };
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
        setSettings((previous) => ({ ...previous, ...patch })),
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
    settings.enabled && settings.locale === "ar-EG"
      ? Object.hasOwn(arabicDemoCopy, fallback)
        ? arabicDemoCopy[fallback]
        : fallback
      : fallback;
}

const translateArabic: FieldKitTranslator = (key) => arabicMessages[key];

/** Wrap only the live preview pane, so the source example and docs chrome remain readable. */
export function DocsPreviewLocalization({ children }: { children: ReactNode }) {
  const { settings } = useDocsLocalization();
  const dir =
    settings.direction === "inherit"
      ? settings.enabled && settings.locale === "ar-EG"
        ? "rtl"
        : undefined
      : settings.direction;
  const locale = settings.enabled ? settings.locale : undefined;
  const translate = settings.enabled && locale === "ar-EG" ? translateArabic : undefined;
  const translateCopy = translate ? (copy: string) => arabicDemoCopy[copy] : undefined;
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
          {children}
        </div>
      </FormKitProvider>
    </FieldKitProvider>
  );
}

export function DocsLocalizationControls() {
  const { settings, hydrated, update } = useDocsLocalization();
  const configured = settings.enabled || settings.direction !== "inherit";
  const language = settings.locale === "ar-EG" ? "Arabic" : "English";
  const direction =
    settings.direction === "inherit" ? "Auto direction" : settings.direction.toUpperCase();
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!hydrated}
            className={cn(
              "h-[var(--chrome-row-height)] shrink-0 rounded-none border-s border-border px-2 hover:bg-hover-surface sm:px-3",
              configured && "bg-primary/10 text-link",
            )}
            aria-label="Example localization"
            title={`Example localization · ${settings.enabled ? language : "Translation off"} · ${direction}`}
          />
        }
      >
        <Languages aria-hidden />
        <span className="hidden sm:inline">
          {settings.enabled
            ? settings.locale === "ar-EG"
              ? "AR"
              : "EN"
            : settings.direction === "inherit"
              ? "Locale"
              : direction}
        </span>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[min(17rem,calc(100vw-1rem))] gap-3 border border-border p-3"
        data-lenis-prevent
      >
        <PopoverHeader>
          <PopoverTitle>Example localization</PopoverTitle>
          <PopoverDescription>Applies to live examples throughout these docs.</PopoverDescription>
        </PopoverHeader>
        <fieldset aria-label="Example localization settings" className="grid gap-3">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <span className="font-medium">Translate examples</span>
            <Button
              type="button"
              variant={settings.enabled ? "secondary" : "outline"}
              size="sm"
              aria-label="Translate examples"
              aria-pressed={settings.enabled}
              onClick={() => update({ enabled: !settings.enabled })}
            >
              {settings.enabled ? "On" : "Off"}
            </Button>
          </div>
          <label className="grid min-w-0 gap-1 font-medium">
            Example language
            <select
              className="w-full min-w-0 rounded-md border border-input bg-background px-2 py-1.5 text-xs font-normal text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              value={settings.locale}
              onChange={(event) =>
                update({ locale: event.currentTarget.value === "ar-EG" ? "ar-EG" : "en-US" })
              }
            >
              <option value="en-US">English</option>
              <option value="ar-EG">Arabic</option>
            </select>
          </label>
          <label className="grid min-w-0 gap-1 font-medium">
            Example direction
            <select
              className="w-full min-w-0 rounded-md border border-input bg-background px-2 py-1.5 text-xs font-normal text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              value={settings.direction}
              onChange={(event) => {
                const next = event.currentTarget.value;
                update({ direction: next === "ltr" || next === "rtl" ? next : "inherit" });
              }}
            >
              <option value="inherit">Auto direction</option>
              <option value="ltr">LTR</option>
              <option value="rtl">RTL</option>
            </select>
          </label>
        </fieldset>
        <Button type="button" variant="outline" size="sm" onClick={() => update(defaults)}>
          <RotateCcw aria-hidden /> Reset to defaults
        </Button>
      </PopoverContent>
    </Popover>
  );
}
