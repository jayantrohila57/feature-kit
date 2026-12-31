import {
  type FieldPluginCategory,
  fieldPluginSlug,
  getFieldPluginCategory,
  getRegisteredItems,
  isFieldPlugin,
} from "@modules/registry";
import {
  LayeredSurface,
  layeredSurfaceBody,
  layeredSurfaceHeader,
  layeredSurfaceInner,
  RegistryCards,
} from "@modules/website/catalog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@packages/ui/components/table";
import { cn } from "@packages/ui/lib/utils";
import { ArrowUpRight } from "lucide-react";
import type { MDXComponents } from "mdx/types";
import { Children, type ComponentProps, cloneElement, isValidElement, type ReactNode } from "react";
import { CodeViewer } from "../code/index";
import { toPublicDocumentationPath, toSourceDocumentationPath } from "../content/content.routes";
import { InstallPanel } from "../install/index";
import { DocsPreview } from "../preview/index";
import { ChoiceCardsPreview } from "../preview/preview.choice-cards";
import { ComponentPreview } from "../preview/preview.components";
import { FieldConfigPreview } from "../preview/preview.field-config";
import { FieldFormPreview } from "../preview/preview.field-form";
import { BasicFieldPreview, FieldGroupPreview } from "../preview/preview.field-kit";
import { FormAsyncValidationPreview } from "../preview/preview.form-async-validation";
import { FormConditionalPreview } from "../preview/preview.form-conditional";
import { FormConfigPreview } from "../preview/preview.form-config";
import { FormDependentOptionsPreview } from "../preview/preview.form-dependent-options";
import { FormEditPreview } from "../preview/preview.form-edit";
import { FormFieldPreview } from "../preview/preview.form-fields";
import { FormKitPreview, FormRecoveryPreview } from "../preview/preview.form-kit";
import { FormLayoutPreview } from "../preview/preview.form-layout";
import { FormNestedCollectionsPreview } from "../preview/preview.form-nested-collections";
import { FormOptionalPluginsPreview } from "../preview/preview.form-optional-plugins";
import { FormRepeatablePreview } from "../preview/preview.form-repeatable";
import { FormStepsPreview } from "../preview/preview.form-steps";
import {
  CodeFieldPreview,
  DecimalFieldPreview,
  RangeFieldPreview,
  TextTransformPreview,
} from "../preview/preview.input-fields";
import { ListingKitsPreview } from "../preview/preview.listing-kits";
import { FieldLocalizationPreview, FormLocalizationPreview } from "../preview/preview.localization";
import { ActionKitPreview, BreadcrumbsKitPreview } from "../preview/preview.new-kits";
import {
  ColorPaletteFieldPreview,
  CurrencyFieldPreview,
} from "../preview/preview.optional-field-plugins";
import { PasswordFieldPreview, SlugFieldPreview } from "../preview/preview.password-slug";
import { PeriodFieldPreview } from "../preview/preview.period-fields";
import { SelectionFieldPreview } from "../preview/preview.selection-fields";
import { ShellKitPreview } from "../preview/preview.shell-kit";
import { TextVariantsPreview } from "../preview/preview.text-variants";
import { UploaderKitPreview } from "../preview/preview.uploader-kit";
import { DocsCallout } from "./mdx.callout";
import { DocsLinkCard, DocsLinkCards } from "./mdx.cards";
import { Step, Steps } from "./mdx.steps";

