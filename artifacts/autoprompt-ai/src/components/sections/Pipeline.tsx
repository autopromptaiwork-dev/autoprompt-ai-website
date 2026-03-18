import { useRef, useState, useMemo, Suspense, Component, ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, Text, Billboard, Stars } from "@react-three/drei";
import * as THREE from "three";
import { motion } from "framer-motion";

/* ─── WebGL check ─────────────────────────────────────────────── */
function isWebGLAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl"));
  } catch { return false; }
}

/* ─── Data ────────────────────────────────────────────────────── */
const NODES = [
  { label: "Google Forms",   sublabel: "Lead capture",           color: "#22c55e", emissive: "#14532d", shape: "octahedron", x: -5.0 },
  { label: "Google Sheets",  sublabel: "Data processing",        color: "#10b981", emissive: "#064e3b", shape: "box",        x: -3.0 },
  { label: "Make.com",       sublabel: "Automation engine",      color: "#a855f7", emissive: "#3b0764", shape: "icosahedron",x: -1.0 },
  { label: "Claude AI",      sublabel: "AI reasoning",           color: "#f97316", emissive: "#431407", shape: "sphere",     x:  1.0 },
  { label: "PDF Engine",     sublabel: "Document generation",    color: "#ef4444", emissive: "#450a0a", shape: "tetrahedron",x:  3.0 },
  { label: "Email / WA",     sublabel: "Instant delivery",       color: "#06b6d4", emissive: "#083344", shape: "torus",      x:  5.0 },
];

/* ─── Helpers ─────────────────────────────────────────────────── */
function NodeMesh({ shape, color, emissive, hovered }: { shape: string; color: string; emissive: string; hovered: boolean }) {
  const scale = hovered ? 1.25 : 1;
  const mat = (
    <meshStandardMaterial
      color={color}
      emissive={emissive}
      emissiveIntensity={hovered ? 3 : 1.4}
      metalness={0.6}
      roughness={0.2}
    />
  );
  const s = scale;
  if (shape === "sphere")       return <mesh scale={s}><sphereGeometry args={[0.5, 32, 32]} />{mat}</mesh>;
  if (shape === "box")          return <mesh scale={s}><boxGeometry args={[0.75, 0.75, 0.75]} />{mat}</mesh>;
  if (shape === "octahedron")   return <mesh scale={s}><octahedronGeometry args={[0.55]} />{mat}</mesh>;
  if (shape === "icosahedron")  return <mesh scale={s}><icosahedronGeometry args={[0.52, 0]} />{mat}</mesh>;
  if (shape === "tetrahedron")  return <mesh scale={s}><tetrahedronGeometry args={[0.6]} />{mat}</mesh>;
  if (shape === "torus")        return <mesh scale={s}><torusGeometry args={[0.38, 0.18, 16, 50]} />{mat}</mesh>;
  return <mesh scale={s}><sphereGeometry args={[0.5, 32, 32]} />{mat}</mesh>;
}

/* ─── Individual 3D Node ──────────────────────────────────────── */
function PipelineNode({
  node, index, activeIndex, setActiveIndex
}: {
  node: typeof NODES[0];
  index: number;
  activeIndex: number | null;
  setActiveIndex: (i: number | null) => void;
}) {
  const meshRef = useRef<THREE.Group>(null);
  const hovered = activeIndex === index;

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    meshRef.current.rotation.y = t * 0.6 + index * 1.1;
    meshRef.current.rotation.x = Math.sin(t * 0.4 + index) * 0.2;
    meshRef.current.position.y = Math.sin(t * 0.7 + index * 1.3) * 0.18;
  });

  const yPos = [0.1, -0.05, 0.15, -0.1, 0.08, -0.12][index] ?? 0;

  return (
    <group position={[node.x, yPos, 0]}>
      <Float speed={2} rotationIntensity={0} floatIntensity={0.3}>
        <group
          ref={meshRef}
          onPointerOver={() => setActiveIndex(index)}
          onPointerOut={() => setActiveIndex(null)}
        >
          <NodeMesh shape={node.shape} color={node.color} emissive={node.emissive} hovered={hovered} />

          {/* Glow halo */}
          <mesh>
            <sphereGeometry args={[hovered ? 0.95 : 0.82, 20, 20]} />
            <meshBasicMaterial color={node.color} transparent opacity={hovered ? 0.12 : 0.06} />
          </mesh>
        </group>

        {/* Billboard label always faces camera */}
        <Billboard follow position={[0, hovered ? 1.5 : 1.25, 0]}>
          <Text
            fontSize={hovered ? 0.22 : 0.18}
            color={hovered ? node.color : "#ffffff"}
            anchorX="center"
            anchorY="middle"
            font="https://fonts.gstatic.com/s/librebaskerville/v14/kmKnZrc3Hgbbcjq75U4uslyuy4kn0qviTgY5KcC-wLOjAUw.woff2"
          >
            {node.label}
          </Text>
          {hovered && (
            <Text
              fontSize={0.14}
              color="#94a3b8"
              anchorX="center"
              anchorY="middle"
              position={[0, -0.28, 0]}
            >
              {node.sublabel}
            </Text>
          )}
        </Billboard>
      </Float>

      {/* Point light per node for vibrant local lighting */}
      <pointLight color={node.color} intensity={hovered ? 4 : 1.5} distance={3} />
    </group>
  );
}

