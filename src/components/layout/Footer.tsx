export default function Footer() {
  return (
    <footer className="border-t border-border/40 py-6 md:py-8">
      <div className="container flex flex-col items-center justify-center gap-4 md:flex-row md:justify-between max-w-screen-2xl">
        <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
          Built by{' '}
          <a
            href="https://img.gg" // Placeholder link, replace if necessary
            target="_blank"
            rel="noreferrer"
            className="font-medium underline underline-offset-4 hover:text-primary"
          >
            IMG | Independent Media Group
          </a>
          .
        </p>
        <p className="text-center text-sm text-muted-foreground md:text-right">
          © {new Date().getFullYear()} MechaSoul: HyperForge Protocol. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
