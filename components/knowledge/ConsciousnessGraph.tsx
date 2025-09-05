"use client"
import React, { useRef, useState, useMemo } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Text } from '@react-three/drei'
import { EffectComposer, Bloom, DepthOfField } from '@react-three/postprocessing'
import { forceSimulation, forceLink, forceManyBody, forceCenter, forceCollide } from 'd3-force'

// Minimal stable types
type Vector3D = { x: number; y: number; z: number }

type ParticlePhysics = { position: Vector3D; velocity: Vector3D; acceleration: Vector3D; mass: number; charge: number }

type ConsciousnessMetrics = { coherence: number; resonance: number; entanglement: number[]; evolutionRate: number }

type KnowledgeNode = {
  id: string
  group: 'consciousness' | 'philosophy' | 'technology' | 'nature'
  connections: string[]
  significance: number
  physics: ParticlePhysics
  consciousness: ConsciousnessMetrics
  timestamp: number
  metadata: { complexity: number; influence: number; stability: number }
}

type D3Node = KnowledgeNode & { x?: number; y?: number; z?: number; vx?: number; vy?: number; vz?: number }

function getGroupColor(g: KnowledgeNode['group']) {
  return ({ consciousness: '#8b5cf6', philosophy: '#06b6d4', technology: '#10b981', nature: '#f59e0b' } as const)[g]
}

function Node({ node, selected, onSelect }: { node: KnowledgeNode; selected: boolean; onSelect: () => void }) {
  const mesh = useRef<THREE.Mesh | null>(null)
  const [hovered, setHovered] = useState(false)
  useFrame((s) => {
    const t = s.clock.getElapsedTime()
    if (mesh.current) mesh.current.scale.setScalar(1 + (selected ? 0.12 * Math.sin(t * 2) : 0) + (hovered ? 0.04 : 0))
  })
  return (
    <mesh
      ref={mesh}
      position={[node.physics.position.x, node.physics.position.y, node.physics.position.z]}
      onClick={(e) => { e.stopPropagation(); onSelect() }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); (document.body as any).style.cursor = 'pointer' }}
      onPointerOut={() => { setHovered(false); (document.body as any).style.cursor = 'auto' }}
    >
      <sphereGeometry args={[Math.max(0.08, node.significance * 0.35 + node.physics.mass * 0.08), 24, 24]} />
      <meshStandardMaterial color={selected ? '#00ffff' : getGroupColor(node.group)} metalness={0.2} roughness={0.5} transparent opacity={0.95} />
      <Text position={[0, 0.32, 0]} fontSize={0.12} color={selected ? '#fff' : '#c0c0c0'} anchorX="center" anchorY="middle">{node.id}</Text>
    </mesh>
  )
}

function Edge({ a, b }: { a: Vector3D; b: Vector3D }) {
  // use any for the ref to avoid strict SVG/DOM typing mismatch
  const ref: any = useRef(null)
  const points = useMemo(() => [new THREE.Vector3(a.x, a.y, a.z), new THREE.Vector3(b.x, b.y, b.z)], [a, b])
  const geom = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points])
  return (
    <lineSegments ref={ref} geometry={geom}>
      <lineBasicMaterial attach="material" color="#4a90e2" transparent opacity={0.25} />
    </lineSegments>
  )
}

function useForceSimulation(nodes: KnowledgeNode[]) {
  const d3Nodes = useMemo(() => nodes as unknown as D3Node[], [nodes])
  const links = useMemo(() => {
    const out: { source: D3Node; target: D3Node; value: number }[] = []
    for (const n of d3Nodes) {
      for (const tid of n.connections) {
        const tgt = d3Nodes.find(x => x.id === tid)
        if (!tgt) continue
        out.push({ source: n, target: tgt, value: n.consciousness.resonance })
      }
    }
    return out
  }, [d3Nodes])

  const simulation = useMemo(() => {
    const sim = forceSimulation(d3Nodes as any)
      .force('charge', forceManyBody().strength(-30))
      .force('center', forceCenter(0, 0))
      .force('collision', forceCollide().radius(0.8))
      .force('link', forceLink(links as any).distance(2))
    sim.stop()
    return sim
  }, [d3Nodes, links])

  useFrame(() => {
    simulation.tick()
    const sNodes = simulation.nodes() as D3Node[]
    for (let i = 0; i < sNodes.length; i++) {
      const sn = sNodes[i]
      const n = nodes[i]
      if (!n) continue
      n.physics.position = { x: sn.x ?? n.physics.position.x, y: sn.y ?? n.physics.position.y, z: sn.z ?? n.physics.position.z }
    }
  })

  return { simulation, links }
}

