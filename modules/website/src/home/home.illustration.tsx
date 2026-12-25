import type { CSSProperties, ReactNode } from "react";
import { IllustrationFrame } from "./home.illustration-frame";

// Native Plotter construction roles. Each drawing has one focal relationship;
// no pictograms, perspective, decorative hatching, or duplicate stroke owners.
function Drawing({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <IllustrationFrame caption={description}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        data-plotter=""
        className="plotter-drawing block h-auto w-full"
        viewBox="0 0 560 440"
        width="560"
        height="440"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        role="img"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
      >
        <title id={`${id}-title`}>{title}</title>
        <desc id={`${id}-description`}>{description}</desc>
        {children}
      </svg>
    </IllustrationFrame>
  );
}
function Text({
  x,
  y,
  children,
  note = false,
  center = false,
}: {
  x: number;
  y: number;
  children: ReactNode;
  note?: boolean;
  center?: boolean;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={center ? "middle" : "start"}
      fontSize={note ? 10 : 12}
      fontWeight="400"
      stroke="none"
      fill="currentColor"
      fillOpacity={note ? 0.5 : 0.72}
    >
      {children}
    </text>
  );
}
function Rect({
  x,
  y,
  w,
  h,
  r = 3,
  mark = "primary",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  mark?: "primary" | "secondary" | "proposed";
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={r}
      data-plotter-radius={r === 2 ? "sm" : r === 4 ? "lg" : "md"}
      data-plotter-role={mark}
      strokeDasharray={mark === "proposed" ? "3 5" : undefined}
    />
  );
}
/** Mask only the outline at actual connection ports, retaining the host radius. */
function GappedRect({
  id,
  x,
  y,
  w,
  h,
  side,
  gaps,
  mark = "primary",
  radius = "lg",
}: {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  side: "left" | "right";
  gaps: readonly { center: number; half: number }[];
  mark?: "primary" | "secondary";
  radius?: "md" | "lg";
}) {
  const edge = side === "left" ? x : x + w;
  return (
    <>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={x - 2} y={y - 2} width={w + 4} height={h + 4}>
          <rect x={x - 2} y={y - 2} width={w + 4} height={h + 4} fill="white" stroke="none" />
          {gaps.map(({ center, half }) => (
            <rect
              key={center}
              x={edge - 3}
              y={center - half}
              width={6}
              height={half * 2}
              fill="black"
              stroke="none"
            />
          ))}
        </mask>
      </defs>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={radius === "lg" ? 4 : 3}
        data-plotter-radius={radius}
        data-plotter-role={mark}
        mask={`url(#${id})`}
      />
    </>
  );
}
function Transfer({ d, head, delay = 0 }: { d: string; head: string; delay?: number }) {
  return (
    <g>
      <path d={d} data-plotter-role="transfer" strokeDasharray="4 6" />
      <path d={head} data-plotter-role="transfer" strokeDasharray="none" />
      <path
        d={d}
        pathLength="100"
        className="plotter-packet"
        style={{ "--beat": `${delay}s` } as CSSProperties}
      />
    </g>
  );
}
function Region({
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
      rx="3"
      data-plotter-radius="md"
      fill="currentColor"
      stroke="none"
      fillOpacity=".055"
      data-plotter-fill="highlight"
      className="plotter-result"
      style={{ "--beat": `${delay}s` } as CSSProperties}
    />
  );
}

