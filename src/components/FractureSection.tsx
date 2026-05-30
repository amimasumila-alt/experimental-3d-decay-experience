import { useRef, useState } from "react";
import { audio } from "../audio";
import { useStore } from "../store";
import { GlitchText } from "./GlitchText";

export default function FractureSection({
  title,
  body,
  index,
}: {
  title: string;
  body: string;
  index: number;
}) {
  const [progress, setProgress] = useState(0);
  const [broken, setBroken] = useState(false);
  const scraping = useRef(false);
  const lastSound = useRef(0);
  const addAggression = useStore((s) => s.addAggression);
  const addFracture = useStore((s) => s.addFracture);

  // jagged unique fracture map
  const cracks = useRef(
    Array.from({ length: 7 }, () => ({
      x1: Math.random() * 100,
      y1: Math.random() * 100,
      x2: Math.random() * 100,
      y2: Math.random() * 100,
    }))
  ).current;

  const scrape = () => {
    if (broken) return;
    setProgress((p) => {
      const np = Math.min(1, p + 0.018);
      if (np >= 1 && p < 1) {
        setBroken(true);
        audio.groan(1.2);
        addFracture();
        addAggression(60);
      }
      return np;
    });
    addAggression(2);
    const now = performance.now();
    if (now - lastSound.current > 220) {
      lastSound.current = now;
      audio.groan(0.4);
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-2xl">
      {/* revealed content */}
      <div
        className={`border border-[#9d4edd]/30 bg-black/60 p-8 transition-opacity duration-1000 ${
          broken ? "opacity-100" : "opacity-0"
        }`}
      >
        <h2 className="curse text-3xl md:text-5xl text-[#d1ff47]">
          <GlitchText text={title} scatter />
        </h2>
        <p className="ocr mt-2 text-[#9d4edd]">
          SECTOR {String(index + 1).padStart(2, "0")} // UNSEALED
        </p>
        <p className="mt-6 font-mono text-sm leading-relaxed text-[#a9a9a9]">
          {body}
        </p>
      </div>

      {/* obsidian plating */}
      {!broken && (
        <div
          className="absolute inset-0 cursor-none select-none overflow-hidden"
          onPointerDown={() => (scraping.current = true)}
          onPointerUp={() => (scraping.current = false)}
          onPointerLeave={() => (scraping.current = false)}
          onPointerMove={() => scraping.current && scrape()}
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(135deg,#0a0a0a,#141414 40%,#050505)",
              boxShadow: "inset 0 0 60px rgba(0,0,0,0.9)",
            }}
          />
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            {cracks.map((c, i) => (
              <line
                key={i}
                x1={c.x1}
                y1={c.y1}
                x2={c.x2}
                y2={c.y2}
                stroke="#d1ff47"
                strokeWidth={0.3}
                opacity={progress * (0.3 + Math.random() * 0.7)}
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <p className="ocr text-[#a9a9a9]">
              ENTOMBED // CLAW TO UNSEAL
            </p>
            <div className="mt-3 h-[2px] w-40 bg-[#9d4edd]/20">
              <div
                className="h-full bg-[#ff1a1a]"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
            <p className="mt-3 curse text-2xl text-[#a9a9a9]/40">{title}</p>
          </div>
        </div>
      )}
    </div>
  );
}
