import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { simplex } from "../glsl";
import { useStore } from "../store";
import { pointer } from "../input";

const vertex = /* glsl */ `
  varying vec3 vDir;
  void main(){
    vDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uDecay;
  uniform vec2 uPointer;
  uniform float uMono;
  varying vec3 vDir;
  ${simplex}
  void main(){
    vec3 d = normalize(vDir);
    // layered nightmare topology (raymarch-flavored fbm shells)
    float acc = 0.0;
    for(int i=1;i<5;i++){
      float fi = float(i);
      acc += abs(snoise(d * (fi*2.0) + vec3(0.0, uTime*0.05*fi, uTime*0.02))) / fi;
    }
    float fog = smoothstep(0.2, 1.2, acc);
    vec3 abyss = vec3(0.02,0.02,0.02);
    vec3 violet = vec3(0.10,0.04,0.16);
    vec3 col = mix(abyss, violet, fog * (0.4 + uDecay*0.6));

    // broken-scanner reveal around pointer
    float dist = distance(d.xy, uPointer);
    float scan = smoothstep(0.5, 0.0, dist);
    float flick = step(0.4, fract(uTime*7.0 + dist*8.0));
    col += vec3(0.819,1.0,0.278) * scan * flick * 0.12;
    col += vec3(0.615,0.305,0.866) * scan * (1.0-flick) * 0.08;

    // vignette toward abyss
    col *= 0.6 + 0.4*fog;

    // recognition desaturation
    float g = dot(col, vec3(0.299,0.587,0.114));
    col = mix(col, vec3(g), uMono);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function Void() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDecay: { value: 0 },
      uMono: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  useFrame((_, dt) => {
    uniforms.uTime.value += dt;
    const s = useStore.getState();
    uniforms.uDecay.value += (s.decay - uniforms.uDecay.value) * 0.04;
    const target = s.recognized ? 1 : 0;
    uniforms.uMono.value += (target - uniforms.uMono.value) * 0.05;
    uniforms.uPointer.value.lerp(
      new THREE.Vector2(pointer.x, pointer.y),
      0.1
    );
  });

  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[20, 32, 32]} />
      <shaderMaterial
        ref={mat}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        side={THREE.BackSide}
      />
    </mesh>
  );
}
