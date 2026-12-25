"use client";

import {
  DateRangeField,
  DecimalField,
  FieldKit,
  FieldKitProvider,
  type FieldKitTranslator,
  QuarterField,
  RangeField,
  SearchableMultiSelectField,
  SelectField,
  TextField,
  useFieldKitLocalization,
} from "@features/field-kit";
import { FormKit, FormKitProvider } from "@features/form-kit";
import { Button } from "@packages/ui/components/button";
import { Input } from "@packages/ui/components/input";
import { useId, useState } from "react";
import { z } from "zod";
import { useDocsLocalization } from "../localization/docs-localization";
import { DocsPreview } from "./preview.panel";

type Language = "en-US" | "ar-EG";
type Direction = "ltr" | "rtl";

const dictionary: Readonly<Record<string, string>> = {
  "demo.choice": "الخيار",
  "demo.choices": "خيارات متعددة",
  "demo.mint": "نعناع",
  "demo.rose": "ورد",
  "demo.dates": "نطاق التاريخ",
  "demo.period": "الفترة",
  "demo.amount": "المبلغ",
  "demo.level": "المستوى",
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
  "form.submit": "إرسال",
  "form.submitting": "جارٍ الإرسال…",
  "form.reset": "إعادة تعيين",
  "form.error": "حدث خطأ. حاول مرة أخرى.",
};

const translateArabic: FieldKitTranslator = (key) => dictionary[key];

function usePreviewLocalization() {
  const { settings, update } = useDocsLocalization();
  const locale = settings.enabled ? settings.locale : "en-US";
  const dir =
    settings.direction === "inherit" ? (locale === "ar-EG" ? "rtl" : "ltr") : settings.direction;
  function selectLocale(value: Language) {
    update({ locale: value, enabled: true });
  }
  function setDir(value: Direction) {
    update({ direction: value });
  }
  return {
    locale,
    dir,
    selectLocale,
    setDir,
    translate: locale === "ar-EG" ? translateArabic : (_key: string, fallback: string) => fallback,
  };
}

function LanguageControls({
  locale,
  dir,
  selectLocale,
  setDir,
}: ReturnType<typeof usePreviewLocalization>) {
  return (
    <div className="mb-4 space-y-2" dir="ltr" lang="en">
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-1 text-xs font-medium">Language</legend>
        <Button
          type="button"
          variant={locale === "en-US" ? "secondary" : "outline"}
          aria-pressed={locale === "en-US"}
          onClick={() => selectLocale("en-US")}
        >
          English
        </Button>
        <Button
          type="button"
          variant={locale === "ar-EG" ? "secondary" : "outline"}
          aria-pressed={locale === "ar-EG"}
          onClick={() => selectLocale("ar-EG")}
        >
          Arabic
        </Button>
      </fieldset>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-1 text-xs font-medium">Direction</legend>
        <Button
          type="button"
          variant={dir === "ltr" ? "secondary" : "outline"}
          aria-pressed={dir === "ltr"}
          onClick={() => setDir("ltr")}
        >
          LTR
        </Button>
        <Button
          type="button"
          variant={dir === "rtl" ? "secondary" : "outline"}
          aria-pressed={dir === "rtl"}
          onClick={() => setDir("rtl")}
        >
          RTL
        </Button>
      </fieldset>
    </div>
  );
}

function LocalizedFields() {
  const { t } = useFieldKitLocalization();
  const [single, setSingle] = useState<string | null>(null);
  const [multiple, setMultiple] = useState(["mint"]);
  const [amount, setAmount] = useState("");
  const options = [
    { value: "mint", label: t("demo.mint", "Mint") },
    { value: "rose", label: t("demo.rose", "Rose") },
  ];
  return (
    <FieldKit>
      <TextField label="Caller text stays literal" defaultValue="Plain label" />
      <SelectField
        label={t("demo.choice", "Choice")}
        options={options}
        value={single}
        onValueChange={setSingle}
      />
      <SearchableMultiSelectField
        label={t("demo.choices", "Multiple choices")}
        options={options}
        value={multiple}
        onValueChange={setMultiple}
        allowCreate
      />
      <DateRangeField label={t("demo.dates", "Date range")} />
      <QuarterField label={t("demo.period", "Period")} />
      <DecimalField
        label={t("demo.amount", "Amount")}
        value={amount}
        onValueChange={setAmount}
        currency="USD"
      />
      <RangeField label={t("demo.level", "Level")} defaultValue={35} />
      <output
        lang="en"
        dir="ltr"
        className="rounded-md bg-secondary p-3 text-xs font-mono"
        aria-live="polite"
      >
        {JSON.stringify({ single, multiple, amount })}
      </output>
    </FieldKit>
  );
}

