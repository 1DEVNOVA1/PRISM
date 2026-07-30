import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useAuth } from "@/hooks/useAuth";

const baseLinks = [
  { to: "/", label: "Observatory" },
  { to: "/dashboard", label: "Arena" },
] as const;

export function Nav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, signOut } = useAuth();
  const links = user
    ? baseLinks
    : ([...baseLinks, { to: "/auth", label: "Sign in" }] as const);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/70 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <PrismMark />
          <span className="font-display text-[17px] font-extrabold tracking-tight">
            PRISM
          </span>
          <span className="hidden rounded-full border border-border bg-card px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground sm:inline">
            v0.9 beta
          </span>
        </Link>

        <div className="flex items-center gap-1">
          {links.map((l) => {
            const active = pathname === l.to;
            return (
              <Link
                key={l.to}
                to={l.to}
                className="relative rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-primary"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className={active ? "text-foreground" : undefined}>{l.label}</span>
              </Link>
            );
          })}
          {user && (
            <button
              onClick={() => signOut()}
              className="ml-1 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              Sign out
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}

export function PrismMark({ size = 26 }: { size?: number }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      initial={{ rotate: -8, opacity: 0 }}
      animate={{ rotate: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 18 }}
      aria-hidden
    >
      <defs>
        <linearGradient id="pm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--primary)" />
          <stop offset="100%" stopColor="var(--cyan)" />
        </linearGradient>
      </defs>
      <path d="M16 3 L29 27 H3 Z" stroke="url(#pm)" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M16 3 V27" stroke="var(--primary)" strokeWidth="1.1" opacity="0.45" />
      <path d="M9.5 27 L22.5 12" stroke="var(--cyan)" strokeWidth="1.1" opacity="0.55" />
    </motion.svg>
  );
}