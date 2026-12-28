"use client";

import {
  FieldKit,
  FieldKitProvider,
  type FieldKitTranslator,
  useFieldKitLocalization,
} from "@features/field-kit";
import { FormKit, FormKitProvider } from "@features/form-kit";
import {
  DateRangeField,
  DecimalField,
  QuarterField,
  RangeField,
  SearchableMultiSelectField,
  SelectField,
  TextField,
} from "@features/plugins";
import { Input } from "@packages/ui/components/input";
import { useId, useState } from "react";
import { z } from "zod";
import { translateUrdu, useDocsLocalization } from "../localization/docs-localization";
import { PreviewFormContent, PreviewFormFooter } from "./preview.form-card";
import { DocsPreview } from "./preview.panel";

const demoUrdu: Readonly<Record<string, string>> = {
  "demo.choice": "آپشن",
  "demo.choices": "متعدد آپشنز",
  "demo.mint": "پودینہ",
  "demo.rose": "گلاب",
  "demo.dates": "تاریخوں کی حد",
  "demo.period": "مدت",
  "demo.amount": "رقم",
  "demo.level": "سطح",
};

const translatePreviewUrdu: FieldKitTranslator = (key, fallback, values) =>
  demoUrdu[key] ?? translateUrdu(key, fallback, values);

function usePreviewLocalization() {
  const { settings } = useDocsLocalization();
  const { locale } = settings;
  const dir = locale === "ur-PK" ? ("rtl" as const) : ("ltr" as const);
  return {
    locale,
    dir,
    translate:
      locale === "ur-PK" ? translatePreviewUrdu : (_key: string, fallback: string) => fallback,
  };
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
        className="break-all rounded-md bg-secondary p-3 text-xs font-mono"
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
      mobileFirst
      title="Switch Field Kit language and direction"
      code={fieldExample}
      registryItems={["field-kit"]}
      sourceHref="/examples/localization.tsx.txt"
    >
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
        className="space-y-4 [&>[data-slot=form-kit-error]]:mx-(--card-spacing)"
      >
        {({ register, formState }) => (
          <>
            <PreviewFormContent>
              <div className="space-y-1">
                <label htmlFor={inputId} className="text-sm font-medium">
                  {locale === "ur-PK" ? "نام" : "Name"}
                </label>
                <Input id={inputId} {...register("name")} disabled={formState.isSubmitting} />
              </div>
            </PreviewFormContent>
            <PreviewFormFooter className="flex flex-wrap justify-end gap-2">
              <FormKit.Reset />
              <FormKit.Submit />
            </PreviewFormFooter>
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
      contentLayout="form"
      title="Localized default form actions and failure"
      code={formExample}
      registryItems={["form-kit"]}
      sourceHref="/examples/localization.tsx.txt"
    >
      <PreviewFormContent>
        <p className="mb-3 text-xs text-muted-foreground">
          Submitting deliberately fails in this local example. Switch language during or after the
          error to see translated fallback text; no service is contacted.
        </p>
      </PreviewFormContent>
      <LocalizedForm locale={settings.locale} dir={settings.dir} translate={settings.translate} />
    </DocsPreview>
  );
}