const fieldExample = `const arabic = {
  "demo.choice": "الخيار",
  "field.select.placeholder": "اختر…",
  "field.select.empty": "لا توجد خيارات.",
};
function Example() {
  const [rtl, setRtl] = useState(false);
  const translate = rtl ? (key) => arabic[key] : undefined;
  return (
    <FieldKitProvider dir={rtl ? "rtl" : "ltr"} locale={rtl ? "ar-EG" : "en-US"} translate={translate}>
      <FieldKit>
        <button type="button" onClick={() => setRtl((v) => !v)}>Switch</button>
        <TextField label="This label remains literal" />
        <SelectField label="Sample choice" options={[]} />
      </FieldKit>
    </FieldKitProvider>
  );
}`;

export function FieldLocalizationPreview() {
  const settings = usePreviewLocalization();
  return (
    <DocsPreview
      title="Switch Field Kit language and direction"
      code={fieldExample}
      registryItems={["field-kit"]}
      sourceHref="/examples/localization.tsx.txt"
    >
      <LanguageControls {...settings} />
      <FieldKitProvider locale={settings.locale} dir={settings.dir} translate={settings.translate}>
        <LocalizedFields />
      </FieldKitProvider>
    </DocsPreview>
  );
}

const schema = z.object({ name: z.string() });

function LocalizedForm({
  locale,
  dir,
  translate,
}: Pick<ReturnType<typeof usePreviewLocalization>, "locale" | "dir" | "translate">) {
  const inputId = useId();
  return (
    <FormKitProvider locale={locale} dir={dir} translate={translate}>
      <FormKit
        schema={schema}
        defaultValues={{ name: "" }}
        onSubmit={async () => {
          await new Promise((resolve) => setTimeout(resolve, 600));
          throw new Error("The local preview intentionally fails.");
        }}
        className="space-y-4"
      >
        {({ register, formState }) => (
          <>
            <div className="space-y-1">
              <label htmlFor={inputId} className="text-sm font-medium">
                {locale === "ar-EG" ? "الاسم" : "Name"}
              </label>
              <Input id={inputId} {...register("name")} disabled={formState.isSubmitting} />
            </div>
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
              <FormKit.Reset />
              <FormKit.Submit />
            </FormKit.Actions>
          </>
        )}
      </FormKit>
    </FormKitProvider>
  );
}

const formExample = `<FormKit
  schema={schema}
  defaultValues={{ name: "" }}
  localization={{
    locale: "ar-EG",
    dir: "rtl",
    translate: (key) => ({
      "form.submit": "إرسال",
      "form.submitting": "جارٍ الإرسال…",
      "form.reset": "إعادة تعيين",
      "form.error": "حدث خطأ. حاول مرة أخرى.",
    }[key]),
  }}
  onSubmit={save}
>
  {({ register }) => (
    <>
      <label htmlFor="name">الاسم</label>
      <Input id="name" {...register("name")} />
      <FormKit.Actions>
        <FormKit.Reset />
        <FormKit.Submit />
      </FormKit.Actions>
    </>
  )}
</FormKit>`;

export function FormLocalizationPreview() {
  const settings = usePreviewLocalization();
  return (
    <DocsPreview
      title="Localized default form actions and failure"
      code={formExample}
      registryItems={["form-kit"]}
      sourceHref="/examples/localization.tsx.txt"
    >
      <LanguageControls {...settings} />
      <p className="mb-3 text-xs text-muted-foreground">
        Submitting deliberately fails in this local example. Switch language during or after the
        error to see translated fallback text; no service is contacted.
      </p>
      <LocalizedForm locale={settings.locale} dir={settings.dir} translate={settings.translate} />
    </DocsPreview>
  );
}