export default function ConsciousnessGraph() {
  const [selected, setSelected] = useState<string | null>(null)
  const nodes = useMemo<KnowledgeNode[]>(() => [
    { id: 'Consciousness', group: 'consciousness', connections: ['Philosophy', 'Nature'], significance: 1, physics: { position: { x: 0, y: 0, z: 0 }, velocity: { x: 0, y: 0, z: 0 }, acceleration: { x: 0, y: 0, z: 0 }, mass: 1, charge: 1 }, consciousness: { coherence: 0.9, resonance: 0.9, entanglement: [], evolutionRate: 0.02 }, timestamp: Date.now(), metadata: { complexity: 0.9, influence: 1, stability: 0.9 } },
    { id: 'Philosophy', group: 'philosophy', connections: ['Technology'], significance: 0.8, physics: { position: { x: 2, y: 1, z: 1 }, velocity: { x: 0, y: 0, z: 0 }, acceleration: { x: 0, y: 0, z: 0 }, mass: 0.8, charge: 0.7 }, consciousness: { coherence: 0.8, resonance: 0.7, entanglement: [], evolutionRate: 0.03 }, timestamp: Date.now(), metadata: { complexity: 0.8, influence: 0.7, stability: 0.85 } },
    { id: 'Technology', group: 'technology', connections: ['Nature'], significance: 0.7, physics: { position: { x: -1, y: 2, z: -1 }, velocity: { x: 0, y: 0, z: 0 }, acceleration: { x: 0, y: 0, z: 0 }, mass: 0.7, charge: 0.6 }, consciousness: { coherence: 0.7, resonance: 0.6, entanglement: [], evolutionRate: 0.04 }, timestamp: Date.now(), metadata: { complexity: 0.7, influence: 0.6, stability: 0.8 } },
    { id: 'Nature', group: 'nature', connections: ['Consciousness'], significance: 0.9, physics: { position: { x: 1, y: -1, z: 2 }, velocity: { x: 0, y: 0, z: 0 }, acceleration: { x: 0, y: 0, z: 0 }, mass: 0.9, charge: 0.8 }, consciousness: { coherence: 0.85, resonance: 0.8, entanglement: [], evolutionRate: 0.02 }, timestamp: Date.now(), metadata: { complexity: 0.85, influence: 0.9, stability: 0.85 } }
  ], [])

  const { links } = useForceSimulation(nodes)

  return (
    <div className="card-glass p-4 rounded-lg relative" style={{ height: 500 }}>
      <Canvas camera={{ position: [0, 0, 10], fov: 50 }} gl={{ antialias: true, alpha: true }} dpr={[1, 2]}>
        <ambientLight intensity={0.2} />
        <pointLight position={[10, 10, 10]} intensity={0.5} />
        <OrbitControls enablePan enableZoom />

        {links.map((l, i) => (
          // read positions from the node.physics.position which we maintain in sync with d3
          <Edge key={i} a={(l.source as D3Node).physics.position} b={(l.target as D3Node).physics.position} />
        ))}

        {nodes.map((n) => (
          <Node key={n.id} node={n} selected={selected === n.id} onSelect={() => setSelected(selected === n.id ? null : n.id)} />
        ))}

        <EffectComposer>
          <Bloom intensity={0.6} luminanceThreshold={0.2} luminanceSmoothing={0.9} height={200} />
          <DepthOfField focusDistance={0} focalLength={0.02} bokehScale={2} height={200} />
        </EffectComposer>
      </Canvas>
      <div className="absolute top-2 left-2 text-sm text-gray-500">Drag • Zoom • Click</div>
    </div>
  )
}