export function FeatureCompositionIllustration() {
  // INT-02 / SRV-08: separate components retain their sizes when inserted into corresponding slots.
  return (
    <Drawing
      id="assembly"
      title="A feature assembled from its parts"
      description="Three independent UI fragments align with the three matching positions in a reusable feature inside an application."
    >
      <Text x={54} y={79} note>
        Independent controls
      </Text>
      <Text x={312} y={61} note>
        Application
      </Text>
      <GappedRect
        id="assembly-outer-ports"
        x={292}
        y={73}
        w={214}
        h={288}
        side="left"
        gaps={[
          { center: 176, half: 6 },
          { center: 228, half: 6 },
          { center: 280, half: 6 },
        ]}
      />
      <path d="M292 103H506" data-plotter-role="secondary" />
      <circle cx="305" cy="88" r="2" data-plotter-role="secondary" />
      <path d="M317 88H367" data-plotter-role="secondary" />
      <GappedRect
        id="assembly-inner-ports"
        x={309}
        y={118}
        w={180}
        h={202}
        side="left"
        gaps={[
          { center: 176, half: 6 },
          { center: 228, half: 6 },
          { center: 280, half: 6 },
        ]}
        mark="secondary"
        radius="md"
      />
      <Text x={324} y={139}>
        Reusable feature
      </Text>
      {/* Identical dimensions and positions for each corresponding control. */}
      {([160, 212, 264] as const).map((y, i) => (
        <g key={y}>
          <Rect x={54} y={y} w={148} h={32} />
          <path d={`M210 ${y}H284M210 ${y + 32}H284`} data-plotter-role="guide" />
          <Transfer
            d={`M202 ${y + 16}H325`}
            head={`M321 ${y + 12}L325 ${y + 16}L321 ${y + 20}`}
            delay={i * 1.1}
          />
          <Region x={325} y={y} w={148} h={32} delay={i * 1.1 + 1.4} />
          <Rect x={325} y={y} w={148} h={32} />
        </g>
      ))}
      {/* Field, checkbox and action are actual UI fragments, not metaphoric icons. */}
      <Text x={65} y={180} note>
        Field value
      </Text>
      <Text x={336} y={180} note>
        Field value
      </Text>
      <Rect x={66} y={222} w={12} h={12} r={2} />
      <path d="M68 228L71 231L76 225" />
      <Text x={86} y={233}>
        Option
      </Text>
      <Rect x={337} y={222} w={12} h={12} r={2} />
      <path d="M339 228L342 231L347 225" />
      <Text x={357} y={233}>
        Option
      </Text>
      <Text x={128} y={284} center>
        Submit
      </Text>
      <Text x={399} y={284} center>
        Submit
      </Text>
      <path
        d="M54 306V326M202 306V326M54 319H202M50 323L58 315M198 323L206 315"
        data-plotter-role="dimension"
      />
      <Text x={128} y={342} center note>
        148u
      </Text>
      <path
        d="M325 304V334M473 304V334M325 327H473M321 331L329 323M469 331L477 323"
        data-plotter-role="dimension"
      />
      <Text x={399} y={348} center note>
        148u
      </Text>
      <Text x={280} y={397} center note>
        Matching widths preserve the composition
      </Text>
    </Drawing>
  );
}

export function OwnershipIllustration() {
  // SRV-09: matching contract ports permit integration without replacing local implementation.
  const ports = [
    { y: 142, left: "render(ui)", right: "Local components" },
    { y: 218, left: "read(data)", right: "Application API" },
    { y: 294, left: "validate(rule)", right: "Domain rules" },
  ] as const;
  return (
    <Drawing
      id="ownership"
      title="Defined interfaces keep the source yours"
      description="The feature has three explicit interfaces that connect to local application components, an API, and business rules. All three can be adapted independently."
    >
      <Text x={47} y={83}>
        Feature source
      </Text>
      <Text x={330} y={83}>
        Your application
      </Text>
      <GappedRect
        id="ownership-source-ports"
        x={47}
        y={99}
        w={183}
        h={244}
        side="right"
        gaps={[
          { center: 142, half: 4 },
          { center: 218, half: 4 },
          { center: 294, half: 4 },
        ]}
      />
      <GappedRect
        id="ownership-app-ports"
        x={330}
        y={99}
        w={183}
        h={244}
        side="left"
        gaps={[
          { center: 142, half: 4 },
          { center: 218, half: 4 },
          { center: 294, half: 4 },
        ]}
      />
      {ports.map(({ y, left, right }, i) => (
        <g key={left}>
          <path d={`M47 ${y + 32}H230M330 ${y + 32}H513`} data-plotter-role="secondary" />
          <Text x={64} y={y + 6}>
            {left}
          </Text>
          <Text x={347} y={y + 6}>
            {right}
          </Text>
          <Transfer
            d={`M235 ${y}H325`}
            head={`M321 ${y - 4}L325 ${y}L321 ${y + 4}`}
            delay={i * 1.4}
          />
          <circle cx={230} cy={y} r={4} fill="none" />
          <circle cx={330} cy={y} r={4} fill="none" />
          <Region x={347} y={y + 12} w={147} h={12} delay={i * 1.4 + 1.2} />
          <path d={`M347 ${y + 18}H494`} data-plotter-role="secondary" />
        </g>
      ))}
      <Text x={280} y={376} center note>
        Interface alignment, independent implementations
      </Text>
    </Drawing>
  );
}

