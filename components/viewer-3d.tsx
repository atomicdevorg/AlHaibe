"use client"

import { Canvas } from "@react-three/fiber"
import { OrbitControls, Environment, Html, ContactShadows, Center } from "@react-three/drei"
import { Suspense, useMemo } from "react"
import * as THREE from "three"
import { Spinner } from "@/components/ui/spinner"

// A small live-edge wood slab table on two trestle legs.
// Slab top has a slightly irregular silhouette via a shape extrusion to suggest the live edge.
function SlabTable() {
  const slabGeometry = useMemo(() => {
    // Build a rectangular shape with a small wavy long-edge for the live-edge feel.
    const w = 2.4
    const d = 1.0
    const shape = new THREE.Shape()
    const halfW = w / 2
    const halfD = d / 2

    shape.moveTo(-halfW, -halfD)
    // bottom edge with subtle waves (live edge)
    const segments = 24
    for (let i = 1; i <= segments; i++) {
      const t = i / segments
      const x = -halfW + t * w
      const wave = Math.sin(t * Math.PI * 2.4) * 0.04 + Math.sin(t * Math.PI * 5.1) * 0.02
      shape.lineTo(x, -halfD + wave)
    }
    shape.lineTo(halfW, halfD)
    // top edge with different waves
    for (let i = 1; i <= segments; i++) {
      const t = 1 - i / segments
      const x = -halfW + t * w
      const wave = Math.sin(t * Math.PI * 2.7 + 1.3) * 0.05 + Math.sin(t * Math.PI * 4.3) * 0.02
      shape.lineTo(x, halfD + wave)
    }
    shape.lineTo(-halfW, -halfD)

    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 12,
    })
    geometry.center()
    // Lay it flat (extrude is along Z by default; rotate so depth becomes height)
    geometry.rotateX(-Math.PI / 2)
    geometry.computeVertexNormals()
    return geometry
  }, [])

  return (
    <Center disableY>
      <group>
        {/* Slab top */}
        <mesh position={[0, 0.45, 0]} geometry={slabGeometry} castShadow receiveShadow>
          <meshStandardMaterial
            color="#8a5a37"
            roughness={0.78}
            metalness={0.04}
          />
        </mesh>

        {/* Trestle legs (steel matte) */}
        {[-0.85, 0.85].map((x) => (
          <group key={x} position={[x, -0.05, 0]}>
            <mesh castShadow position={[0, 0.2, -0.32]}>
              <boxGeometry args={[0.06, 0.95, 0.06]} />
              <meshStandardMaterial color="#22201d" roughness={0.55} metalness={0.4} />
            </mesh>
            <mesh castShadow position={[0, 0.2, 0.32]}>
              <boxGeometry args={[0.06, 0.95, 0.06]} />
              <meshStandardMaterial color="#22201d" roughness={0.55} metalness={0.4} />
            </mesh>
            {/* Foot */}
            <mesh castShadow position={[0, -0.27, 0]}>
              <boxGeometry args={[0.08, 0.03, 0.78]} />
              <meshStandardMaterial color="#22201d" roughness={0.55} metalness={0.4} />
            </mesh>
            {/* Top bracket */}
            <mesh castShadow position={[0, 0.66, 0]}>
              <boxGeometry args={[0.08, 0.03, 0.74]} />
              <meshStandardMaterial color="#22201d" roughness={0.55} metalness={0.4} />
            </mesh>
          </group>
        ))}
      </group>
    </Center>
  )
}

interface Viewer3DProps {
  className?: string
}

export function Viewer3D({ className }: Viewer3DProps) {
  return (
    <div className={className}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [2.6, 1.6, 3.2], fov: 38 }}
        className="touch-none"
        gl={{ antialias: true, preserveDrawingBuffer: false }}
      >
        <color attach="background" args={["#f5f1ec"]} />
        <ambientLight intensity={0.55} />
        <directionalLight
          position={[4, 6, 3]}
          intensity={1.1}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-4, 2, -3]} intensity={0.35} />

        <Suspense
          fallback={
            <Html center>
              <div className="flex flex-col items-center gap-2">
                <Spinner className="h-6 w-6 text-primary" />
                <p className="text-sm text-muted-foreground">Loading…</p>
              </div>
            </Html>
          }
        >
          <SlabTable />
          <ContactShadows
            position={[0, -0.5, 0]}
            opacity={0.5}
            scale={8}
            blur={2.6}
            far={3}
          />
          <Environment preset="apartment" />
        </Suspense>

        <OrbitControls
          makeDefault
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.55}
          target={[0, 0.2, 0]}
          minPolarAngle={Math.PI / 3.2}
          maxPolarAngle={Math.PI / 2.05}
          minAzimuthAngle={-Math.PI / 2}
          maxAzimuthAngle={Math.PI / 2}
        />
      </Canvas>
    </div>
  )
}
