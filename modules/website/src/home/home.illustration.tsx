import {
  AppWindow,
  Braces,
  Check,
  Code2,
  Database,
  FileCode2,
  FileText,
  Folder,
  Layers3,
  type LucideIcon,
  Package,
  Palette,
  SlidersHorizontal,
  Table2,
  TextCursorInput,
} from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { IllustrationFrame } from "./home.illustration-frame";

// Original constructions using Plotter's mark grammar: primary, detail, guide,
// transfer and named highlight. Coordinates are in native drawing units.
type Tone = "ink" | "note" | "accent";
function Text({
  x,
  y,
  children,
  tone = "ink",
  center = false,
}: {
  x: number;
  y: number;
  children: ReactNode;
  tone?: Tone;
  center?: boolean;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={center ? "middle" : "start"}
      fontSize={tone === "note" ? 10 : 12}
      fontWeight="400"
      fill="currentColor"
      fillOpacity={tone === "note" ? 0.5 : 0.72}
      stroke="none"
      className={`plotter-label plotter-${tone}`}
    >
      {children}
    </text>
  );
}
function Glyph({
  icon: Icon,
  x,
  y,
  size = 16,
  tone = "ink",
}: {
  icon: LucideIcon;
  x: number;
  y: number;
  size?: number;
  tone?: Tone;
}) {
  return (
    <Icon
      x={x}
      y={y}
      size={size}
      strokeWidth={1}
      className={`plotter-glyph plotter-${tone}`}
      aria-hidden
      focusable="false"
    />
  );
}
function Outline({
  x,
  y,
  w,
  h,
  r = 3,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
}) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill="none" data-plotter-role="primary" />;
}
function Highlight({
  x,
  y,
  w,
  h,
  delay = 0,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  delay?: number;
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={3}
      stroke="none"
      fill="currentColor"
      fillOpacity=".055"
      data-plotter-fill="highlight"
      className="plotter-region"
      style={{ "--beat-delay": `${delay}s` } as CSSProperties}
    />
  );
}
function Arrow({ d, head, delay = 0 }: { d: string; head: string; delay?: number }) {
  return (
    <g>
      <path d={d} data-plotter-role="transfer" strokeDasharray="4 6" />
      <path d={head} data-plotter-role="transfer" strokeDasharray="none" />
      <path
        d={d}
        pathLength="100"
        className="hairline-particle"
        style={{ "--flow-delay": `${delay}s` } as CSSProperties}
      />
    </g>
  );
}
function Draft({
  id,
  title,
  description,
  caption,
  children,
}: {
  id: string;
  title: string;
  description: string;
  caption: string;
  children: ReactNode;
}) {
  return (
    <IllustrationFrame caption={caption}>
      <svg
        data-plotter=""
        viewBox="0 0 560 440"
        width="560"
        height="440"
        role="img"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
        className="hairline-art plotter-drawing block h-auto w-full"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        fontFamily="inherit"
      >
        <title id={`${id}-title`}>{title}</title>
        <desc id={`${id}-description`}>{description}</desc>
        {children}
      </svg>
    </IllustrationFrame>
  );
}

