import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Glitch,
  Noise,
  Vignette,
  Scanline,
} from "@react-three/postprocessing";
import { GlitchMode, BlendFunction } from "postprocessing";
import * as THREE from "three";
import { useRef } from "react";
import Array3D from "./Array3D";
import Swarm from "./Swarm";
import Void from "./Void";
import Doppelganger from "./Doppelganger";
import { useStore } from "../store";
import { audio } from "../audio";
import { pointer } from "../input";

function Rig() {
  const { camera } = useThree();
  const roll = useRef(0);
  useFrame((_, dt) => {
    const s = useStore.getState();
    // recursive descent: scroll tunnels the camera through the form
    const depth = s.scrollDepth;
    const targetZ = 6 - (depth % 1) * 4 - Math.min(depth * 0.02, 3);
    camera.position.z += (targetZ - camera.position.z) * 0.06;

    // barrel roll / Z-inversion proportional to aggression
    const aggr = s.aggression / 1000;
    roll.current += dt * (0.05 + aggr * 1.2);

    // pointer-driven parallax (dragging the cosmos)
    camera.position.x += (pointer.x * 1.2 - camera.position.x) * 0.03;
    camera.position.y += (pointer.y * 0.8 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);
    camera.rotation.z = Math.sin(roll.current) * (0.04 + aggr * 1.4);
  });
  return null;
}

function Effects() {
  const glitch = useRef<any>(null);
  const ca = useRef<any>(null);
  useFrame(() => {
    const s = useStore.getState();
    const aggr = s.aggression / 1000;
    const bass = audio.bass();
    if (glitch.current) {
      glitch.current.mode =
        aggr > 0.4 || s.recognized
          ? GlitchMode.CONSTANT_WILD
          : GlitchMode.SPORADIC;
    }
    if (ca.current) {
      const amt = 0.0006 + aggr * 0.004 + bass * 0.003;
      ca.current.offset.set(amt, amt);
    }
  });
  return (
    <EffectComposer>
      <Bloom
        intensity={0.9}
        luminanceThreshold={0.25}
        luminanceSmoothing={0.4}
        mipmapBlur
      />
      <ChromaticAberration
        ref={ca}
        offset={new THREE.Vector2(0.001, 0.001)}
        blendFunction={BlendFunction.NORMAL}
        radialModulation={false}
        modulationOffset={0}
      />
      <Glitch
        ref={glitch}
        delay={new THREE.Vector2(2.5, 6)}
        duration={new THREE.Vector2(0.1, 0.4)}
        strength={new THREE.Vector2(0.2, 0.6)}
        mode={GlitchMode.SPORADIC}
        ratio={0.85}
      />
      <Scanline blendFunction={BlendFunction.OVERLAY} density={1.6} opacity={0.18} />
      <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.35} />
      <Vignette eskil={false} offset={0.2} darkness={1.05} />
    </EffectComposer>
  );
}

export default function Scene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 60 }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      dpr={[1, 1.5]}
    >
      <color attach="background" args={["#050505"]} />
      <Void />
      <Array3D />
      <Swarm />
      <Doppelganger />
      <Rig />
      <Effects />
    </Canvas>
  );
}
