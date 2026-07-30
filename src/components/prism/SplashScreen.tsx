import { motion } from "motion/react";
import { useEffect, useState } from "react";

const letters = ["P", "R", "I", "S", "M"];

function Logo({ isTransitioning }: { isTransitioning: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
      <motion.div
        animate={{ scale: isTransitioning ? 120 : 1, x: isTransitioning ? 2450 : 0 }}
        transition={{ duration: 1.75, ease: "easeInOut" }}
        style={{ transformOrigin: "center center" }}
      >
        <motion.h1
          className="flex font-display text-7xl font-extrabold tracking-[0.18em] text-white md:text-8xl"
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.18 } } }}
        >
          {letters.map((letter, index) => (
            <motion.span
              key={index}
              variants={{
                hidden: { y: -180, opacity: 0, scale: 0.95 },
                visible: {
                  y: 0,
                  opacity: 1,
                  scale: 1,
                  transition: { type: "spring", stiffness: 90, damping: 16 },
                },
              }}
            >
              {letter}
            </motion.span>
          ))}
        </motion.h1>
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: isTransitioning ? 0 : 1, y: 0 }}
        transition={{ delay: isTransitioning ? 0 : 0.9, duration: 0.6 }}
        className="mt-8 text-lg uppercase tracking-widest text-gray-300"
      >
        AI Bias Observatory for India
      </motion.p>
    </div>
  );
}

export function SplashScreen({ onDone }: { onDone?: () => void }) {
  const [showLogo, setShowLogo] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShowLogo(true), 3000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!showLogo) return;
    const t = setTimeout(() => setIsTransitioning(true), 2500);
    return () => clearTimeout(t);
  }, [showLogo]);

  useEffect(() => {
    if (!isTransitioning || !onDone) return;
    const t = setTimeout(onDone, 1600);
    return () => clearTimeout(t);
  }, [isTransitioning, onDone]);

  return (
    <main
      className="relative flex h-screen w-screen items-center overflow-hidden"
      style={{
        background: "radial-gradient(circle at center, #101622 0%, #05070A 45%, #000000 100%)",
      }}
    >
      {/* Light bloom */}
      <div className="absolute left-1/4 top-1/2 size-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-200/20 blur-3xl" />

      {/* Light source */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: [0, 1, 1, 0], scale: [0, 1, 1, 0.5] }}
        transition={{ times: [0, 0.2, 0.75, 1], duration: 3.7, ease: "easeInOut" }}
        className="absolute left-[28%] top-[52%] size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_50px_rgba(255,255,255,1)]"
      />

      {/* Beam */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 1.2, duration: 1.3, ease: "easeInOut" }}
        style={{ transformOrigin: "left center", filter: "blur(0.3px)" }}
        className="absolute left-1/2 top-[52%] h-[2px] w-[43vw] -translate-x-1/2 rounded-full bg-gradient-to-r from-blue-100 via-white to-blue-100 shadow-[0_0_60px_rgba(180,220,255,.85)]"
      />

      {showLogo && <Logo isTransitioning={isTransitioning} />}
    </main>
  );
}
