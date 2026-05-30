import { useEffect, useRef } from "react";
import Scene from "./components/Scene";
import Overlay from "./components/Overlay";
import Cursor from "./components/Cursor";
import FourthWall from "./components/FourthWall";
import { useStore } from "./store";
import { audio } from "./audio";
import { FRAGMENTS } from "./content";

export default function App() {
  const lastPointer = useRef({ x: 0, y: 0, t: 0 });

  // detect approximate locale
  useEffect(() => {
    let region = "";
    try {
      region =
        Intl.DateTimeFormat().resolvedOptions().timeZone.replace("_", " ") ||
        "";
    } catch {
      /* ignore */
    }
    if (region) useStore.getState().setLocale(region);
  }, []);

  // behavioral driver loop
  useEffect(() => {
    let raf = 0;
    let lastT = performance.now();
    const loop = () => {
      const now = performance.now();
      const dt = (now - lastT) / 1000;
      lastT = now;
      const s = useStore.getState();

      if (s.phase === "descent") {
        // the gold tarnishes — decay crawls to full
        const nd = Math.min(1, s.decay + dt * 0.14);
        s.setDecay(nd);
        if (nd >= 1) s.setPhase("roam");
      }

      if (s.phase === "roam" || s.phase === "recognition") {
        // decay breathes with aggression
        const target = 0.55 + (s.aggression / 1000) * 0.45;
        s.setDecay(s.decay + (target - s.decay) * 0.01);
      }

      // aggression slowly cools
      if (s.aggression > 0)
        useStore.setState({ aggression: Math.max(0, s.aggression - dt * 6) });

      // RECOGNITION trigger: enough time + provocation
      if (!s.recognized && s.startedAt) {
        const elapsed = (Date.now() - s.startedAt) / 1000;
        if (
          (elapsed > 35 && s.fractures >= 2) ||
          s.aggression > 700 ||
          elapsed > 90
        ) {
          s.recognize();
        }
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // hostile pointer -> aggression + jolts
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const lp = lastPointer.current;
      const now = performance.now();
      const dt = now - lp.t || 16;
      const dx = e.clientX - lp.x;
      const dy = e.clientY - lp.y;
      const speed = Math.sqrt(dx * dx + dy * dy) / dt;
      lastPointer.current = { x: e.clientX, y: e.clientY, t: now };
      if (speed > 2.5) {
        useStore.getState().addAggression(speed * 0.6);
        if (Math.random() < 0.02) audio.jolt();
      }
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // scroll physics -> recursive descent
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      useStore.getState().addScroll(e.deltaY * 0.0008);
      if (e.deltaY < 0 && Math.random() < 0.05) audio.groan(0.3);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, []);

  // whispers speak fragments / your locale back at you
  useEffect(() => {
    const id = setInterval(() => {
      const s = useStore.getState();
      if (s.phase === "void") return;
      const pool = [
        ...FRAGMENTS,
        `i can see you in ${s.locale}`,
        navigator.platform
          ? `${navigator.platform.toLowerCase()} cannot save you`
          : "nothing can save you",
      ];
      s.setWhisper(pool[Math.floor(Math.random() * pool.length)]);
      if (Math.random() < 0.3) audio.jolt();
    }, 5200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#050505]">
      <div className="absolute inset-0 z-0">
        <Scene />
      </div>
      <Overlay />
      <FourthWall />
      <Cursor />
    </div>
  );
}