export function FeatureCompositionIllustration() {
  // Relationship: the same field, check and action fit into a feature, and that feature occupies a real application slot.
  return (
    <Draft
      id="composition"
      title="From parts to an application"
      description="A field, checkbox, and action align with a reusable feature. The assembled feature fits into the matching slot in an application."
      caption="Composition · from primitives to product"
    >
      <Text x={66} y={39} tone="note">
        Independent elements
      </Text>
      <Outline x={66} y={51} w={172} h={36} />
      <Glyph icon={TextCursorInput} x={77} y={61} />
      <Text x={101} y={74}>
        Field
      </Text>
      <Outline x={248} y={51} w={116} h={36} />
      <Glyph icon={Check} x={259} y={61} />
      <Text x={283} y={74}>
        Check
      </Text>
      <Outline x={374} y={51} w={120} h={36} />
      <Glyph icon={Code2} x={385} y={61} />
      <Text x={409} y={74}>
        Action
      </Text>
      <g data-plotter-role="guide">
        <path d="M66 95V139M238 95V139M248 95V139M364 95V139M374 95V139M494 95V139" />
      </g>
      <Arrow d="M152 98V130" head="M148 126L152 130L156 126" delay={0} />
      <Arrow d="M306 98V130" head="M302 126L306 130L310 126" delay={0.7} />
      <Arrow d="M434 98V130" head="M430 126L434 130L438 126" delay={1.4} />
      <Text x={66} y={144} tone="accent">
        Reusable feature
      </Text>
      <Highlight x={66} y={156} w={428} h={72} delay={1.6} />
      <Outline x={66} y={156} w={428} h={72} />
      <path d="M66 179H494M237 179V228M365 179V228" data-plotter-role="secondary" />
      <Glyph icon={Layers3} x={78} y={160} />
      <Text x={103} y={173}>
        Feature logic
      </Text>
      <Glyph icon={TextCursorInput} x={80} y={195} />
      <Text x={104} y={208}>
        Field
      </Text>
      <Glyph icon={Check} x={250} y={195} />
      <Text x={274} y={208}>
        Check
      </Text>
      <Glyph icon={Code2} x={378} y={195} />
      <Text x={402} y={208}>
        Action
      </Text>
      <Arrow d="M280 237V277" head="M276 273L280 277L284 273" delay={2.2} />
      <path d="M66 237V277M494 237V277" data-plotter-role="guide" />
      <Outline x={48} y={286} w={464} h={126} />
      <path d="M48 310H512" data-plotter-role="secondary" />
      <Glyph icon={AppWindow} x={59} y={290} />
      <Text x={83} y={303}>
        Your application
      </Text>
      <Highlight x={66} y={325} w={428} h={72} delay={3.7} />
      <rect x={66} y={325} width={428} height={72} rx={3} data-plotter-role="primary" fill="none" />
      <path d="M66 348H494M237 348V397M365 348V397" data-plotter-role="secondary" />
      <Glyph icon={Layers3} x={78} y={329} />
      <Text x={103} y={342} tone="accent">
        Feature integrated
      </Text>
      <Glyph icon={TextCursorInput} x={80} y={364} />
      <Text x={104} y={377}>
        Field
      </Text>
      <Glyph icon={Check} x={250} y={364} />
      <Text x={274} y={377}>
        Check
      </Text>
      <Glyph icon={Code2} x={378} y={364} />
      <Text x={402} y={377}>
        Action
      </Text>
    </Draft>
  );
}

export function OwnershipIllustration() {
  // Relationship: three stable adapter ports align with the existing app's UI, data and rules, while the source remains owned.
  const rows = [
    {
      y: 91,
      caption: "UI",
      icon: Palette,
      source: "Component adapter",
      host: "Local component",
      example: "Button · field",
    },
    {
      y: 183,
      caption: "Data",
      icon: Database,
      source: "Data adapter",
      host: "Your data",
      example: "API · storage",
    },
    {
      y: 275,
      caption: "Rules",
      icon: SlidersHorizontal,
      source: "Rules callback",
      host: "Domain rules",
      example: "Validation",
    },
  ] as const;
  return (
    <Draft
      id="ownership"
      title="The feature connects to your application"
      description="Three independent adapters connect feature source to local UI components, data, and domain rules without replacing them."
      caption="Ownership · integrate without replacing"
    >
      <Text x={38} y={38}>
        Feature source
      </Text>
      <Text x={324} y={38}>
        Existing application
      </Text>
      <Glyph icon={Braces} x={183} y={25} />
      <Glyph icon={AppWindow} x={486} y={25} />
      <Outline x={38} y={52} w={198} h={350} />
      <Outline x={324} y={52} w={198} h={350} />
      {rows.map(({ y, caption, icon, source, host, example }, i) => (
        <g key={caption}>
          <Highlight x={55} y={y} w={164} h={54} delay={i * 1.6} />
          <Outline x={55} y={y} w={164} h={54} />
          <Glyph icon={icon} x={65} y={y + 10} />
          <Text x={89} y={y + 23}>
            {source}
          </Text>
          <Text x={89} y={y + 40} tone="note">
            {caption} contract
          </Text>
          <Arrow
            d={`M236 ${y + 27}H324`}
            head={`M320 ${y + 23}L324 ${y + 27}L320 ${y + 31}`}
            delay={i * 1.6}
          />
          <circle cx={236} cy={y + 27} r={2.5} fill="currentColor" stroke="none" />
          <circle cx={324} cy={y + 27} r={2.5} fill="currentColor" stroke="none" />
          <Highlight x={341} y={y} w={164} h={54} delay={i * 1.6 + 0.9} />
          <Outline x={341} y={y} w={164} h={54} />
          <Glyph icon={icon} x={351} y={y + 10} />
          <Text x={375} y={y + 23}>
            {host}
          </Text>
          <Text x={375} y={y + 40} tone="note">
            {example}
          </Text>
        </g>
      ))}
      <Text x={55} y={381} tone="note">
        You own this source
      </Text>
      <Text x={341} y={381} tone="note">
        Your implementation stays intact
      </Text>
    </Draft>
  );
}