export function InstallationIllustration() {
  // Identical source folders occupy distinct container hierarchies, with a single routing branch.
  return (
    <Drawing
      id="installation"
      title="Same source, two workspace structures"
      description="One source directory is routed into a standalone app or into a separate feature workspace. The installed source keeps its identity in both locations."
    >
      <Rect x={223} y={33} w={114} h={53} />
      <path d="M223 53H337" data-plotter-role="secondary" />
      <Text x={280} y={47} center note>
        Registry source
      </Text>
      <Text x={280} y={72} center>
        features/
      </Text>
      <Transfer d="M280 87V110H151V132" head="M147 128L151 132L155 128" />
      <Transfer d="M280 110H409V132" head="M405 128L409 132L413 128" delay={1.8} />
      <Text x={47} y={151}>
        Standalone application
      </Text>
      <Text x={305} y={151}>
        Monorepo
      </Text>
      <Rect x={47} y={165} w={208} h={188} r={4} />
      <Text x={62} y={185}>
        App root
      </Text>
      <path d="M47 196H255" data-plotter-role="secondary" />
      <Rect x={65} y={210} w={172} h={124} />
      <Text x={80} y={230}>
        src/
      </Text>
      <Text x={80} y={256} note>
        app/
      </Text>
      <Text x={80} y={275} note>
        components/
      </Text>
      <Region x={79} y={287} w={144} h={32} delay={1.9} />
      <Rect x={79} y={287} w={144} h={32} />
      <Text x={151} y={307} center>
        features/
      </Text>
      <Rect x={305} y={165} w={208} h={188} r={4} />
      <Text x={320} y={185}>
        Workspace root
      </Text>
      <path d="M305 196H513" data-plotter-role="secondary" />
      <Rect x={323} y={210} w={172} h={30} />
      <Text x={338} y={229}>
        apps/
      </Text>
      <Rect x={323} y={249} w={172} h={30} />
      <Text x={338} y={268}>
        packages/
      </Text>
      <Region x={337} y={287} w={144} h={32} delay={3.6} />
      <Rect x={337} y={287} w={144} h={32} />
      <Text x={409} y={307} center>
        features/
      </Text>
      <path
        d="M231 287H247M263 287H297M313 287H329M231 319H247M263 319H297M313 319H329"
        data-plotter-role="guide"
      />
      <path
        d="M79 362V386M223 362V386M79 379H223M75 383L83 375M219 383L227 375"
        data-plotter-role="dimension"
      />
      <Text x={151} y={400} center note>
        144u
      </Text>
      <path
        d="M337 362V386M481 362V386M337 379H481M333 383L341 375M477 383L485 375"
        data-plotter-role="dimension"
      />
      <Text x={409} y={400} center note>
        144u
      </Text>
    </Drawing>
  );
}

export function RegistryIllustration() {
  // One declared source file is copied into a matching slot in the developer's project.
  return (
    <Drawing
      id="registry-transfer"
      title="The registry transfers editable source"
      description="A registry declaration identifies a source file and its dependencies. The source is copied into a matching file slot inside a local project."
    >
      <Text x={55} y={84}>
        Registry definition
      </Text>
      <Text x={335} y={84}>
        Local codebase
      </Text>
      <GappedRect
        id="registry-source-port"
        x={55}
        y={100}
        w={170}
        h={248}
        side="right"
        gaps={[{ center: 212, half: 6 }]}
      />
      <GappedRect
        id="registry-destination-port"
        x={335}
        y={100}
        w={170}
        h={248}
        side="left"
        gaps={[{ center: 212, half: 6 }]}
      />
      <Text x={69} y={124} note>
        Metadata
      </Text>
      <path d="M55 136H225" data-plotter-role="secondary" />
      <Text x={69} y={155} note>
        Name
      </Text>
      <path d="M69 166H209" data-plotter-role="secondary" />
      <Rect x={69} y={185} w={142} h={54} />
      <Text x={83} y={206}>
        Source file
      </Text>
      <path d="M83 219H173M83 228H157" data-plotter-role="secondary" />
      <Text x={69} y={263} note>
        Dependencies
      </Text>
      <path d="M69 275H209M69 287H191" data-plotter-role="secondary" />
      <Text x={69} y={323} note>
        Install target
      </Text>
      <Text x={349} y={124} note>
        Project files
      </Text>
      <path d="M335 136H505" data-plotter-role="secondary" />
      <Text x={349} y={155}>
        features/
      </Text>
      <Region x={349} y={185} w={142} h={54} delay={3} />
      <Rect x={349} y={185} w={142} h={54} />
      <Text x={363} y={206}>
        Source file
      </Text>
      <path d="M363 219H453M363 228H437" data-plotter-role="secondary" />
      <Text x={349} y={263} note>
        Local dependencies
      </Text>
      <path d="M349 275H489M349 287H471" data-plotter-role="secondary" />
      <Text x={349} y={323} note>
        Editable implementation
      </Text>
      <Transfer d="M211 212H349" head="M345 208L349 212L345 216" />
      <path d="M233 185H327M233 239H327" data-plotter-role="guide" />
      <Text x={280} y={201} center note>
        Copy
      </Text>
      <path
        d="M69 356V380M211 356V380M69 373H211M65 377L73 369M207 377L215 369"
        data-plotter-role="dimension"
      />
      <Text x={140} y={394} center note>
        142u
      </Text>
      <path
        d="M349 356V380M491 356V380M349 373H491M345 377L353 369M487 377L495 369"
        data-plotter-role="dimension"
      />
      <Text x={420} y={394} center note>
        142u
      </Text>
      <Text x={280} y={419} center note>
        Identical source, now under your control
      </Text>
    </Drawing>
  );
}