/* ─── Flowing Particles Along Connection ─────────────────────── */
function FlowParticles({ fromX, toX, color, speed }: { fromX: number; toX: number; color: string; speed: number }) {
  const count = 5;
  const refs = useRef<THREE.Mesh[]>([]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const offset = (i / count + t * speed) % 1;
      mesh.position.x = fromX + (toX - fromX) * offset;
      mesh.position.y = Math.sin(offset * Math.PI * 2) * 0.08;
      const scale = Math.sin(offset * Math.PI) * 1.2 + 0.2;
      mesh.scale.setScalar(scale * 0.7);
    });
  });

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <mesh key={i} ref={(el) => { if (el) refs.current[i] = el; }}>
          <sphereGeometry args={[0.07, 8, 8]} />
          <meshBasicMaterial color={color} transparent opacity={0.9} />
        </mesh>
      ))}
    </>
  );
}

/* ─── Glowing Connection Tube ─────────────────────────────────── */
function ConnectionLine({ fromX, toX, fromColor, toColor }: { fromX: number; toX: number; fromColor: string; toColor: string }) {
  const points = useMemo(() => {
    const arr: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      arr.push(new THREE.Vector3(fromX + (toX - fromX) * t, Math.sin(t * Math.PI) * 0.1, 0));
    }
    return arr;
  }, [fromX, toX]);

  const curve = useMemo(() => new THREE.CatmullRomCurve3(points), [points]);
  const tubeGeo = useMemo(() => new THREE.TubeGeometry(curve, 30, 0.025, 8, false), [curve]);

  const color = new THREE.Color(fromColor).lerp(new THREE.Color(toColor), 0.5);

  return (
    <mesh geometry={tubeGeo}>
      <meshBasicMaterial color={color} transparent opacity={0.35} />
    </mesh>
  );
}

/* ─── Camera gentle drift ─────────────────────────────────────── */
function CameraDrift() {
  const { camera } = useThree();
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    camera.position.y += (Math.sin(t * 0.15) * 0.3 - camera.position.y) * 0.02;
    camera.position.x += (state.pointer.x * 0.5 - camera.position.x) * 0.03;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

/* ─── Full 3D Scene ───────────────────────────────────────────── */
function Scene() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <>
      <ambientLight intensity={0.2} />
      <pointLight position={[0, 8, 4]} intensity={1.5} color="#ffffff" />
      <CameraDrift />
      <Stars radius={40} depth={20} count={300} factor={1.5} fade speed={0.3} />

      {/* Connection tubes */}
      {NODES.slice(0, -1).map((node, i) => (
        <ConnectionLine
          key={i}
          fromX={node.x + 0.7}
          toX={NODES[i + 1].x - 0.7}
          fromColor={node.color}
          toColor={NODES[i + 1].color}
        />
      ))}

      {/* Flow particles */}
      {NODES.slice(0, -1).map((node, i) => (
        <FlowParticles
          key={i}
          fromX={node.x + 0.7}
          toX={NODES[i + 1].x - 0.7}
          color={NODES[i + 1].color}
          speed={0.28 + i * 0.04}
        />
      ))}

      {/* Nodes */}
      {NODES.map((node, i) => (
        <PipelineNode
          key={i}
          node={node}
          index={i}
          activeIndex={activeIndex}
          setActiveIndex={setActiveIndex}
        />
      ))}
    </>
  );
}