export function InstallationIllustration() {
  // Relationship: the same registry source occupies differently located but equivalent feature folders.
  return (
    <Draft
      id="installation"
      title="One source in two project structures"
      description="The same registry source routes into a feature folder in a standalone app or an independent monorepo feature workspace."
      caption="Installation · one source, two structures"
    >
      <Outline x={205} y={26} w={150} h={60} />
      <Glyph icon={FileCode2} x={217} y={36} size={20} tone="accent" />
      <Text x={246} y={49} tone="accent">
        Registry item
      </Text>
      <Text x={246} y={68} tone="note">
        Files + deps
      </Text>
      <Arrow d="M280 87V110H146V140" head="M142 136L146 140L150 136" />
      <Arrow d="M280 110H414V140" head="M410 136L414 140L418 136" delay={1.6} />
      {(
        [
          {
            x: 38,
            title: "Standalone app",
            icon: AppWindow,
            root: "src/",
            rows: ["app/", "components/", "features/"],
            index: 2,
            note: "Inside the app",
          },
          {
            x: 306,
            title: "Monorepo",
            icon: Layers3,
            root: "workspace/",
            rows: ["apps/", "packages/", "features/"],
            index: 2,
            note: "Feature workspace",
          },
        ] as const
      ).map(({ x, title, icon, root, rows, index, note }, i) => (
        <g key={title}>
          <Glyph icon={icon} x={x} y={145} />
          <Text x={x + 26} y={158}>
            {title}
          </Text>
          <Outline x={x} y={172} w={216} h={220} />
          <Glyph icon={Folder} x={x + 14} y={186} />
          <Text x={x + 42} y={199}>
            {root}
          </Text>
          <path
            d={`M${x + 22} 209V318M${x + 22} 238H${x + 41}M${x + 22} 278H${x + 41}M${x + 22} 318H${x + 41}`}
            data-plotter-role="secondary"
          />
          {rows.map((name, n) => (
            <g key={name}>
              {n === index && (
                <>
                  <Highlight x={x + 42} y={302} w={159} h={32} delay={i * 1.6 + 1.5} />
                  <rect
                    x={x + 42}
                    y={302}
                    width={159}
                    height={32}
                    rx={3}
                    fill="none"
                    data-plotter-role="primary"
                  />
                </>
              )}
              <Glyph
                icon={Folder}
                x={x + 50}
                y={230 + n * 40}
                tone={n === index ? "accent" : "note"}
              />
              <Text x={x + 77} y={243 + n * 40} tone={n === index ? "accent" : "ink"}>
                {name}
              </Text>
            </g>
          ))}
          <Text x={x + 14} y={372} tone="note">
            {note}
          </Text>
        </g>
      ))}
      <path d="M146 400V414H414V400" data-plotter-role="guide" />
      <Text x={280} y={429} center tone="note">
        Same feature source
      </Text>
    </Draft>
  );
}

