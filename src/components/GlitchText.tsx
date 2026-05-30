import { useEffect, useRef, useState } from "react";

const GLYPHS = "█▓▒░01ⵉⵎⵣ#@%&/\\<>{}[]ΛΞΨΩ†‡";

export function GlitchText({
  text,
  className = "",
  scatter = false,
}: {
  text: string;
  className?: string;
  scatter?: boolean;
}) {
  const [display, setDisplay] = useState(text);
  const hovering = useRef(false);

  useEffect(() => setDisplay(text), [text]);

  useEffect(() => {
    if (!scatter) return;
    let raf = 0;
    const tick = () => {
      if (hovering.current) {
        // dissolve into static the moment you try to read it fully
        const out = text
          .split("")
          .map((c) =>
            c === " "
              ? " "
              : Math.random() < 0.5
                ? GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
                : c
          )
          .join("");
        setDisplay(out);
      } else {
        setDisplay(text);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, scatter]);

  return (
    <span
      className={`glitch ${className}`}
      data-text={display}
      onPointerEnter={() => (hovering.current = true)}
      onPointerLeave={() => (hovering.current = false)}
    >
      {display}
    </span>
  );
}