/* ─── CSS Fallback ────────────────────────────────────────────── */
function CSSPipeline() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <div className="w-full overflow-x-auto py-8">
      <div className="flex items-center justify-center gap-0 min-w-max mx-auto px-8">
        {NODES.map((node, i) => (
          <div key={i} className="flex items-center">
            <div
              className="group flex flex-col items-center cursor-pointer"
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
            >
              <motion.div
                animate={{ y: active === i ? -12 : 0, scale: active === i ? 1.15 : 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="relative w-20 h-20 rounded-2xl flex items-center justify-center"
                style={{
                  background: `radial-gradient(circle, ${node.color}22 0%, ${node.color}08 100%)`,
                  border: `1.5px solid ${node.color}55`,
                  boxShadow: active === i
                    ? `0 0 30px 8px ${node.color}55, 0 0 60px 16px ${node.color}22`
                    : `0 0 12px 2px ${node.color}33`,
                }}
              >
                <div className="w-8 h-8 rounded-full" style={{ background: `radial-gradient(circle, ${node.color}, ${node.emissive})` }} />
                {active === i && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute -top-20 left-1/2 -translate-x-1/2 w-36 rounded-xl px-3 py-2 text-center text-xs font-sans z-20"
                    style={{ background: "#0a0f1e", border: `1px solid ${node.color}44` }}
                  >
                    <div className="font-display text-white text-xs mb-0.5">{node.label}</div>
                    <div style={{ color: node.color }} className="text-[10px]">{node.sublabel}</div>
                  </motion.div>
                )}
              </motion.div>
              <div className="mt-3 text-center">
                <div className="text-xs font-display font-bold text-white leading-tight">{node.label}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">{node.sublabel}</div>
              </div>
            </div>

            {/* Animated connector */}
            {i < NODES.length - 1 && (
              <div className="relative mx-1 flex items-center" style={{ width: 48 }}>
                <div className="w-full h-[2px] rounded-full" style={{ background: `linear-gradient(90deg, ${node.color}66, ${NODES[i+1].color}66)` }} />
                <motion.div
                  className="absolute h-[2px] rounded-full"
                  style={{ background: `linear-gradient(90deg, ${node.color}, ${NODES[i+1].color})`, width: "40%" }}
                  animate={{ x: ["-10%", "170%"] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "linear", delay: i * 0.2 }}
                />
                {/* Particle dot */}
                <motion.div
                  className="absolute w-2 h-2 rounded-full"
                  style={{ background: NODES[i+1].color, boxShadow: `0 0 8px 3px ${NODES[i+1].color}88` }}
                  animate={{ x: [0, 42] }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut", delay: i * 0.25 }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Error Boundary ──────────────────────────────────────────── */
class PipelineEB extends Component<{ children: ReactNode }, { err: boolean }> {
  constructor(props: { children: ReactNode }) { super(props); this.state = { err: false }; }
  static getDerivedStateFromError() { return { err: true }; }
  render() { return this.state.err ? <CSSPipeline /> : this.props.children; }
}

/* ─── Section ─────────────────────────────────────────────────── */
export function Pipeline() {
  const webgl = isWebGLAvailable();

  return (
    <section id="how-it-works" className="py-24 relative overflow-hidden">
      {/* Background atmosphere */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/6 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-cyan-500/6 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-px bg-gradient-to-r from-transparent via-white/5 to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-6">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-cyan-400 text-sm font-display font-semibold uppercase tracking-widest mb-4"
          >
            Automation Pipeline
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.05 }}
            className="text-4xl md:text-5xl font-display font-bold text-white mb-5"
          >
            How Our <span className="text-gradient">Systems Work</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground text-lg max-w-2xl mx-auto font-sans leading-relaxed"
          >
            Data flows from your customer's first touch through AI reasoning, document creation, and instant delivery — all without human intervention.
          </motion.p>
        </div>

        {/* 3D Canvas or CSS fallback */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="w-full rounded-3xl overflow-hidden"
          style={{
            height: 420,
            background: "radial-gradient(ellipse at center, rgba(15,23,42,0.9) 0%, rgba(2,6,23,0.95) 100%)",
            border: "1px solid rgba(255,255,255,0.05)",
            boxShadow: "0 0 80px -20px rgba(0,229,255,0.1), inset 0 0 80px -40px rgba(37,99,235,0.08)"
          }}
        >
          {webgl ? (
            <PipelineEB>
              <Suspense fallback={<CSSPipeline />}>
                <Canvas camera={{ position: [0, 1.5, 9], fov: 55 }} gl={{ antialias: true, alpha: true }} dpr={[1, 2]}>
                  <Scene />
                </Canvas>
              </Suspense>
            </PipelineEB>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <CSSPipeline />
            </div>
          )}
        </motion.div>

        {/* Step labels below */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4 mt-8">
          {NODES.map((node, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="text-center"
            >
              <div className="text-xs font-display font-bold mb-1" style={{ color: node.color }}>
                Step {i + 1}
              </div>
              <div className="text-xs font-sans text-muted-foreground">{node.sublabel}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
