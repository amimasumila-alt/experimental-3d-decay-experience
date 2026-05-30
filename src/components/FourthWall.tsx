import { useEffect, useState } from "react";
import { useStore } from "../store";
import { audio } from "../audio";

function fmt(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function FourthWall() {
  const recognized = useStore((s) => s.recognized);
  const startedAt = useStore((s) => s.startedAt);
  const locale = useStore((s) => s.locale);
  const [show, setShow] = useState(false);
  const [dur, setDur] = useState("0:00");

  useEffect(() => {
    if (!recognized) return;
    audio.vacuum();
    setDur(fmt(Date.now() - startedAt));
    setShow(true);
    document.body.classList.add("spasm");
    const t1 = setTimeout(() => document.body.classList.remove("spasm"), 1500);
    const t2 = setTimeout(() => {
      setShow(false);
      audio.restore();
    }, 7000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [recognized, startedAt, locale]);

  if (!show) return null;

  const ua = navigator.userAgent.split(")")[0].split("(").pop() || "unknown";

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-grayscale">
      <div className="max-w-3xl px-8 text-center seared">
        <p className="curse glitch text-2xl md:text-4xl leading-tight text-[#d1ff47]" data-text="THE GOLD YOU COVET HAS ALREADY METASTASIZED.">
          THE GOLD YOU COVET HAS ALREADY METASTASIZED.
        </p>
        <div className="mt-8 ocr space-y-1 text-[#a9a9a9]">
          <p>ENTRY: {ua}</p>
          <p>DURATION: {dur}</p>
          <p>LOCALE: {locale}</p>
        </div>
        <p className="mt-8 curse text-3xl md:text-5xl text-[#ff1a1a] flicker">
          WITNESS YOURSELF
        </p>
      </div>
    </div>
  );
}
