import { buttonVariants } from "@packages/ui/components/button";
import Link from "next/link";

export default function NotFound() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="site-container section-space flex min-h-[55vh] flex-col items-start justify-center gap-5"
    >
      <span className="font-mono text-sm text-link">404</span>
      <h1 className="text-3xl font-semibold tracking-tight">Page not found.</h1>
      <p className="max-w-lg text-muted-foreground">
        This page may have moved or isn't published yet. Browse the documentation to find the
        current resources.
      </p>
      <div className="flex flex-wrap gap-2">
        <Link href="/docs" className={buttonVariants({ size: "default" })}>
          Documentation
        </Link>
        <Link href="/" className={buttonVariants({ size: "default", variant: "outline" })}>
          Go home
        </Link>
      </div>
    </main>
  );
}
