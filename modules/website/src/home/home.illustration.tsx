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
          <path d="M65 73V267M345 73V267M205 117V313" {...hairline} />
        </g>
        <path d="M65 267V73M345 269V73M205 313V117" className="hairline-particle" {...hairline} />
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
            rx="4"
            className="hairline-surface"
            {...hairline}
          />
          <path
            d="M70 8V132M8 70H132M6 6H134V134H6Z"
            className="hairline-reference"
            {...hairline}
          />
          <path
            d="M12 11H58M84 11H128M12 77H58M84 77H128M12 130H58M84 130H128"
            className="hairline-reference"
            {...hairline}
          />
          <rect
            x="12"
            y="16"
            width="46"
            height="12"
            rx="3"
            className="hairline-fill"
            {...hairline}
          />
          <path d="M18 22H44M12 39H40" opacity=".7" {...hairline} />
          <rect x="12" y="46" width="46" height="13" rx="2" {...hairline} />
          <path d="M18 52H40" {...hairline} />
          <rect x="84" y="16" width="11" height="11" rx="2" {...hairline} />
          <path d="m87 21 2 2 4-4M102 21H125" {...hairline} />
          <path d="M18 22H44M18 52H40M18 91H35" className="hairline-signal" {...hairline} />
          <path
            d="M87 31h27M87 65h41M12 105h22M113 112h15"
            className="hairline-reference"
            {...hairline}
          />
          <rect
            x="84"
            y="38"
            width="31"
            height="13"
            rx="6.5"
            className="hairline-fill"
            {...hairline}
          />
          <circle cx="108" cy="44.5" r="3.5" {...hairline} />
          <path d="M84 58H125" opacity=".5" {...hairline} />
          <rect
            x="12"
            y="84"
            width="46"
            height="15"
            rx="2"
            className="hairline-fill"
            {...hairline}
          />
          <path d="M18 91H35M47 89l4 3-4 3M12 111H58M12 120H45" {...hairline} />
          <circle cx="96" cy="97" r="11" {...hairline} />
          <path d="M92 97h8M96 93v8" {...hairline} />
          <rect x="113" y="86" width="15" height="22" rx="3" {...hairline} />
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
            rx="4"
            className="hairline-surface"
            {...hairline}
          />
          <rect
            x="8"
            y="10"
            width="57"
            height="120"
            rx="4"
            className="hairline-fill"
            {...hairline}
          />
          <path d="M15 24H50M15 37H43M15 68H44" {...hairline} />
          <path
            d="M15 18H34M15 63H52M15 99H58M82 16H115M82 30H126M82 121H124"
            className="hairline-reference"
            {...hairline}
          />
          <path
            d="M20 51H45M20 82H38M88 65H96M106 84H119"
            className="hairline-signal"
            {...hairline}
          />
          <rect x="15" y="43" width="43" height="16" rx="2" {...hairline} />
          <path d="M20 51H45" opacity=".7" {...hairline} />
          <rect x="15" y="74" width="43" height="16" rx="2" {...hairline} />
          <path d="M20 82H38" opacity=".7" {...hairline} />
          <rect
            x="15"
            y="107"
            width="30"
            height="12"
            rx="2"
            className="hairline-fill"
            {...hairline}
          />
          <rect x="75" y="10" width="57" height="120" rx="4" {...hairline} />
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
            rx="4"
            className="hairline-surface"
            {...hairline}
          />
          <rect x="8" y="9" width="124" height="122" rx="3" {...hairline} />
          <path d="M8 25H132M38 25V131" {...hairline} />
          <path
            d="M15 102H30M15 115H30M45 61H125M51 115H74M94 115H118M78 35V53M104 35V53"
            className="hairline-reference"
            {...hairline}
          />
          <path d="M51 42H82M94 84H119M51 96H75" className="hairline-signal" {...hairline} />
          <circle cx="15" cy="17" r="2" fill="currentColor" stroke="none" />
          <path d="M22 17H54M109 17H125" opacity=".7" {...hairline} />
          <path d="M15 38H30M15 51H30M15 64H30M15 77H30M15 90H30" opacity=".65" {...hairline} />
          <rect
            x="45"
            y="33"
            width="80"
            height="24"
            rx="3"
            className="hairline-fill"
            {...hairline}
          />
          <path d="M51 42H82M51 49H115" opacity=".75" {...hairline} />
          <rect
            x="45"
            y="65"
            width="36"
            height="58"
            rx="3"
            className="hairline-fill"
            {...hairline}
          />
          <rect x="88" y="65" width="37" height="58" rx="3" {...hairline} />
          <path
            d="M51 75H72M51 84H75M51 96H75M51 107H65M94 75H116M94 84H119M94 95H119M94 107H112"
            opacity=".75"
            {...hairline}
          />
        </g>
        <g stroke="currentColor" strokeWidth=".8" opacity=".65">
          <path
            d="M345 73H365L379 59H392M345 171H365L379 157H392M345 269H365L379 255H392"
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
          <rect x="161" y="111" width="158" height="108" rx="6" className="hairline-surface" />
          <path d="M161 133h158M180 123h3m5 0h3m5 0h3M184 158l-10 9 10 9m20-18 10 9-10 9M194 153l-5 28M228 156h67M228 169h48M228 182h56M178 198h118" />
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
          <path d="M230 51l10-6 10 6-10 6-10-6m0 6 10 6 10-6" />
          <path
            d="M169 138h142M169 188h142M171 204h83M171 210h120M198 143v40M220 147v35M305 141v42M132 52H211M269 52h79M132 52v74M348 52v74M112 213H155m170 0h43M113 219h42m170 0h43M240 80v12M240 237v16"
            className="hairline-reference"
          />
          <path d="M228 156h67M228 169h48M228 182h56" className="hairline-signal" />
          <circle cx="240" cy="281" r="20" className="hairline-surface" />
          <path d="M232 274h16v14h-16zm4-4v5m8-5v5m-8 13v4m8-4v4" />
          <circle cx="68" cy="166" r="20" className="hairline-surface" />
          <rect x="58" y="157" width="20" height="18" rx="2" className="hairline-fill" />
          <path d="M58 163h20m-13 0v12" />
          <circle cx="412" cy="166" r="20" className="hairline-surface" />
          <ellipse cx="412" cy="160" rx="10" ry="4" className="hairline-fill" />
          <path d="M402 160v12c0 5 20 5 20 0v-12m-20 6c0 5 20 5 20 0" />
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
            d="M217 25h46l13 13v43h-72V25zm46 0v13h13M217 50h46m-46 12h34"
            className="hairline-surface"
          />
          <path d="M240 81v38H112v32m128-32h128v32" strokeDasharray="3 4" />
          <path d="M240 81v38H112v32M240 119h128v32" className="hairline-particle" {...hairline} />
          <path d="m106 146 6 6 6-6m244 0 6 6 6-6" />
          <rect x="39" y="155" width="146" height="136" rx="5" className="hairline-surface" />
          <rect x="295" y="155" width="146" height="136" rx="5" className="hairline-surface" />
          <path d="M39 177h146M295 177h146M54 168h3m5 0h3m5 0h3M310 168h3m5 0h3m5 0h3M55 196h7l4 4h12v10H55zM311 196h7l4 4h12v10h-23zM65 218v48h10M65 232h10M65 249h10M321 218v48h10M321 232h10M321 249h10" />
          <rect x="79" y="237" width="100" height="17" rx="2" className="hairline-fill" />
          <rect x="335" y="254" width="100" height="17" rx="2" className="hairline-fill" />
          <path d="M82 223h9v11h-9zm0 17h9v11h-9zm0 17h9v11h-9zm256-34h9v11h-9zm0 17h9v11h-9zm0 17h9v11h-9z" />
          <path
            d="M45 184H179M301 184H435M45 278H179M301 278H435M52 286H65M308 286H321"
            className="hairline-reference"
          />
          <path d="M65 249h10M321 266h10M217 50h46" className="hairline-signal" />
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
            d="M55 55h100l15 15v110H55zM155 55v15h15M72 84h68M72 98h80M72 112h64M72 126h80M72 140h53M72 154h75"
            className="hairline-surface"
          />
          <path d="M171 117h43V65h73m-5-5 5 5-5 5" strokeDasharray="3 4" />
          <path d="M171 117h43V65h73M336 94v70" className="hairline-particle" {...hairline} />
          <rect x="247" y="168" width="178" height="95" rx="5" className="hairline-surface" />
          <rect x="253" y="195" width="42" height="39" rx="3" className="hairline-fill" />
          <rect x="300" y="203" width="113" height="22" rx="3" className="hairline-fill" />
          <path d="M247 189h178M261 179h3m5 0h3m5 0h3m-17 29 8 7-8 7m15 0h13M304 208h98M304 219h57M261 242h141M336 94v70m-5-5 5 5 5-5" />
          <rect x="292" y="36" width="88" height="58" rx="4" className="hairline-surface" />
          <path d="m307 64 10-9 10 9-10 9-10-9m24-9h32m-32 10h23m-23 10h29" />
          <path
            d="M65 76h90M65 167h90M257 197h157M257 250h104M305 226h90M305 233h73M297 43H374"
            className="hairline-reference"
          />
          <path
            d="M72 98h80M72 126h80M304 208h98M304 219h57M331 65h23"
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
