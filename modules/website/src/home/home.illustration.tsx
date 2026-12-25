import {
  AppWindow,
  ArrowRight,
  ArrowUp,
  Braces,
  Check,
  Code2,
  Database,
  FileCode2,
  FileText,
  Folder,
  Layers3,
  LayoutGrid,
  ListFilter,
  type LucideIcon,
  Package,
  Palette,
  PanelTop,
  SlidersHorizontal,
  Table2,
  Terminal,
  TextCursorInput,
  ToggleRight,
} from "lucide-react";
import type { ReactNode } from "react";
import { IllustrationFrame } from "./home.illustration-frame";

type Tone = "foreground" | "muted" | "accent";
function Label({
  x,
  y,
  children,
  size = 13,
  tone = "foreground",
  align = "start",
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  tone?: Tone;
  align?: "start" | "middle" | "end";
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      textAnchor={align}
      className={`hairline-text hairline-${tone} font-mono`}
      fill="currentColor"
      stroke="none"
    >
      {children}
    </text>
  );
}
function Icon({
  glyph: Glyph,
  x,
  y,
  size = 20,
  tone = "foreground",
}: {
  glyph: LucideIcon;
  x: number;
  y: number;
  size?: number;
  tone?: Tone;
}) {
  return (
    <Glyph
      x={x}
      y={y}
      size={size}
      strokeWidth={1.35}
      className={`hairline-icon hairline-${tone}`}
      aria-hidden
      focusable="false"
    />
  );
}
function Surface({
  x,
  y,
  w,
  h,
  selected = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  selected?: boolean;
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={4}
      className={selected ? "hairline-fill" : "hairline-surface"}
    />
  );
}
function Flow({ d, delay = 0 }: { d: string; delay?: number }) {
  return (
    <g style={{ "--flow-delay": `${delay}s` } as React.CSSProperties}>
      <path d={d} className="hairline-flow-track" />
      <path d={d} className="hairline-particle" />
    </g>
  );
}
function Diagram({
  id,
  title,
  caption,
  children,
}: {
  id: string;
  title: string;
  caption: string;
  children: ReactNode;
}) {
  return (
    <IllustrationFrame caption={caption}>
      <svg
        viewBox="0 0 720 480"
        role="img"
        aria-labelledby={id}
        className="hairline-art block w-full"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.9"
      >
        <title id={id}>{title}</title>
        {children}
      </svg>
    </IllustrationFrame>
  );
}
function BandHeading({
  x,
  y,
  glyph,
  number,
  label,
  description,
  active = false,
}: {
  x: number;
  y: number;
  glyph: LucideIcon;
  number: string;
  label: string;
  description: string;
  active?: boolean;
}) {
  return (
    <g>
      <Icon glyph={glyph} x={x} y={y} size={24} tone={active ? "accent" : "foreground"} />
      <Label x={x} y={y + 46} size={12} tone="muted">
        {number}
      </Label>
      <Label x={x} y={y + 65} size={14} tone={active ? "accent" : "foreground"}>
        {label}
      </Label>
      <Label x={x} y={y + 84} size={11} tone="muted">
        {description}
      </Label>
    </g>
  );
}

