import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { simplex } from "../glsl";
import { audio } from "../audio";
import { useStore } from "../store";

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uDecay;
  uniform float uAudio;
  uniform float uMic;
  varying vec3 vNormal;
  varying vec3 vPos;
  varying float vDisp;
  ${simplex}
  void main(){
    vec3 p = position;
    float t = uTime * 0.35;
    // breathing fractal-tissue displacement
    float n = fbm(p * 1.6 + vec3(0.0, t, 0.0));
    float n2 = fbm(p * 3.4 - vec3(t*0.7));
    float erupt = uMic * 1.8;
    float disp = n * (0.35 + uAudio * 0.6) + n2 * 0.12 + erupt * abs(n2);
    // corruption pulls the surface into non-manifold spikes
    disp += uDecay * pow(abs(n2), 3.0) * 0.9;
    vDisp = disp;
    vec3 newPos = p + normal * disp;
    vNormal = normalize(normalMatrix * normal);
    vPos = newPos;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPos, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform float uTime;
  uniform float uDecay;
  uniform float uAudio;
  uniform vec3 uCam;
  varying vec3 vNormal;
  varying vec3 vPos;
  varying float vDisp;
  ${simplex}
  void main(){
    vec3 N = normalize(vNormal);
    vec3 V = normalize(uCam - vPos);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.5);

    // gilded base
    vec3 gold = mix(vec3(0.55,0.42,0.12), vec3(1.0,0.82,0.35), fres);
    // tarnish: scorched metallic ash
    vec3 ash = vec3(0.66,0.66,0.66);
    // hemorrhaged violet & bioluminescent blood corruption veins
    float veins = fbm(vPos * 5.0 + vec3(uTime*0.2));
    float veinMask = smoothstep(0.25, 0.55, veins) * uDecay;
    vec3 violet = vec3(0.615,0.305,0.866);
    vec3 blood = vec3(1.0,0.10,0.10);

    vec3 col = mix(gold, ash, smoothstep(0.0, 0.6, uDecay));
    col = mix(col, violet, veinMask * 0.7);
    // pulsing open-wound blood in deep crevices
    float wound = smoothstep(0.2, -0.2, vDisp) * uDecay;
    col = mix(col, blood * (0.6 + 0.4*sin(uTime*3.0)), wound * 0.8);
    // neon bile rim when audio peaks
    col += vec3(0.819,1.0,0.278) * fres * uAudio * 0.8;

    // black corruption crawling
    float rot = smoothstep(0.45, 0.75, fbm(vPos*3.0 - uTime*0.1)) * uDecay;
    col *= (1.0 - rot * 0.85);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function Array3D() {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1.5, 64), []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDecay: { value: 0 },
      uAudio: { value: 0 },
      uMic: { value: 0 },
      uCam: { value: new THREE.Vector3() },
    }),
    []
  );

  useFrame((state, dt) => {
    const u = uniforms;
    u.uTime.value += dt;
    const decay = useStore.getState().decay;
    u.uDecay.value += (decay - u.uDecay.value) * 0.05;
    const lvl = audio.level();
    u.uAudio.value += (lvl - u.uAudio.value) * 0.2;
    const mic = audio.micEnergy();
    u.uMic.value += (mic - u.uMic.value) * 0.3;
    u.uCam.value.copy(state.camera.position);
    if (mesh.current) {
      mesh.current.rotation.y += dt * 0.12;
      mesh.current.rotation.x = Math.sin(u.uTime.value * 0.2) * 0.25;
      const pulse = 1 + lvl * 0.08 + mic * 0.2;
      mesh.current.scale.setScalar(pulse);
    }
  });

  return (
    <mesh ref={mesh} geometry={geo}>
      <shaderMaterial
        ref={mat}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
      />
    </mesh>
  );
}
