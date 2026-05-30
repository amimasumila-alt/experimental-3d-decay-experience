import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { cam } from "../camera";
import { useStore } from "../store";
import { pointer } from "../input";

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main(){
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
  }
`;

// thermal / grotesque specter rendering of the live feed
const fragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uTex;
  uniform float uTime;
  uniform float uAmount;
  uniform float uHas;
  varying vec2 vUv;
  vec3 thermal(float t){
    return vec3(
      smoothstep(0.4,1.0,t),
      smoothstep(0.0,0.6,t)*(1.0-smoothstep(0.7,1.0,t)),
      smoothstep(0.0,0.4,1.0-t)
    );
  }
  void main(){
    vec2 uv = vec2(1.0 - vUv.x, vUv.y);
    // melting warp
    uv.x += sin(uv.y*30.0 + uTime*2.0)*0.01*uAmount;
    uv.y += cos(uv.x*20.0 - uTime*1.3)*0.01*uAmount;
    vec3 c = texture2D(uTex, uv).rgb;
    float lum = dot(c, vec3(0.299,0.587,0.114));
    vec3 spec = mix(c, thermal(lum), 0.85);
    // edge scream
    float v = smoothstep(0.2,0.8,lum);
    float a = v * uAmount * uHas;
    // scanlines
    a *= 0.6 + 0.4*step(0.5, fract(vUv.y*120.0));
    gl_FragColor = vec4(spec, a*0.5);
  }
`;

export default function Doppelganger() {
  const ref = useRef<THREE.Mesh>(null);
  const texRef = useRef<THREE.VideoTexture | null>(null);
  // delayed transform history for the 3-5s lag echo
  const history = useRef<{ x: number; y: number; t: number }[]>([]);

  const uniforms = useMemo(
    () => ({
      uTex: { value: null as THREE.Texture | null },
      uTime: { value: 0 },
      uAmount: { value: 0 },
      uHas: { value: 0 },
    }),
    []
  );

  useEffect(() => {
    let raf = 0;
    const check = () => {
      if (cam.video && !texRef.current) {
        const t = new THREE.VideoTexture(cam.video);
        t.colorSpace = THREE.SRGBColorSpace;
        texRef.current = t;
        uniforms.uTex.value = t;
        uniforms.uHas.value = 1;
      }
      raf = requestAnimationFrame(check);
    };
    check();
    return () => cancelAnimationFrame(raf);
  }, [uniforms]);

  useFrame((state, dt) => {
    uniforms.uTime.value += dt;
    const recognized = useStore.getState().recognized;
    const target = recognized ? 1 : 0;
    uniforms.uAmount.value += (target - uniforms.uAmount.value) * 0.02;

    // record pointer, replay with 4s delay -> haunting shadow self
    const now = state.clock.elapsedTime;
    history.current.push({ x: pointer.x, y: pointer.y, t: now });
    while (history.current.length > 600) history.current.shift();
    const delayed = history.current.find((h) => now - h.t <= 4) ;
    if (ref.current && delayed) {
      ref.current.position.x += (delayed.x * 4 - ref.current.position.x) * 0.1;
      ref.current.position.y += (delayed.y * 2.5 - ref.current.position.y) * 0.1;
      ref.current.position.z = -2;
      const s = recognized ? 1 : 0.001;
      ref.current.scale.setScalar(
        ref.current.scale.x + (s - ref.current.scale.x) * 0.05
      );
    }
  });

  return (
    <mesh ref={ref} scale={0.001}>
      <planeGeometry args={[3, 2.3]} />
      <shaderMaterial
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