export function FeatureCompositionIllustration() {
  return (
    <Diagram
      id="composition-title"
      title="UI primitives combine into reusable features, which become part of your application."
      caption="COMPOSITION · FROM PRIMITIVES TO PRODUCT"
    >
      {/* Three independently composed, upright layers on a native 720 × 480 canvas. */}
      <Flow d="M36 394V250V100" />
      <Icon glyph={ArrowUp} x={28} y={72} size={16} tone="muted" />
      <g>
        <Surface x={65} y={20} w={490} h={125} />
        <path d="M65 48H555M150 48V145" />
        <Icon glyph={AppWindow} x={78} y={26} size={16} tone="foreground" />
        <Label x={104} y={38} size={11}>
          Application
        </Label>
        <Icon glyph={LayoutGrid} x={78} y={65} size={16} tone="muted" />
        <path d="M103 72H137M103 96H134M103 120H127" className="hairline-detail" />
        <Surface x={166} y={63} w={373} h={30} selected />
        <Label x={179} y={83} size={12}>
          Your dashboard
        </Label>
        <Surface x={166} y={105} w={178} h={26} />
        <Surface x={355} y={105} w={184} h={26} />
        <path d="M179 118H259M368 118H464" className="hairline-detail" />
      </g>
      <path d="M564 83H583" className="hairline-detail" />
      <BandHeading
        x={592}
        y={38}
        glyph={AppWindow}
        number="03"
        label="Application"
        description="Routes + screens"
      />
      <g>
        <Surface x={65} y={177} w={490} h={125} />
        <path d="M306 191V288" className="hairline-detail" />
        <Icon glyph={TextCursorInput} x={83} y={194} size={20} tone="accent" />
        <Label x={114} y={209} size={13} tone="accent">
          Form
        </Label>
        <Surface x={83} y={222} w={204} h={24} />
        <path d="M96 234H180" className="hairline-detail" />
        <Surface x={83} y={254} w={134} h={25} selected />
        <Label x={96} y={271} size={11}>
          Submit
        </Label>
        <Icon glyph={Table2} x={321} y={194} size={20} tone="accent" />
        <Label x={352} y={209} size={13} tone="accent">
          Data table
        </Label>
        <Surface x={321} y={222} w={216} h={57} />
        <path d="M321 241H537M321 260H537M394 222V279M464 222V279" className="hairline-detail" />
        <path d="M332 232H379M406 250H451M474 269H523" className="hairline-signal" />
      </g>
      <path d="M564 240H583" className="hairline-detail" />
      <BandHeading
        x={592}
        y={195}
        glyph={Layers3}
        number="02"
        label="Feature"
        description="Reusable logic"
        active
      />
      <g>
        <Surface x={65} y={334} w={490} h={125} />
        {(
          [
            { glyph: TextCursorInput, label: "Field" },
            { glyph: Check, label: "Checkbox" },
            { glyph: ToggleRight, label: "Switch" },
            { glyph: ListFilter, label: "Filter" },
          ] as const
        ).map((item, i) => {
          const base = 83 + i * 119;
          return (
            <g key={item.label}>
              <Surface x={base + 18} y={354} w={62} h={50} selected={i === 0} />
              <Icon
                glyph={item.glyph}
                x={base + 37}
                y={367}
                size={24}
                tone={i === 0 ? "accent" : "muted"}
              />
              <Label
                x={base + 49}
                y={428}
                align="middle"
                size={12}
                tone={i === 0 ? "accent" : "foreground"}
              >
                {item.label}
              </Label>
            </g>
          );
        })}
      </g>
      <path d="M564 397H583" className="hairline-detail" />
      <BandHeading
        x={592}
        y={352}
        glyph={PanelTop}
        number="01"
        label="Primitives"
        description="UI components"
      />
    </Diagram>
  );
}

