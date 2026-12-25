import Link from "next/link";
import { LambdaIcon } from "../brand/index";
import { githubUrl, siteRoutes } from "../navigation/index";

export function LandingFooter() {
  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-7 px-6 py-9 sm:grid-cols-[1fr_auto_auto] sm:gap-12">
        <div className="max-w-xs">
          <Link
            href={siteRoutes.home.href}
            className="inline-flex items-center gap-2 text-sm font-semibold"
          >
            <LambdaIcon className="size-4 text-primary" /> Feature Kits
          </Link>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Reusable application features. Open source, yours to own.
          </p>
        </div>
        <nav aria-label="Footer resources" className="space-y-2 text-sm">
          <p className="font-medium">Resources</p>
          <Link
            href={siteRoutes.docs.href}
            className="block text-muted-foreground hover:text-foreground"
          >
            Documentation
          </Link>
          <Link
            href={siteRoutes.kits.href}
            className="block text-muted-foreground hover:text-foreground"
          >
            Kit catalog
          </Link>
        </nav>
        <nav aria-label="Footer project links" className="space-y-2 text-sm">
          <p className="font-medium">Project</p>
          <a
            href={githubUrl}
            target="_blank"
            rel="noreferrer"
            className="block text-muted-foreground hover:text-foreground"
          >
            GitHub
          </a>
          <Link
            href="/docs/contributing/authoring"
            className="block text-muted-foreground hover:text-foreground"
          >
            Contributing
          </Link>
        </nav>
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-6 py-4 text-xs text-muted-foreground">
          <span>Feature Kits</span>
          <a
            href={`${githubUrl}/blob/main/LICENSE`}
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground"
          >
            MIT License
          </a>
        </div>
      </div>
    </footer>
  );
}
