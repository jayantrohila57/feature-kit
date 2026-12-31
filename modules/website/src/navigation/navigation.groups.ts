import {
  AlignLeft,
  BookOpen,
  Bot,
  Box,
  Braces,
  CheckSquare,
  ChevronsUpDown,
  CircleDot,
  Component,
  Download,
  GitPullRequest,
  History,
  Layers,
  ListChecks,
  ListFilter,
  LoaderCircle,
  type LucideIcon,
  MousePointerClick,
  TextCursorInput,
  ToggleLeft,
} from "lucide-react";

/** Canonical public destinations exposed by the three grouped header sections. */
export type SiteNavigationEntry = {
  title: string;
  href: string;
  description: string;
  icon: LucideIcon;
};

export type SiteNavigationGroup = {
  title: string;
  links: readonly SiteNavigationEntry[];
};

export const siteNavigationGroups: Readonly<Record<string, readonly SiteNavigationGroup[]>> = {
  "/docs": [
    {
      title: "Getting started",
      links: [
        {
          title: "Introduction",
          href: "/docs",
          description: "What Feature Kit provides",
          icon: BookOpen,
        },
        {
          title: "Installation",
          href: "/docs/installation",
          description: "Set up your app or workspace",
          icon: Download,
        },
        {
          title: "AI agents",
          href: "/docs/ai-agents",
          description: "Set up a coding agent",
          icon: Bot,
        },
      ],
    },
    {
      title: "Resources",
      links: [
        {
          title: "Examples",
          href: "/docs/examples",
          description: "Try examples",
          icon: Braces,
        },
        {
          title: "Contributing",
          href: "/docs/contributing",
          description: "Improve code and documentation",
          icon: GitPullRequest,
        },
        {
          title: "Changelog",
          href: "/docs/changelog",
          description: "Review project updates",
          icon: History,
        },
      ],
    },
  ],
  "/components": [
    {
      title: "Field foundation",
      links: [
        {
          title: "All components",
          href: "/components",
          description: "Browse reusable UI primitives",
          icon: Component,
        },
        {
          title: "Field",
          href: "/components/field",
          description: "Labels, help and error text",
          icon: TextCursorInput,
        },
        {
          title: "Skeleton",
          href: "/components/skeleton",
          description: "Loading placeholders",
          icon: LoaderCircle,
        },
      ],
    },
    {
      title: "Inputs",
      links: [
        {
          title: "Input",
          href: "/components/input",
          description: "Single-line text values",
          icon: TextCursorInput,
        },
        {
          title: "Textarea",
          href: "/components/textarea",
          description: "Multiline text entry",
          icon: AlignLeft,
        },
      ],
    },
    {
      title: "Actions",
      links: [
        {
          title: "Button",
          href: "/components/button",
          description: "Run an action",
          icon: MousePointerClick,
        },
      ],
    },
    {
      title: "Choice controls",
      links: [
        {
          title: "Checkbox",
          href: "/components/checkbox",
          description: "Independent choices",
          icon: CheckSquare,
        },
        {
          title: "Switch",
          href: "/components/switch",
          description: "Turn a setting on or off",
          icon: ToggleLeft,
        },
        {
          title: "Radio group",
          href: "/components/radio-group",
          description: "Choose one option",
          icon: CircleDot,
        },
        {
          title: "Select",
          href: "/components/select",
          description: "Choose from a dropdown",
          icon: ChevronsUpDown,
        },
        {
          title: "Combobox",
          href: "/components/combobox",
          description: "Search and select options",
          icon: ListFilter,
        },
        {
          title: "Toggle group",
          href: "/components/toggle-group",
          description: "Select grouped toggle values",
          icon: ListChecks,
        },
      ],
    },
  ],
  "/kits": [
    {
      title: "Explore kits",
      links: [
        {
          title: "Kit catalog",
          href: "/kits",
          description: "Browse installable features",
          icon: Box,
        },
      ],
    },
    {
      title: "Field Kit",
      links: [
        {
          title: "Field Kit guide",
          href: "/kits/field-kit/guide",
          description: "Shared field management",
          icon: Layers,
        },
        {
          title: "Install Field Kit",
          href: "/kits/field-kit",
          description: "Install the kit",
          icon: Download,
        },
      ],
    },
    {
      title: "Form Kit",
      links: [
        {
          title: "Form Kit guide",
          href: "/kits/form-kit/guide",
          description: "Form state and validation",
          icon: ListChecks,
        },
        {
          title: "Install Form Kit",
          href: "/kits/form-kit",
          description: "Install the kit",
          icon: Download,
        },
      ],
    },
    {
      title: "Breadcrumbs Kit",
      links: [
        {
          title: "Breadcrumbs Kit guide",
          href: "/kits/breadcrumbs-kit/guide",
          description: "Reusable breadcrumbs kit",
          icon: Layers,
        },
        {
          title: "Install Breadcrumbs Kit",
          href: "/kits/breadcrumbs-kit",
          description: "Install the kit",
          icon: Download,
        },
      ],
    },
    {
      title: "Uploader Kit",
      links: [
        {
          title: "Uploader Kit guide",
          href: "/kits/uploader-kit/guide",
          description: "Persistent uploader layout",
          icon: Layers,
        },
        {
          title: "Install Uploader Kit",
          href: "/kits/uploader-kit",
          description: "Install the kit",
          icon: Download,
        },
      ],
    },
    {
      title: "Action Kit",
      links: [
        {
          title: "Action Kit guide",
          href: "/kits/action-kit/guide",
          description: "Reusable action kit",
          icon: Layers,
        },
        {
          title: "Install Action Kit",
          href: "/kits/action-kit",
          description: "Install the kit",
          icon: Download,
        },
      ],
    },
    {
      title: "Listing controls",
      links: [
        {
          title: "Filter Kit",
          href: "/kits/filter-kit/guide",
          description: "Field-powered filter toolbar",
          icon: ListFilter,
        },
        {
          title: "Pagination Kit",
          href: "/kits/pagination-kit/guide",
          description: "Server page controls",
          icon: ChevronsUpDown,
        },
        {
          title: "Listing Kit",
          href: "/kits/listing-kit/guide",
          description: "Compose result states and navigation",
          icon: Layers,
        },
      ],
    },
    {
      title: "Shell Kit",
      links: [
        {
          title: "Shell Kit guide",
          href: "/kits/shell-kit/guide",
          description: "Application layout and states",
          icon: Layers,
        },
        {
          title: "Install Shell Kit",
          href: "/kits/shell-kit",
          description: "Install the kit",
          icon: Download,
        },
      ],
    },
  ],
};
