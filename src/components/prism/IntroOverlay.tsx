import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { SplashScreen } from "./SplashScreen";

const KEY = "prism-intro-seen";

export function IntroOverlay({
  force = false,
  onFinish,
}: {
  force?: boolean;
  onFinish?: () => void;
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!force && sessionStorage.getItem(KEY)) return;
    setShow(true);
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [force]);

  const finish = () => {
    sessionStorage.setItem(KEY, "1");
    document.body.style.overflow = "";
    setShow(false);
    onFinish?.();
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[100]"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        >
          <SplashScreen onDone={finish} />
          <button
            onClick={finish}
            className="absolute bottom-6 right-6 z-10 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white/80 backdrop-blur transition hover:bg-white/20"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
