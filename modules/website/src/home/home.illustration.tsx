import {
  AppWindow,
  Check,
  ChevronDown,
  Code2,
  Database,
  FileCode2,
  FileText,
  Folder,
  Layers3,
  ListFilter,
  Package,
  Plus,
  SlidersHorizontal,
  Terminal,
  ToggleRight,
} from "lucide-react";
import { IllustrationFrame } from "./home.illustration-frame";

const hairline = { vectorEffect: "non-scaling-stroke" } as const;

export function FeatureCompositionIllustration() {
  return (
    <IllustrationFrame caption="COMPOSITION · FROM PRIMITIVES TO PRODUCT">
      <svg
        viewBox="55 19 462 306"
        role="img"
        aria-labelledby="composition-title composition-description"
        className="hairline-art block w-full text-muted-foreground"
        fill="none"
      >
        <title id="composition-title">Feature Kit composition</title>
        <desc id="composition-description">
          A hairline exploded diagram: reusable UI primitives at the bottom, feature capabilities in
          the middle, and the consuming application on top.
        </desc>
        <g
          stroke="currentColor"
          strokeWidth=".8"
          strokeLinecap="round"
          strokeDasharray="2 5"
          opacity=".35"
        >
          <path d="M345 73V269" {...hairline} />
        </g>
        <path d="M345 269V73" className="hairline-particle" {...hairline} />
        {/* Shared UI: small visual atoms, drawn on an open isometric grid. */}
        <g
          className="hairline-layer [--layer-delay:0s]"
          transform="matrix(1 .32 -1 .32 205 224)"
          stroke="currentColor"
          strokeWidth=".85"
          strokeLinejoin="round"
        >
          <rect
            x="0"
            y="0"
            width="140"
            height="140"
            rx="6"
            className="hairline-surface"
            {...hairline}
          />
          <rect
            x="12"
            y="16"
            width="46"
            height="12"
            rx="6"
            className="hairline-fill"
            {...hairline}
          />
          <path d="M18 22H44M12 39H40" opacity=".7" {...hairline} />
          <rect x="12" y="46" width="46" height="13" rx="6" {...hairline} />
          <path d="M18 52H40" {...hairline} />
          <Check x={84} y={14} size={14} strokeWidth={1.3} aria-hidden />
          <path d="M102 21H125" {...hairline} />
          <path d="M18 22H44M18 52H40M18 91H35" className="hairline-signal" {...hairline} />
          <ToggleRight x={85} y={33} size={25} strokeWidth={1.3} aria-hidden />
          <path d="M84 58H125" opacity=".5" {...hairline} />
          <rect
            x="12"
            y="84"
            width="46"
            height="15"
            rx="6"
            className="hairline-fill"
            {...hairline}
          />
          <path d="M18 91H35M12 111H58M12 120H45" {...hairline} />
          <ChevronDown x={43} y={86} size={10} strokeWidth={1.4} aria-hidden />
          <circle cx="96" cy="97" r="11" {...hairline} />
          <Plus x={88} y={89} size={16} strokeWidth={1.3} aria-hidden />
          <ListFilter x={113} y={89} size={16} strokeWidth={1.3} aria-hidden />
          <path d="M84 120H128" opacity=".6" {...hairline} />
        </g>
        {/* Features: atoms composed into generic forms and tabular controls. */}
        <g
          className="hairline-layer [--layer-delay:1.4s]"
          transform="matrix(1 .32 -1 .32 205 126)"
          stroke="currentColor"
          strokeWidth=".9"
          strokeLinejoin="round"
        >
          <rect
            x="0"
            y="0"
            width="140"
            height="140"
            rx="6"
            className="hairline-surface"
            {...hairline}
          />
          <rect
            x="8"
            y="10"
            width="57"
            height="120"
            rx="6"
            className="hairline-fill"
            {...hairline}
          />
          <path d="M15 24H50M15 37H43M15 68H44" {...hairline} />
          <path
            d="M20 51H45M20 82H38M88 65H96M106 84H119"
            className="hairline-signal"
            {...hairline}
          />
          <rect x="15" y="43" width="43" height="16" rx="6" {...hairline} />
          <path d="M20 51H45" opacity=".7" {...hairline} />
          <rect x="15" y="74" width="43" height="16" rx="6" {...hairline} />
          <path d="M20 82H38" opacity=".7" {...hairline} />
          <rect
            x="15"
            y="107"
            width="30"
            height="12"
            rx="6"
            className="hairline-fill"
            {...hairline}
          />
          <rect x="75" y="10" width="57" height="120" rx="6" {...hairline} />
          <path
            d="M82 24H108M82 37H125M82 56H125M82 75H125M82 94H125M82 113H125M82 37V113M101 37V113M125 37V113"
            {...hairline}
          />
          <path
            d="M88 46H96M106 46H119M88 65H96M106 65H119M88 84H96M106 84H119M88 103H96M106 103H119"
            opacity=".55"
            {...hairline}
          />
        </g>
        {/* Application: layout and product-specific composition over the features. */}
        <g
          className="hairline-layer [--layer-delay:2.8s]"
          transform="matrix(1 .32 -1 .32 205 28)"
          stroke="currentColor"
          strokeWidth=".95"
          strokeLinejoin="round"
        >
          <rect
            x="0"
            y="0"
            width="140"
            height="140"
            rx="6"
            className="hairline-surface"
            {...hairline}
          />
          <rect x="8" y="9" width="124" height="122" rx="6" {...hairline} />
          <path d="M8 25H132M38 25V131" {...hairline} />
          <path d="M51 42H82M94 84H119M51 96H75" className="hairline-signal" {...hairline} />
          <AppWindow x={12} y={12} size={10} strokeWidth={1.3} aria-hidden />
          <path d="M22 17H54M109 17H125" opacity=".7" {...hairline} />
          <path d="M15 38H30M15 51H30M15 64H30M15 77H30M15 90H30" opacity=".65" {...hairline} />
          <rect
            x="45"
            y="33"
            width="80"
            height="24"
            rx="6"
            className="hairline-fill"
            {...hairline}
          />
          <path d="M51 42H82M51 49H115" opacity=".75" {...hairline} />
          <rect
            x="45"
            y="65"
            width="36"
            height="58"
            rx="6"
            className="hairline-fill"
            {...hairline}
          />
          <rect x="88" y="65" width="37" height="58" rx="6" {...hairline} />
          <path
            d="M51 75H72M51 84H75M51 96H75M51 107H65M94 75H116M94 84H119M94 95H119M94 107H112"
            opacity=".75"
            {...hairline}
          />
        </g>
        <g stroke="currentColor" strokeWidth=".8" opacity=".65">
          <path
            d="M345 73H360Q367 73 372 68L379 61Q381 59 385 59H392M345 171H360Q367 171 372 166L379 159Q381 157 385 157H392M345 269H360Q367 269 372 264L379 257Q381 255 385 255H392"
            {...hairline}
          />
          <circle cx="345" cy="73" r="2.2" className="hairline-surface" />
          <circle cx="345" cy="171" r="2.2" className="hairline-surface" />
          <circle cx="345" cy="269" r="2.2" className="hairline-surface" />
        </g>
        <g fill="currentColor" fontSize="11" className="hairline-label font-mono">
          <text x="397" y="54">
            03 / APP
          </text>
          <text x="397" y="68" fontSize="10" opacity=".75">
            Your product
          </text>
          <text x="397" y="80" fontSize="8" opacity=".65">
            Routes · screens
          </text>
          <text x="397" y="152">
            02 / FEATURE
          </text>
          <text x="397" y="166" fontSize="10" opacity=".75">
            Reusable logic
          </text>
          <text x="397" y="178" fontSize="8" opacity=".65">
            Forms · tables
          </text>
          <text x="397" y="250">
            01 / UI
          </text>
          <text x="397" y="264" fontSize="10" opacity=".75">
            Your primitives
          </text>
          <text x="397" y="276" fontSize="8" opacity=".65">
            Fields · controls
          </text>
        </g>
      </svg>
    </IllustrationFrame>
  );
}