export function KitsIllustration() {
  return (
    <Drawing
      id="kit-composition"
      title="Field Kit and Form Kit"
      description="Independent field controls connect to a form lifecycle; both kits are installable separately."
    >
      <Text x={48} y={67}>
        Field Kit
      </Text>
      <Text x={325} y={67}>
        Form Kit
      </Text>
      <Rect x={48} y={82} w={205} h={276} r={4} />
      <Rect x={325} y={82} w={187} h={276} r={4} />
      <Text x={65} y={106} note>
        Independent controls
      </Text>
      {[
        { y: 128, label: "Text / number" },
        { y: 186, label: "Checkbox / switch" },
        { y: 244, label: "Select / radio" },
      ].map(({ y, label }) => (
        <g key={label}>
          <Rect x={65} y={y} w={170} h={43} mark="secondary" />
          <Text x={78} y={y + 26}>
            {label}
          </Text>
        </g>
      ))}
      <Text x={65} y={333} note>
        Field utilities and states
      </Text>
      <Text x={343} y={106} note>
        Form lifecycle
      </Text>
      <Rect x={343} y={128} w={151} h={43} />
      <Text x={355} y={154}>
        Validation
      </Text>
      <Region x={343} y={186} w={151} h={43} delay={2} />
      <Rect x={343} y={186} w={151} h={43} />
      <Text x={355} y={212}>
        Form state
      </Text>
      <Rect x={343} y={244} w={151} h={43} />
      <Text x={355} y={270}>
        Submission
      </Text>
      <Text x={343} y={333} note>
        React Hook Form + Zod
      </Text>
      <Transfer d="M253 207H325" head="M321 203L325 207L321 211" />
      <Text x={289} y={195} center note>
        Compose
      </Text>
      <Text x={280} y={396} center note>
        Install independently; compose when needed.
      </Text>
    </Drawing>
  );
}

export function BuilderIllustration() {
  return (
    <Drawing
      id="import-builder"
      title="Import Builder configuration and output"
      description="Select project layout, package manager and capabilities to generate a preview command, installation command and optional agent guidance."
    >
      <Text x={54} y={67}>
        Configure
      </Text>
      <Text x={323} y={67}>
        Generate
      </Text>
      <Rect x={54} y={83} w={206} h={274} r={4} />
      <Rect x={323} y={83} w={183} h={274} r={4} />
      {[
        { y: 111, label: "Layout", value: "Single app / monorepo" },
        { y: 184, label: "Package manager", value: "pnpm / npm / yarn / bun" },
        { y: 257, label: "Capabilities", value: "Full kits or individual items" },
      ].map(({ y, label, value }) => (
        <g key={label}>
          <Text x={70} y={y} note>
            {label}
          </Text>
          <Rect x={70} y={y + 9} w={174} h={39} mark="secondary" />
          <Text x={80} y={y + 34}>
            {value}
          </Text>
        </g>
      ))}
      {[
        { y: 115, label: "Preview CLI", note: "Review file targets" },
        { y: 195, label: "Install CLI", note: "Install selected items" },
        { y: 275, label: "Agent guidance", note: "Optional instructions" },
      ].map(({ y, label, note }, index) => (
        <g key={label}>
          <Region x={338} y={y} w={153} h={58} delay={index} />
          <Rect x={338} y={y} w={153} h={58} />
          <Text x={350} y={y + 23}>
            {label}
          </Text>
          <Text x={350} y={y + 42} note>
            {note}
          </Text>
        </g>
      ))}
      <Transfer d="M260 220H323" head="M319 216L323 220L319 224" />
      <Text x={291} y={209} center note>
        Build
      </Text>
      <Text x={280} y={396} center note>
        Review before installing source.
      </Text>
    </Drawing>
  );
}
