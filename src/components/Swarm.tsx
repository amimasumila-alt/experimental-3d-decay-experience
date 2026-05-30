import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { simplex } from "../glsl";
import { audio } from "../audio";
import { useStore } from "../store";

const COUNT = 50000;

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uAudio;
  uniform float uDecay;
  attribute float aSeed;
  varying float vSeed;
  varying float vSpeed;
  ${simplex}
  void main(){
    vSeed = aSeed;
    vec3 p = position;
    float t = uTime * 0.18 + aSeed * 6.2831;
    // curl-like advection through a noise field -> flocking apparitions
    vec3 q = p * 0.4 + vec3(0.0, t*0.3, 0.0);
    float nx = snoise(q);
    float ny = snoise(q + vec3(31.4, 0.0, 7.1));
    float nz = snoise(q + vec3(0.0, 11.7, 23.9));
    vec3 flow = vec3(nx, ny, nz) * (0.9 + uAudio*1.4);
    // coalesce toward shell radius (the apparition forming)
    float r = length(p);
    vec3 dir = normalize(p);
    float target = 2.4 + sin(t + aSeed*10.0) * (0.8 + uDecay*1.5);
    vec3 pull = dir * (target - r) * 0.6;
    vec3 pos = p + flow + pull;
    vSpeed = length(flow);
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.0 + uAudio*3.0) * (60.0 / -mv.z);
  }
`;

const fragment = /* glsl */ `
  precision mediump float;
  uniform float uDecay;
  varying float vSeed;
  varying float vSpeed;
  void main(){
    vec2 c = gl_PointCoord - 0.5;
    float d = dot(c,c);
    if(d > 0.25) discard;
    float a = smoothstep(0.25, 0.0, d);
    vec3 bile = vec3(0.819,1.0,0.278);
    vec3 violet = vec3(0.615,0.305,0.866);
    vec3 blood = vec3(1.0,0.10,0.10);
    vec3 col = mix(bile, violet, vSeed);
    col = mix(col, blood, clamp(vSpeed*0.5, 0.0, 1.0) * uDecay);
    gl_FragColor = vec4(col, a * (0.35 + 0.4*uDecay));
  }
`;

export default function Swarm() {
  const ref = useRef<THREE.Points>(null);

  const { positions, seeds } = useMemo(() => {
    const positions = new Float32Array(COUNT * 3);
    const seeds = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      // distribute on a sphere shell
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = 2 + Math.random() * 2.5;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
      seeds[i] = Math.random();
    }
    return { positions, seeds };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAudio: { value: 0 },
      uDecay: { value: 0 },
    }),
    []
  );

  useFrame((_, dt) => {
    uniforms.uTime.value += dt;
    const lvl = audio.level();
    uniforms.uAudio.value += (lvl - uniforms.uAudio.value) * 0.15;
    const decay = useStore.getState().decay;
    uniforms.uDecay.value += (decay - uniforms.uDecay.value) * 0.04;
    if (ref.current) ref.current.rotation.y += dt * 0.03;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