export function OwnershipIllustration() {
  return (
    <IllustrationFrame caption="COMPOSE · DON'T REPLACE">
      <svg
        viewBox="20 12 440 312"
        role="img"
        aria-labelledby="ownership-title"
        className="hairline-art block w-full text-muted-foreground"
        fill="none"
      >
        <title id="ownership-title">
          Reusable feature source connects to your existing UI, data, and product rules
        </title>
        <g stroke="currentColor" strokeWidth=".9" strokeLinejoin="round" strokeLinecap="round">
          <rect x="161" y="111" width="158" height="108" rx="9" className="hairline-surface" />
          <rect x="172" y="145" width="47" height="46" rx="6" className="hairline-fill" />
          <path d="M161 133h158M180 123h3m5 0h3m5 0h3M228 156h67M228 169h48M228 182h56M178 198h118" />
          <path
            d="M240 111V63M240 219v54M161 166H88M319 166h73"
            strokeDasharray="3 5"
            opacity=".65"
          />
          <path
            d="M240 63V111M240 219v54M88 166H161M319 166h73"
            className="hairline-particle"
            {...hairline}
          />
          <circle cx="240" cy="52" r="20" className="hairline-surface" />
          <Layers3 x={228} y={40} size={24} strokeWidth={1.4} aria-hidden />
          <Code2 x={177} y={151} size={32} strokeWidth={1.3} aria-hidden />
          <path d="M228 156h67M228 169h48M228 182h56" className="hairline-signal" />
          <circle cx="240" cy="281" r="20" className="hairline-surface" />
          <SlidersHorizontal x={228} y={269} size={24} strokeWidth={1.4} aria-hidden />
          <circle cx="68" cy="166" r="20" className="hairline-surface" />
          <AppWindow x={56} y={154} size={24} strokeWidth={1.4} aria-hidden />
          <circle cx="412" cy="166" r="20" className="hairline-surface" />
          <Database x={400} y={154} size={24} strokeWidth={1.4} aria-hidden />
        </g>
        <g
          fill="currentColor"
          className="hairline-label font-mono"
          fontSize="10"
          textAnchor="middle"
        >
          <text x="240" y="22">
            YOUR COMPONENTS
          </text>
          <text x="298" y="65" fontSize="8" opacity=".75">
            Local UI
          </text>
          <text x="68" y="203">
            YOUR THEME
          </text>
          <text x="68" y="215" fontSize="8" opacity=".75">
            Design tokens
          </text>
          <text x="412" y="203">
            YOUR DATA
          </text>
          <text x="412" y="215" fontSize="8" opacity=".75">
            API · storage
          </text>
          <text x="240" y="318">
            YOUR RULES
          </text>
          <text x="303" y="283" fontSize="8" opacity=".75">
            Domain logic
          </text>
          <text x="248" y="126" fontSize="9">
            FEATURE SOURCE
          </text>
        </g>
      </svg>
    </IllustrationFrame>
  );
}

