import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect } from "react";

export function Blobs() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 40, damping: 20 });
  const sy = useSpring(my, { stiffness: 40, damping: 20 });

  const x1 = useTransform(sx, (v) => v * 28);
  const y1 = useTransform(sy, (v) => v * 28);
  const x2 = useTransform(sx, (v) => v * -20);
  const y2 = useTransform(sy, (v) => v * -20);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [mx, my]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <motion.div
        style={{ x: x1, y: y1 }}
        className="absolute -left-24 -top-28 size-[420px] rounded-full bg-primary/18 blur-[110px] animate-float"
      />
      <motion.div
        style={{ x: x2, y: y2 }}
        className="absolute -right-20 top-10 size-[380px] rounded-full bg-cyan/20 blur-[110px] animate-float [animation-delay:2s]"
      />
      <motion.div
        style={{ x: x2, y: y1 }}
        className="absolute bottom-0 left-1/3 size-[320px] rounded-full bg-[color:var(--secondary-foreground)]/5 blur-[100px] animate-float [animation-delay:4s]"
      />
    </div>
  );
}