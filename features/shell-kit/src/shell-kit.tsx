"use client";

import { PanelLeftIcon } from "lucide-react";
import {
  type ComponentProps,
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";

import { ShellList } from "./shell-list";

type ShellContext = {
  compact: boolean;
  open: boolean;
  mobileOpen: boolean;
  sidebarId: string;
  setOpen: (open: boolean) => void;
  closeMobile: () => void;
};

const Context = createContext<ShellContext | null>(null);

export function useShellKit() {
  const context = useContext(Context);
  if (!context) throw new Error("Shell Kit components must be inside ShellKit.Provider.");
  return context;
}

const classes = (...values: (string | undefined | false)[]) => values.filter(Boolean).join(" ");

export type ShellProviderProps = Omit<ComponentProps<"div">, "children"> & {
  children: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Width of the shell, not the entire browser. Useful when embedding the shell. */
  compactAt?: number;
  sidebarWidth?: string;
};

export function ShellProvider({
  children,
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  compactAt = 768,
  sidebarWidth = "14rem",
  className,
  style,
  ...props
}: ShellProviderProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [compact, setCompact] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const sidebarId = useId();
  const open = controlledOpen ?? uncontrolledOpen;

  // Observe the host itself so the same shell works in a full application or a preview.
  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const measure = () => {
      const next = element.getBoundingClientRect().width < compactAt;
      setCompact(next);
      if (!next) setMobileOpen(false);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [compactAt]);

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  const value = {
    compact,
    open,
    mobileOpen,
    sidebarId,
    setOpen,
    closeMobile: () => setMobileOpen(false),
  };
  return (
    <Context.Provider value={value}>
      <Sheet open={compact && mobileOpen} onOpenChange={setMobileOpen}>
        <div
          {...props}
          ref={root}
          data-slot="shell"
          data-compact={compact}
          className={classes(
            "flex min-w-0 w-full items-stretch bg-background text-foreground",
            className,
          )}
          style={
            {
              "--shell-sidebar-width": sidebarWidth,
              minHeight: "100svh",
              ...style,
            } as CSSProperties
          }
        >
          {children}
        </div>
      </Sheet>
    </Context.Provider>
  );
}

export type ShellSidebarProps = {
  label?: string;
  description?: string;
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function ShellSidebar({
  label = "Navigation",
  description = "Application navigation",
  header,
  footer,
  children,
  className,
}: ShellSidebarProps) {
  const { compact, open, sidebarId } = useShellKit();
  const content = (
    <>
      {header && (
        <div data-slot="shell-sidebar-header" className="shrink-0 px-3 py-2">
          {header}
        </div>
      )}
      <nav aria-label={label} className="flex min-h-0 flex-1 flex-col gap-1 overflow-auto p-2">
        {children}
      </nav>
      {footer && (
        <div data-slot="shell-sidebar-footer" className="shrink-0 border-t px-3 py-2">
          {footer}
        </div>
      )}
    </>
  );
  if (compact) {
    return (
      <SheetContent
        side="left"
        id={sidebarId}
        className={classes("bg-sidebar text-sidebar-foreground", className)}
      >
        <SheetTitle className="sr-only">{label}</SheetTitle>
        <SheetDescription className="sr-only">{description}</SheetDescription>
        {content}
      </SheetContent>
    );
  }
  return (
    <aside
      id={sidebarId}
      hidden={!open}
      data-slot="shell-sidebar"
      className={classes(
        open
          ? "flex w-(--shell-sidebar-width) shrink-0 flex-col border-e bg-sidebar text-sidebar-foreground"
          : "hidden",
        className,
      )}
    >
      {content}
    </aside>
  );
}

export function ShellTrigger({
  label = "Toggle navigation",
  className,
}: {
  label?: string;
  className?: string;
}) {
  const { compact, open, mobileOpen, sidebarId, setOpen } = useShellKit();
  const icon = <PanelLeftIcon aria-hidden className="size-4 rtl:rotate-180" />;
  if (compact) {
    return (
      <SheetTrigger
        render={<Button type="button" variant="ghost" size="icon-sm" className={className} />}
        aria-label={label}
        aria-expanded={mobileOpen}
        aria-controls={sidebarId}
      >
        {icon}
      </SheetTrigger>
    );
  }
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      className={className}
      aria-label={label}
      aria-expanded={open}
      aria-controls={sidebarId}
      onClick={() => setOpen(!open)}
    >
      {icon}
    </Button>
  );
}

export function ShellInset({
  as: Tag = "main",
  className,
  ...props
}: ComponentProps<"div"> & { as?: "main" | "div" }) {
  return (
    <Tag
      {...props}
      data-slot="shell-inset"
      className={classes("flex min-w-0 flex-1 flex-col bg-background", className)}
    />
  );
}

export type ShellHeaderProps = Omit<ComponentProps<"header">, "children" | "title"> & {
  title?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  showTrigger?: boolean;
  triggerLabel?: string;
};

export function ShellHeader({
  title,
  children,
  actions,
  showTrigger = true,
  triggerLabel,
  className,
  ...props
}: ShellHeaderProps) {
  return (
    <header
      {...props}
      data-slot="shell-header"
      className={classes(
        "flex min-h-11 shrink-0 flex-wrap items-center gap-2 border-b px-3 py-2",
        className,
      )}
    >
      {showTrigger && (
        <ShellTrigger {...(triggerLabel !== undefined ? { label: triggerLabel } : {})} />
      )}
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {title && <span className="truncate text-sm font-medium">{title}</span>}
        {children}
      </div>
      {actions && <div className="ms-auto flex shrink-0 items-center gap-1">{actions}</div>}
    </header>
  );
}

export function ShellSecondaryHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      data-slot="shell-secondary-header"
      className={classes(
        "flex min-h-10 shrink-0 flex-wrap items-center gap-2 border-b px-3 py-2",
        className,
      )}
    />
  );
}

