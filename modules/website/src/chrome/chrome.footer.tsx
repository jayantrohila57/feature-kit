import { githubUrl } from "../navigation/index";

export function LandingFooter() {
  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-5 text-sm text-muted-foreground">
        <span>Feature Kits · MIT License</span>
        <a href={githubUrl} target="_blank" rel="noreferrer" className="hover:text-foreground">
          GitHub
        </a>
      </div>
    </footer>
  );
}