export function InstallationIllustration() {
  return (
    <IllustrationFrame caption="SAME SOURCE · YOUR STRUCTURE">
      <svg
        viewBox="27 7 426 297"
        role="img"
        aria-labelledby="installation-title"
        className="hairline-art block w-full text-muted-foreground"
        fill="none"
      >
        <title id="installation-title">
          The registry installs the same feature source in a single app or in a feature workspace in
          a monorepo
        </title>
        <g stroke="currentColor" strokeWidth=".9" strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M204 30Q204 25 209 25H271Q276 25 276 30V76Q276 81 271 81H209Q204 81 204 76Z"
            className="hairline-surface"
          />
          <path
            d="M240 81v30Q240 119 232 119H120Q112 119 112 127v24M240 111Q240 119 248 119H360Q368 119 368 127v24"
            strokeDasharray="3 4"
          />
          <path
            d="M240 81v30Q240 119 232 119H120Q112 119 112 127v24M240 111Q240 119 248 119H360Q368 119 368 127v24"
            className="hairline-particle"
            {...hairline}
          />
          <path d="m106 146 6 6 6-6m244 0 6 6 6-6" />
          <rect x="39" y="155" width="146" height="136" rx="9" className="hairline-surface" />
          <rect x="295" y="155" width="146" height="136" rx="9" className="hairline-surface" />
          <path d="M39 177h146M295 177h146M54 168h3m5 0h3m5 0h3M310 168h3m5 0h3m5 0h3M65 218v48h10M65 232h10M65 249h10M321 218v48h10M321 232h10M321 249h10" />
          <rect x="79" y="237" width="100" height="17" rx="6" className="hairline-fill" />
          <rect x="335" y="254" width="100" height="17" rx="6" className="hairline-fill" />
          <Folder x={55} y={194} size={20} strokeWidth={1.4} aria-hidden />
          <Folder x={311} y={194} size={20} strokeWidth={1.4} aria-hidden />
          {[223, 240, 257].map((y) => (
            <Folder key={`app-${y}`} x={81} y={y} size={12} strokeWidth={1.4} aria-hidden />
          ))}
          {[223, 240, 257].map((y) => (
            <Folder key={`workspace-${y}`} x={337} y={y} size={12} strokeWidth={1.4} aria-hidden />
          ))}
          <path d="M65 249h10M321 266h10" className="hairline-signal" />
          <FileCode2 x={227} y={34} size={26} strokeWidth={1.4} aria-hidden />
        </g>
        <g fill="currentColor" className="hairline-label font-mono" fontSize="10">
          <text x="240" y="17" textAnchor="middle">
            REGISTRY ITEM
          </text>
          <text x="240" y="73" textAnchor="middle" fontSize="7.5" opacity=".75">
            source + deps
          </text>
          <text x="120" y="169" textAnchor="middle" fontSize="9">
            SINGLE APP
          </text>
          <text x="376" y="169" textAnchor="middle" fontSize="9">
            MONOREPO
          </text>
          <text x="84" y="208">
            src/
          </text>
          <text x="97" y="232">
            components/
          </text>
          <text x="97" y="249">
            features/
          </text>
          <text x="97" y="266">
            app/
          </text>
          <text x="80" y="286" fontSize="7.5" opacity=".75">
            APP-LOCAL SOURCE
          </text>
          <text x="340" y="208">
            workspace/
          </text>
          <text x="353" y="232">
            apps/
          </text>
          <text x="353" y="249">
            packages/
          </text>
          <text x="353" y="266">
            features/
          </text>
          <text x="336" y="286" fontSize="7.5" opacity=".75">
            FEATURE WORKSPACE
          </text>
        </g>
      </svg>
    </IllustrationFrame>
  );
}

