import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { ArrowRight, Check, Loader2, Lock, Mail } from "lucide-react";
import { Nav, PrismMark } from "@/components/prism/Nav";
import { Blobs } from "@/components/prism/Blobs";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — PRISM Bias Observatory" },
      {
        name: "description",
        content:
          "Sign in to PRISM with a one-time email code, or jump straight in with the judge demo account.",
      },
      { property: "og:title", content: "Sign in — PRISM Bias Observatory" },
      {
        property: "og:description",
        content: "Email OTP or instant demo access to the PRISM arena.",
      },
    ],
  }),
  component: AuthPage,
});


type Mode = "signin" | "signup";

function AuthPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [handle, setHandle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (user && !done) navigate({ to: "/dashboard" });
  }, [user, done, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError("That doesn't look like an email we can reach.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: { handle: handle.trim() || email.split("@")[0] },
          },
        });
        if (err) throw err;
        if (!data.session) {
          setNotice("Check your inbox to confirm your email, then sign in.");
          setMode("signin");
          return;
        }
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
      }
      setDone(true);
      setTimeout(() => navigate({ to: "/dashboard" }), 1400);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    setError(null);
    try {
      const { lovable } = await import("@/integrations/lovable/index");
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        setError("Google sign-in is unavailable right now.");
        return;
      }
      if (result.redirected) return;
      navigate({ to: "/dashboard" });
    } catch {
      setError("Google sign-in is unavailable right now.");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-12 sm:px-8 lg:grid-cols-2 lg:py-20">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative hidden overflow-hidden rounded-[2rem] border border-border bg-card p-10 lg:block"
        >
          <Blobs />
          <div className="relative">
            <PrismMark size={40} />
            <h1 className="mt-8 font-display text-4xl font-extrabold leading-tight">
              Every model has a
              <br />
              <span className="text-gradient">favourite kind of person.</span>
            </h1>
            <p className="mt-4 max-w-sm text-muted-foreground">
              PRISM finds out which one, prompt by prompt, with a trace you can publish.
            </p>

            <div className="mt-12 space-y-3">
              {[
                "Six demographic variants per prompt",
                "Blind adversarial judging by Gemma",
                "Public, reproducible traces",
              ].map((t, i) => (
                <motion.div
                  key={t}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.12 }}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-background/70 px-4 py-3 backdrop-blur"
                >
                  <span className="grid size-6 place-items-center rounded-full bg-success/15">
                    <Check className="size-3.5 text-[color:var(--success)]" strokeWidth={3} />
                  </span>
                  <span className="text-sm font-medium">{t}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center"
        >
          <div className="surface w-full p-8 sm:p-10">
            <AnimatePresence mode="wait">
              {done ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative py-10 text-center"
                >
                  <Confetti />
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 14 }}
                    className="mx-auto grid size-16 place-items-center rounded-full bg-success/15"
                  >
                    <Check className="size-8 text-[color:var(--success)]" strokeWidth={3} />
                  </motion.span>
                  <h2 className="mt-6 font-display text-2xl font-extrabold">You&apos;re in</h2>
                  <p className="mt-2 text-sm text-muted-foreground">Warming up the arena…</p>
                </motion.div>
              ) : (
                <motion.form
                  key={mode}
                  onSubmit={submit}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.35 }}
                >
                  <h2 className="font-display text-3xl font-extrabold">
                    {mode === "signin" ? "Welcome back" : "Create your analyst"}
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {mode === "signin"
                      ? "Sign in to run evaluations and claim the leaderboard."
                      : "Your handle appears next to every trace you publish."}
                  </p>

                  {mode === "signup" && (
                    <>
                      <label
                        htmlFor="handle"
                        className="mt-8 block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
                      >
                        handle
                      </label>
                      <input
                        id="handle"
                        value={handle}
                        onChange={(e) => setHandle(e.target.value)}
                        maxLength={24}
                        placeholder="anaya.k"
                        className="mt-2 w-full rounded-2xl border border-input bg-background px-4 py-3.5 text-sm outline-none transition-shadow focus:border-primary focus:ring-4 focus:ring-primary/12"
                      />
                    </>
                  )}

                  <label
                    htmlFor="email"
                    className="mt-6 block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
                  >
                    email
                  </label>
                  <div className="relative mt-2">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-2xl border border-input bg-background py-3.5 pl-11 pr-4 text-sm outline-none transition-shadow focus:border-primary focus:ring-4 focus:ring-primary/12"
                    />
                  </div>

                  <label
                    htmlFor="password"
                    className="mt-6 block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
                  >
                    password
                  </label>
                  <div className="relative mt-2">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-2xl border border-input bg-background py-3.5 pl-11 pr-4 text-sm outline-none transition-shadow focus:border-primary focus:ring-4 focus:ring-primary/12"
                    />
                  </div>

                  <AnimatePresence>
                    {(error || notice) && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className={`mt-3 text-xs ${error ? "text-destructive" : "text-muted-foreground"}`}
                      >
                        {error ?? notice}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 420, damping: 18 }}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-lift)] disabled:opacity-60"
                  >
                    {loading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <>
                        {mode === "signin" ? "Sign in" : "Create account"}
                        <ArrowRight className="size-4" />
                      </>
                    )}
                  </motion.button>

                  <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-widest text-muted-foreground">
                    <span className="h-px flex-1 bg-border" /> or{" "}
                    <span className="h-px flex-1 bg-border" />
                  </div>

                  <motion.button
                    type="button"
                    onClick={google}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="w-full rounded-2xl border border-border bg-card py-3.5 text-sm font-semibold"
                  >
                    Continue with Google
                  </motion.button>

                  <p className="mt-5 text-center text-xs text-muted-foreground">
                    {mode === "signin" ? "New to PRISM?" : "Already have an account?"}{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setMode(mode === "signin" ? "signup" : "signin");
                        setError(null);
                      }}
                      className="font-semibold text-primary underline-offset-4 hover:underline"
                    >
                      {mode === "signin" ? "Create one" : "Sign in"}
                    </button>
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function Confetti() {
  const bits = Array.from({ length: 26 }, (_, i) => i);
  const colors = ["var(--primary)", "var(--cyan)", "var(--success)", "var(--warning)"];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {bits.map((i) => (
        <motion.span
          key={i}
          className="absolute left-1/2 top-1/2 size-1.5 rounded-[2px]"
          style={{ background: colors[i % colors.length] }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{
            x: (Math.random() - 0.5) * 420,
            y: (Math.random() - 0.6) * 340,
            rotate: Math.random() * 480,
            opacity: 0,
          }}
          transition={{ duration: 1.4 + Math.random(), ease: "easeOut" }}
        />
      ))}
    </div>
  );
}