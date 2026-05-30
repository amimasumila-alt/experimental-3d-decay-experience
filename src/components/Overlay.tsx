import { useState } from "react";
import { useStore } from "../store";
import { audio } from "../audio";
import { cam } from "../camera";
import { SECTIONS } from "../content";
import FractureSection from "./FractureSection";
import { GlitchText } from "./GlitchText";

function Gate() {
  const begin = useStore((s) => s.begin);
  const setCam = useStore((s) => s.setCam);
  const [arming, setArming] = useState(false);

  const enter = async () => {
    setArming(true);
    await audio.resume();
    audio.start();
    // optional intrusions — fail silently
    audio.enableMic();
    const ok = await cam.enable();
    setCam(ok);
    setTimeout(() => begin(), 400);
  };

  return (
    <div className="fixed inset-0 z-30 flex flex-col items-center justify-center bg-black text-center">
      <p className="ocr mb-6 max-w-md text-[#9d4edd]">
        This is not a website. It is a live autopsy of your ego. Sound,
        camera and motion will be used against you.
      </p>
      <button
        onClick={enter}
        disabled={arming}
        className="curse cursor-none text-6xl md:text-8xl text-[#d1ff47] transition hover:text-[#ff1a1a]"
      >
        <GlitchText text="DESCEND" />
      </button>
      <p className="ocr mt-8 flicker text-[#a9a9a9]">
        {arming ? "MATERIALIZING THE IDOL..." : "click to be witnessed"}
      </p>
    </div>
  );
}

function DescentCaption() {
  const decay = useStore((s) => s.decay);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-16 z-20 flex flex-col items-center gap-4">
      {decay > 0.2 && (
        <p className="curse seared text-4xl md:text-6xl text-[#a9a9a9]">
          SB TRADEX
        </p>
      )}
      {decay > 0.45 && (
        <p className="curse seared text-3xl md:text-5xl text-[#9d4edd]">
          IKTAJ GROUP
        </p>
      )}
      {decay > 0.7 && (
        <p className="curse seared text-2xl md:text-4xl text-[#ff1a1a]">
          FOUNDER: IKBAL MALIK
        </p>
      )}
    </div>
  );
}

function Hud() {
  const aggression = useStore((s) => s.aggression);
  const fractures = useStore((s) => s.fractures);
  const whisper = useStore((s) => s.whisper);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between p-4">
      <div className="ocr text-[#a9a9a9]">
        <p>THE IKBAL ARRAY // NECROSIS ACTIVE</p>
        <p className="text-[#9d4edd]">
          RAGE {Math.floor(aggression)} · FRACTURES {fractures}
        </p>
      </div>
      <div className="ocr max-w-[40%] text-right text-[#ff1a1a]/70">
        {whisper && <p className="flicker">“{whisper}”</p>}
      </div>
    </div>
  );
}

export default function Overlay() {
  const phase = useStore((s) => s.phase);

  if (phase === "void") return <Gate />;

  return (
    <>
      <Hud />
      {phase === "descent" && <DescentCaption />}
      {(phase === "roam" || phase === "recognition") && (
        <div className="scrollbar-none fixed inset-0 z-10 overflow-y-scroll">
          <div className="pointer-events-none h-[40vh]" />
          <div className="space-y-[60vh] px-6 pb-[60vh]">
            <div className="pointer-events-none mx-auto max-w-xl text-center">
              <p className="ocr text-[#9d4edd]">
                NAVIGATION IS A RITUAL OF UNWORTHINESS. DRAG THE COSMOS.
                CLAW AT THE PLATING. THE PATH IS NEVER GUARANTEED.
              </p>
            </div>
            {SECTIONS.map((s, i) => (
              <FractureSection
                key={s.id}
                title={s.title}
                body={s.body}
                index={i}
              />
            ))}
            <div className="pointer-events-none mx-auto max-w-xl text-center">
              <p className="curse text-2xl text-[#a9a9a9]/50">
                THE GOLD HAS ALREADY METASTASIZED
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