export function RegistryIllustration() {
  return (
    <IllustrationFrame caption="LEARN · CONFIGURE · INSTALL">
      <svg
        viewBox="42 8 398 285"
        role="img"
        aria-labelledby="registry-diagram-title"
        className="hairline-art block w-full text-muted-foreground"
        fill="none"
      >
        <title id="registry-diagram-title">
          Read documentation, configure the registry, and install reusable source code
        </title>
        <g stroke="currentColor" strokeWidth=".9" strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M55 63Q55 55 63 55H162Q170 55 170 63V172Q170 180 162 180H63Q55 180 55 172Z"
            className="hairline-surface"
          />
          <path
            d="M171 117h35Q214 117 214 109V73Q214 65 222 65h65m-5-5 5 5-5 5"
            strokeDasharray="3 4"
          />
          <path
            d="M171 117h35Q214 117 214 109V73Q214 65 222 65h65M336 94v70"
            className="hairline-particle"
            {...hairline}
          />
          <rect x="247" y="168" width="178" height="95" rx="9" className="hairline-surface" />
          <rect x="253" y="195" width="42" height="39" rx="6" className="hairline-fill" />
          <rect x="300" y="203" width="113" height="22" rx="6" className="hairline-fill" />
          <path d="M247 189h178M261 179h3m5 0h3m5 0h3M304 208h98M304 219h57M261 242h141M336 94v70m-5-5 5 5 5-5" />
          <rect x="292" y="36" width="88" height="58" rx="9" className="hairline-surface" />
          <Package x={307} y={50} size={24} strokeWidth={1.4} aria-hidden />
          <path d="M337 56h27M337 66h21" />
          <FileText x={99} y={65} size={26} strokeWidth={1.4} aria-hidden />
          <path d="M72 107h80M72 120h64M72 133h80M72 146h53M72 159h75" />
          <Terminal x={261} y={202} size={26} strokeWidth={1.4} aria-hidden />
          <path
            d="M72 107h80M72 133h80M304 208h98M304 219h57M337 66h21"
            className="hairline-signal"
          />
        </g>
        <g
          fill="currentColor"
          className="hairline-label font-mono"
          fontSize="10"
          textAnchor="middle"
        >
          <text x="112" y="198">
            01 · DOCUMENTATION
          </text>
          <text x="112" y="211" fontSize="8" opacity=".75">
            Requirements · usage
          </text>
          <text x="336" y="26">
            02 · REGISTRY
          </text>
          <text x="336" y="84" fontSize="8" opacity=".75">
            Files · deps
          </text>
          <text x="336" y="281">
            03 · YOUR CODEBASE
          </text>
        </g>
      </svg>
    </IllustrationFrame>
  );
}
