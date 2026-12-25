import { buttonVariants } from "@packages/ui/components/button";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-start justify-center gap-5 px-6">
      <span className="font-mono text-sm text-link">404</span>
      <h1 className="text-3xl font-semibold tracking-tight">Page not found.</h1>
      <p className="text-muted-foreground">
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