export type ShellSectionProps = Omit<ComponentProps<"section">, "title"> & {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
};

export function ShellSection({
  title,
  description,
  actions,
  className,
  children,
  ...props
}: ShellSectionProps) {
  const headingId = useId();
  return (
    <section
      {...props}
      data-slot="shell-section"
      aria-labelledby={title ? headingId : props["aria-labelledby"]}
      className={classes("min-w-0 border-b px-4 py-4 last:border-b-0", className)}
    >
      {(title || description || actions) && (
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            {title && (
              <h2 id={headingId} className="text-sm font-semibold">
                {title}
              </h2>
            )}
            {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-1">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export type ShellState = "loading" | "error" | "empty" | "data";
export type ShellStateProps = ComponentProps<"div"> & {
  state: ShellState;
  loading?: ReactNode;
  error?: ReactNode;
  empty?: ReactNode;
};

/** Reserve the same content region across states. The caller can set the expected size. */
export function ShellSectionState({
  state,
  loading,
  error,
  empty,
  children,
  className,
  ...props
}: ShellStateProps) {
  return (
    <div
      {...props}
      data-slot="shell-section-state"
      data-state={state}
      aria-busy={state === "loading"}
      className={classes("min-h-32 min-w-0", className)}
    >
      {state === "loading" ? (
        <div role="status" aria-live="polite">
          {loading ?? (
            <>
              <span className="sr-only">Loading</span>
              <div className="space-y-2" aria-hidden>
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-4/5" />
              </div>
            </>
          )}
        </div>
      ) : state === "error" ? (
        <div role="alert">
          {error ?? <p className="text-sm text-destructive">Unable to load this content.</p>}
        </div>
      ) : state === "empty" ? (
        <div role="status">
          {empty ?? <p className="text-sm text-muted-foreground">Nothing to display.</p>}
        </div>
      ) : (
        children
      )}
    </div>
  );
}

export const ShellKit = {
  Provider: ShellProvider,
  List: ShellList,
  Sidebar: ShellSidebar,
  Trigger: ShellTrigger,
  Inset: ShellInset,
  Header: ShellHeader,
  SecondaryHeader: ShellSecondaryHeader,
  Section: ShellSection,
  State: ShellSectionState,
} as const;