export function RegistryIllustration() {
  // Relationship: a documented registry item transfers its files into the user's project, not a black-box runtime.
  return (
    <Draft
      id="registry"
      title="The registry carries source into your project"
      description="Documentation identifies the registry item, then declared source and dependencies travel into a developer-owned codebase."
      caption="Workflow · learn, configure, own"
    >
      <Text x={36} y={49} tone="note">
        1 · Learn
      </Text>
      <Text x={206} y={49} tone="note">
        2 · Configure
      </Text>
      <Text x={376} y={49} tone="note">
        3 · Own
      </Text>
      <Outline x={36} y={63} w={148} h={286} />
      <Glyph icon={FileText} x={48} y={77} size={20} />
      <Text x={78} y={91}>
        Documentation
      </Text>
      <path d="M36 106H184" data-plotter-role="secondary" />
      <Text x={48} y={134} tone="note">
        Requirements
      </Text>
      <path d="M48 147H167M48 159H145M48 171H159" data-plotter-role="secondary" />
      <Text x={48} y={206} tone="note">
        Usage
      </Text>
      <path d="M48 219H163M48 231H140M48 243H153" data-plotter-role="secondary" />
      <Highlight x={48} y={294} w={124} h={32} delay={0} />
      <Glyph icon={Check} x={56} y={302} tone="accent" />
      <Text x={80} y={315} tone="accent">
        Ready to start
      </Text>
      <Arrow d="M184 191H206" head="M202 187L206 191L202 195" delay={0.8} />
      <Outline x={206} y={63} w={148} h={286} />
      <Glyph icon={Package} x={218} y={77} size={20} tone="accent" />
      <Text x={248} y={91} tone="accent">
        Registry item
      </Text>
      <path d="M206 106H354" data-plotter-role="secondary" />
      <Glyph icon={FileCode2} x={219} y={127} />
      <Text x={244} y={140}>
        Source files
      </Text>
      <Glyph icon={Layers3} x={219} y={168} />
      <Text x={244} y={181}>
        Dependencies
      </Text>
      <Glyph icon={Folder} x={219} y={209} />
      <Text x={244} y={222}>
        Destination
      </Text>
      <Highlight x={218} y={294} w={124} h={32} delay={2.1} />
      <Glyph icon={Code2} x={226} y={302} tone="accent" />
      <Text x={250} y={315} tone="accent">
        Install source
      </Text>
      <Arrow d="M354 191H376" head="M372 187L376 191L372 195" delay={2.5} />
      <Outline x={376} y={63} w={148} h={286} />
      <Glyph icon={AppWindow} x={388} y={77} size={20} />
      <Text x={418} y={91}>
        Codebase
      </Text>
      <path d="M376 106H524" data-plotter-role="secondary" />
      <Glyph icon={Folder} x={388} y={127} />
      <Text x={413} y={140}>
        Your project
      </Text>
      <path d="M396 150V247M396 181H407M396 207H407M396 233H407" data-plotter-role="secondary" />
      <Highlight x={408} y={166} w={104} h={29} delay={3.5} />
      <Glyph icon={Folder} x={414} y={173} tone="accent" />
      <Text x={437} y={186} tone="accent">
        features/
      </Text>
      <Glyph icon={FileCode2} x={414} y={200} tone="note" />
      <Text x={437} y={213}>
        Source
      </Text>
      <Glyph icon={Table2} x={414} y={226} tone="note" />
      <Text x={437} y={239}>
        Config
      </Text>
      <Highlight x={388} y={294} w={124} h={32} delay={4.3} />
      <Glyph icon={Check} x={396} y={302} tone="accent" />
      <Text x={420} y={315} tone="accent">
        Edit + extend
      </Text>
      <path d="M110 356V382H450V356" data-plotter-role="guide" />
      <Text x={280} y={401} center tone="note">
        From reading to owned source
      </Text>
    </Draft>
  );
}