export function OwnershipIllustration() {
  return (
    <Diagram
      id="ownership-title"
      title="Feature source integrates with your local UI, theme, data and business rules."
      caption="COMPOSE · DON'T REPLACE"
    >
      <Flow d="M360 106V168" />
      <Flow d="M112 244H239" delay={0.8} />
      <Flow d="M481 244H608" delay={1.6} />
      <Flow d="M360 320V369" delay={2.4} />
      <g>
        <Surface x={239} y={168} w={242} h={152} />
        <path d="M239 202H481" />
        <Icon glyph={Code2} x={253} y={177} size={17} tone="accent" />
        <Label x={282} y={191} size={13} tone="accent">
          Feature source
        </Label>
        <Surface x={255} y={218} w={76} h={76} selected />
        <Icon glyph={Braces} x={277} y={239} size={32} tone="accent" />
        <Label x={348} y={237} size={12}>
          Logic
        </Label>
        <path d="M348 250H456M348 269H436M348 286H414" className="hairline-detail" />
        <path d="M348 250H456" className="hairline-signal" />
      </g>
      {(
        [
          {
            x: 328,
            y: 40,
            glyph: Layers3,
            label: "Your components",
            sub: "Local UI",
            tx: 360,
            ty: 24,
          },
          {
            x: 48,
            y: 212,
            glyph: Palette,
            label: "Your theme",
            sub: "Design tokens",
            tx: 80,
            ty: 194,
          },
          {
            x: 608,
            y: 212,
            glyph: Database,
            label: "Your data",
            sub: "API + storage",
            tx: 640,
            ty: 194,
          },
          {
            x: 328,
            y: 369,
            glyph: SlidersHorizontal,
            label: "Your rules",
            sub: "Domain logic",
            tx: 360,
            ty: 453,
          },
        ] as const
      ).map(({ x, y, glyph, label, sub, tx, ty }) => (
        <g key={label}>
          <Surface x={x} y={y} w={64} h={64} />
          <Icon glyph={glyph} x={x + 20} y={y + 20} size={24} />
          <Label x={tx} y={ty} size={13} align="middle">
            {label}
          </Label>
          <Label
            x={ty === 24 ? 410 : tx}
            y={ty === 24 ? 76 : ty === 453 ? 470 : ty + 96}
            size={11}
            align={ty === 24 ? "start" : "middle"}
            tone="muted"
          >
            {sub}
          </Label>
        </g>
      ))}
    </Diagram>
  );
}

export function InstallationIllustration() {
  return (
    <Diagram
      id="installation-title"
      title="A registry item installs source files into either a standalone application or a monorepo feature workspace."
      caption="SAME SOURCE · YOUR STRUCTURE"
    >
      <Surface x={272} y={16} w={176} h={94} />
      <Icon glyph={FileCode2} x={288} y={31} size={28} tone="accent" />
      <Label x={330} y={46} size={13} tone="accent">
        Registry item
      </Label>
      <Label x={330} y={74} size={11} tone="muted">
        Files + deps
      </Label>
      <Flow d="M360 110V134Q360 144 350 144H185Q175 144 175 154V176" />
      <Flow d="M360 134Q360 144 370 144H535Q545 144 545 154V176" delay={1.1} />
      {(
        [
          {
            x: 30,
            title: "Single application",
            glyph: AppWindow,
            root: "src/",
            items: ["components/", "features/", "app/"],
            selected: 1,
            footer: "Source inside your app",
          },
          {
            x: 400,
            title: "Monorepo",
            glyph: Layers3,
            root: "workspace/",
            items: ["apps/", "packages/", "features/"],
            selected: 2,
            footer: "Independent feature workspace",
          },
        ] as const
      ).map(({ x, title, glyph, root, items, selected, footer }) => (
        <g key={title}>
          <Surface x={x} y={176} w={290} h={270} />
          <Icon glyph={glyph} x={x + 16} y={190} size={20} />
          <Label x={x + 46} y={205} size={14}>
            {title}
          </Label>
          <path d={`M${x} 222H${x + 290}`} className="hairline-detail" />
          <Icon glyph={Folder} x={x + 22} y={238} size={20} />
          <Label x={x + 52} y={254} size={14}>
            {root}
          </Label>
          <path
            d={`M${x + 32} 266V377M${x + 32} 299H${x + 48}M${x + 32} 338H${x + 48}M${x + 32} 377H${x + 48}`}
            className="hairline-detail"
          />
          {items.map((item, i) => (
            <g key={item}>
              {selected === i && <Surface x={x + 53} y={283 + i * 39} w={220} h={32} selected />}
              <Icon
                glyph={Folder}
                x={x + 63}
                y={289 + i * 39}
                size={20}
                tone={selected === i ? "accent" : "muted"}
              />
              <Label
                x={x + 93}
                y={305 + i * 39}
                size={13}
                tone={selected === i ? "accent" : "foreground"}
              >
                {item}
              </Label>
              {selected === i && (
                <Icon glyph={Check} x={x + 243} y={290 + i * 39} size={18} tone="accent" />
              )}
            </g>
          ))}
          <path d={`M${x + 16} 405H${x + 274}`} className="hairline-detail" />
          <Label x={x + 16} y={428} size={11} tone="muted">
            {footer}
          </Label>
        </g>
      ))}
    </Diagram>
  );
}

