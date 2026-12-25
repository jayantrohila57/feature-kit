import { getRegisteredKitCount } from "@modules/registry";
import { Button } from "@packages/ui/components/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { LandingFooter } from "./components/landing-footer";

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-20 sm:py-28">
        <section className="max-w-2xl space-y-5">
          <p className="text-sm font-medium text-primary">Open-source feature library</p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Feature Kits.</h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            Reusable features for React and Next.js applications, built on shared UI primitives and
            distributed through a shadcn registry.
          </p>
          <Button render={<Link href="/docs" />} nativeButton={false}>
            Documentation <ArrowRight className="size-4" />
          </Button>
        </section>
        <section className="mt-16 border-t border-border pt-8" aria-labelledby="kits-heading">
          <div className="flex items-center justify-between gap-4">
            <h2 id="kits-heading" className="text-xl font-medium">
              Kits
            </h2>
            <span className="text-sm text-muted-foreground">
              {getRegisteredKitCount()} registered
            </span>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">No kits registered yet.</p>
        </section>
      </main>
      <LandingFooter />
    </div>
  );
}
