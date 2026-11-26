"use client";

import { memo, useEffect, useRef, useState } from "react";

function ScrollGlow() {
  const [active, setActive] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleWheel = () => {
      setActive(true);

      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setActive(false);
      }, 600);
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    return () => {
      window.removeEventListener("wheel", handleWheel);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-visible">
      <div
        className="absolute top-[78%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] h-[500px] transition-all"
        style={{
          background: "radial-gradient(ellipse at center, rgba(0, 190, 255, 0.2) 0%, rgba(1, 113, 194, 0.05) 50%, transparent 80%)",
          opacity: active ? 1 : 0,
          transform: active ? "translate(-50%, -50%) scale(1.05)" : "translate(-50%, -50%) scale(0.95)",
          transitionDuration: active ? "500ms" : "900ms",
          transitionTimingFunction: "ease-out",
        }}
      />
    </div>
  );
}

export default memo(ScrollGlow);