export function RegistryIllustration() {
  return (
    <Diagram
      id="registry-diagram-title"
      title="Read documentation, select a registry item and install the source into your codebase."
      caption="LEARN · CONFIGURE · INSTALL"
    >
      <Flow d="M220 240H259" />
      <Flow d="M461 240H500" delay={1.5} />
      <g>
        <Label x={24} y={74} size={12} tone="muted">
          01 · LEARN
        </Label>
        <Surface x={24} y={94} w={196} h={300} />
        <Icon glyph={FileText} x={42} y={112} size={26} />
        <Label x={80} y={131} size={13}>
          Docs
        </Label>
        <path d="M24 151H220" className="hairline-detail" />
        <Label x={42} y={179} size={11} tone="muted">
          Requirements
        </Label>
        <path d="M42 192H196M42 207H168M42 222H186" className="hairline-detail" />
        <Label x={42} y={251} size={11} tone="muted">
          Usage
        </Label>
        <path d="M42 264H196M42 279H172M42 294H184" className="hairline-detail" />
        <Surface x={42} y={324} w={160} h={45} selected />
        <Icon glyph={Check} x={55} y={337} size={18} tone="accent" />
        <Label x={81} y={352} size={11} tone="accent">
          Ready to start
        </Label>
      </g>
      <Icon glyph={ArrowRight} x={239} y={229} size={20} tone="muted" />
      <g>
        <Label x={262} y={74} size={12} tone="muted">
          02 · CONFIGURE
        </Label>
        <Surface x={262} y={94} w={196} h={300} />
        <Icon glyph={Package} x={280} y={112} size={26} tone="accent" />
        <Label x={318} y={131} size={13} tone="accent">
          Registry
        </Label>
        <path d="M262 151H458" className="hairline-detail" />
        <Icon glyph={FileCode2} x={282} y={174} size={20} tone="muted" />
        <Label x={314} y={189} size={12}>
          Source files
        </Label>
        <Icon glyph={Layers3} x={282} y={214} size={20} tone="muted" />
        <Label x={314} y={229} size={12}>
          Dependencies
        </Label>
        <Icon glyph={Folder} x={282} y={254} size={20} tone="muted" />
        <Label x={314} y={269} size={12}>
          Destination
        </Label>
        <Surface x={280} y={324} w={160} h={45} selected />
        <Label x={300} y={351} size={12} tone="accent">
          Install source
        </Label>
        <Icon glyph={ArrowRight} x={413} y={337} size={18} tone="accent" />
      </g>
      <Icon glyph={ArrowRight} x={477} y={229} size={20} tone="muted" />
      <g>
        <Label x={500} y={74} size={12} tone="muted">
          03 · OWN
        </Label>
        <Surface x={500} y={94} w={196} h={300} />
        <Icon glyph={Terminal} x={518} y={112} size={26} />
        <Label x={556} y={131} size={13}>
          Codebase
        </Label>
        <path d="M500 151H696" className="hairline-detail" />
        <Label x={518} y={180} size={11} tone="muted">
          Your repository
        </Label>
        <Surface x={518} y={196} w={160} h={100} />
        <path d="M532 215H660M532 232H642M532 249H655M532 266H620" className="hairline-detail" />
        <path d="M532 232H642" className="hairline-signal" />
        <Surface x={518} y={324} w={160} h={45} selected />
        <Icon glyph={Code2} x={531} y={337} size={18} tone="accent" />
        <Label x={557} y={352} size={11} tone="accent">
          Edit + extend
        </Label>
      </g>
    </Diagram>
  );
}