export function MdxLink({ href, className, children, target, rel, ...props }: ComponentProps<"a">) {
  const external = Boolean(href && /^https?:\/\//i.test(href));
  const newTab = external || target === "_blank";
  return (
    <a
      href={href ? toPublicDocumentationPath(href) : href}
      className={cn(
        "font-medium text-link underline underline-offset-4 hover:bg-hover-surface hover:decoration-link",
        className,
      )}
      {...props}
      target={newTab ? "_blank" : target}
      rel={newTab ? "noreferrer" : rel}
    >
      {children}
      {newTab && (
        <>
          <ArrowUpRight aria-hidden className="ms-0.5 inline-block size-3 align-baseline" />
          <span className="sr-only"> (opens in a new tab)</span>
        </>
      )}
    </a>
  );
}

type HeadingAliases = Readonly<Record<string, readonly string[]>>;

function heading(
  Tag: "h1" | "h2" | "h3" | "h4" | "h5" | "h6",
  classes: string,
  aliases?: HeadingAliases,
) {
  return function Heading({ className, id, children, ...props }: ComponentProps<"h2">) {
    return (
      <>
        {id
          ? aliases?.[id]?.map((alias) => (
              <span
                key={alias}
                id={alias}
                data-doc-anchor-target={id}
                aria-hidden
                className="block h-0 w-0"
              />
            ))
          : null}
        <Tag
          id={id}
          tabIndex={id ? -1 : undefined}
          className={cn("group font-semibold tracking-tight", classes, className)}
          {...props}
        >
          {children}
          {id && (
            <a
              href={`#${id}`}
              aria-label="Link to heading"
              className="ms-2 text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
            >
              #
            </a>
          )}
        </Tag>
      </>
    );
  };
}

/** Existing inbound links are kept as invisible aliases, never as duplicate TOC headings. */
export function getDocHeadingAliases(pathname: string): HeadingAliases | undefined {
  pathname = toSourceDocumentationPath(pathname);
  if (pathname === "/docs/kits/field-kit") {
    return {
      "field-plugins": ["searchable-selection", "dates-and-periods", "optional-specialist-fields"],
    };
  }
  if (pathname === "/docs/kits/form-kit/field-binding") {
    return {
      "bind-a-controlled-input": [
        "shared-field-plugins",
        "available-controls",
        "underlying-field-kit-plugins",
      ],
    };
  }
  if (pathname === "/docs/plugins") {
    return { "text-and-identifiers": ["compare-the-controls", "try-a-plugin"] };
  }
  if (pathname === "/docs/kits/form-kit/localization") {
    return { "try-english-and-urdu": ["try-english-and-arabic"] };
  }
  if (pathname === "/docs/plugins/searchable-select" || pathname === "/docs/plugins/toggle-group") {
    return {
      "single-value-contract": ["value-contract"],
      "multiple-value-contract": ["value-contract-1"],
    };
  }
  if (/^\/docs\/plugins\/(password|slug)$/.test(pathname)) {
    return { "api-reference": ["api"] };
  }
  if (
    /^\/docs\/components\/(button|checkbox|combobox|field|input|radio-group|select|skeleton|switch|textarea|toggle-group)$/.test(
      pathname,
    )
  ) {
    return { "api-reference": ["api-and-integration"] };
  }
  return undefined;
}

function elementChildren(node: ReactNode): ReactNode[] {
  return isValidElement<{ children?: ReactNode }>(node)
    ? Children.toArray(node.props.children)
    : [];
}

function textContent(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  return elementChildren(node).map(textContent).join("");
}

/** Documentation tables have author-provided column headings, so compact screens
 * can show each record vertically without losing its field labels. */
function DocsTable({ children, className, ...props }: ComponentProps<"table">) {
  const parts = Children.toArray(children);
  const headerRow = elementChildren(parts[0])[0];
  const labels = elementChildren(headerRow).map(textContent);
  const stacked = labels.length > 2;
  const pluginCatalog =
    labels.length === 3 && labels[0] === "Plugin" && labels[1] === "Editable type";
  const api =
    /^(?:Prop|Prop or contract)$/i.test(labels[0] ?? "") &&
    /^(?:Type|Type or value|Type \/ meaning)$/i.test(labels[1] ?? "");
  const sections =
    stacked || api
      ? parts.map((part, index) => {
          if (!isValidElement<{ children?: ReactNode }>(part) || index === 0) return part;
          return cloneElement(part, {
            children: elementChildren(part).map((row) => {
              if (!isValidElement<{ children?: ReactNode }>(row)) return row;
              return cloneElement(row, {
                children: elementChildren(row).map((cell, column) => {
                  if (!isValidElement<{ children?: ReactNode; "data-column-label"?: string }>(cell))
                    return cell;
                  if (api && column === 0) {
                    return (
                      <TableHead
                        key={cell.key}
                        role="rowheader"
                        scope="row"
                        className="h-auto whitespace-normal break-words px-2 py-2 text-start align-top font-normal"
                      >
                        <span className="min-w-0">{cell.props.children}</span>
                      </TableHead>
                    );
                  }
                  return stacked
                    ? cloneElement(cell, {
                        "data-column-label": labels[column] ?? "",
                        children: <span className="min-w-0">{cell.props.children}</span>,
                      })
                    : cell;
                }),
              });
            }),
          });
        })
      : children;
  return (
    <LayeredSurface>
      <div
        className={cn(
          layeredSurfaceInner,
          layeredSurfaceBody,
          "supports-[animation-timeline:scroll()]:[&>[data-slot=table-container]]:scroll-fade-x [&>[data-slot=table-container]]:scroll-fade-3 [&>[data-slot=table-container]]:[--scroll-fade-reveal:32px] [&>[data-slot=table-container]:focus-within]:scroll-fade-none forced-colors:[&>[data-slot=table-container]]:scroll-fade-none",
        )}
        data-slot="docs-table-card"
      >
        <Table
          {...props}
          role="table"
          className={cn(
            "docs-table",
            stacked && "docs-table-stacked",
            api && "docs-table-api",
            pluginCatalog && "docs-table-plugin-catalog",
            className,
          )}
        >
          {sections}
        </Table>
      </div>
    </LayeredSurface>
  );
}

function PluginCatalog({ category }: { category: FieldPluginCategory }) {
  const plugins = getRegisteredItems().filter(
    (item) =>
      isFieldPlugin(item) &&
      item.meta?.featureKit?.layout === "single" &&
      getFieldPluginCategory(item) === category,
  );
  return (
    <RegistryCards
      names={plugins.map((item) => item.name)}
      hrefByName={Object.fromEntries(
        plugins.map((item) => [item.name, `/plugins/${fieldPluginSlug(item)}`]),
      )}
    />
  );
}

function DocsRegistryCards({ hrefByName, ...props }: ComponentProps<typeof RegistryCards>) {
  return (
    <RegistryCards
      {...props}
      {...(hrefByName && {
        hrefByName: Object.fromEntries(
          Object.entries(hrefByName).map(([name, href]) => [name, toPublicDocumentationPath(href)]),
        ),
      })}
    />
  );
}

export function getMDXComponents(components?: MDXComponents, headingAliases?: HeadingAliases) {
  return {
    h1: heading("h1", "mt-8 mb-4 text-3xl", headingAliases),
    h2: heading("h2", "mt-8 mb-3 text-2xl", headingAliases),
    h3: heading("h3", "mt-6 mb-2 text-xl", headingAliases),
    h4: heading("h4", "mt-5 mb-2 text-lg", headingAliases),
    h5: heading("h5", "mt-4 mb-2 text-base", headingAliases),
    h6: heading("h6", "mt-4 mb-2 text-sm", headingAliases),
    p: ({ className, children, ...props }: ComponentProps<"p">) => {
      const parts = Children.toArray(children);
      const isJumpLinks = textContent(parts[0]).trim() === "Jump to:";
      return isJumpLinks ? (
        <p
          data-docs-jump-links
          className={cn(
            "my-3 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-sm leading-normal",
            className,
          )}
          {...props}
        >
          {parts.filter((part) => typeof part !== "string" || !/^[\s·]+$/.test(part))}
        </p>
      ) : (
        <p className={cn("my-4 text-base leading-relaxed text-foreground", className)} {...props}>
          {children}
        </p>
      );
    },
    a: MdxLink,
    ul: ({ className, ...props }: ComponentProps<"ul">) => (
      <ul className={cn("my-4 ms-6 list-disc space-y-1", className)} {...props} />
    ),
    ol: ({ className, ...props }: ComponentProps<"ol">) => (
      <ol className={cn("my-4 ms-6 list-decimal space-y-1", className)} {...props} />
    ),
    li: ({ className, ...props }: ComponentProps<"li">) => (
      <li className={cn("ps-1 leading-relaxed", className)} {...props} />
    ),
    blockquote: ({ className, ...props }: ComponentProps<"blockquote">) => (
      <blockquote
        className={cn("my-5 border-s-2 ps-4 text-muted-foreground", className)}
        {...props}
      />
    ),
    hr: (props: ComponentProps<"hr">) => <hr className="my-8 border-border" {...props} />,
    code: ({ className, ...props }: ComponentProps<"code">) => (
      <code
        className={cn("rounded-sm bg-secondary px-1.5 py-0.5 font-mono text-sm", className)}
        {...props}
      />
    ),
    pre: CodeViewer,
    table: DocsTable,
    thead: ({ className, ...props }: ComponentProps<"thead">) => (
      <TableHeader
        role="rowgroup"
        className={cn(layeredSurfaceHeader, "text-foreground", className)}
        {...props}
      />
    ),
    tbody: (props: ComponentProps<"tbody">) => <TableBody role="rowgroup" {...props} />,
    tr: (props: ComponentProps<"tr">) => <TableRow role="row" {...props} />,
    th: ({ className, ...props }: ComponentProps<"th">) => (
      <TableHead
        role="columnheader"
        scope="col"
        className={cn("h-auto whitespace-normal px-2 py-2", className)}
        {...props}
      />
    ),
    td: ({ className, ...props }: ComponentProps<"td">) => (
      <TableCell
        role="cell"
        className={cn("whitespace-normal break-words px-2 py-2 align-top", className)}
        {...props}
      />
    ),
    img: ({ className, alt = "", ...props }: ComponentProps<"img">) => {
      return (
        // biome-ignore lint/performance/noImgElement: Authored MDX images may not supply intrinsic dimensions.
        <img alt={alt} className={cn("my-5 max-w-full rounded-md border", className)} {...props} />
      );
    },
    DocsCallout,
    DocsLinkCard,
    DocsLinkCards,
    Step,
    Steps,
    InstallPanel,
    DocsPreview,
    PluginCatalog,
    RegistryCards: DocsRegistryCards,
    BasicFieldPreview,
    TextVariantsPreview,
    FieldGroupPreview,
    FieldFormPreview,
    PasswordFieldPreview,
    SlugFieldPreview,
    CurrencyFieldPreview,
    ColorPaletteFieldPreview,
    FormFieldPreview,
    FormKitPreview,
    FormRecoveryPreview,
    FormConditionalPreview,
    FormEditPreview,
    FormOptionalPluginsPreview,
    FormNestedCollectionsPreview,
    FormRepeatablePreview,
    FormDependentOptionsPreview,
    FormStepsPreview,
    FormAsyncValidationPreview,
    PeriodFieldPreview,
    ShellKitPreview,
    UploaderKitPreview,
    ActionKitPreview,
    BreadcrumbsKitPreview,
    ListingKitsPreview,
    SelectionFieldPreview,
    DecimalFieldPreview,
    CodeFieldPreview,
    RangeFieldPreview,
    TextTransformPreview,
    ChoiceCardsPreview,
    ComponentPreview,
    FieldConfigPreview,
    FormConfigPreview,
    FormLayoutPreview,
    FieldLocalizationPreview,
    FormLocalizationPreview,
    ...components,
  } satisfies MDXComponents;
}
export const useMDXComponents = getMDXComponents;
declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
