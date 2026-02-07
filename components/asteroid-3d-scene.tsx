'use client';

import { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree, Html } from '@react-three/fiber';
import { Sphere, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface Asteroid {
  id: string;
  name: string;
  diameter: number;
  isPotentiallyHazardous: boolean;
  distanceKm: number;
  distanceMiles: number;
  velocityKmPerSec: number;
  velocityMilesPerHour: number;
  closestApproachDate: string;
}

interface OrbitalData {
  angle: number;
  radius: number;
  height: number;
  orbitSpeed: number;
}

function Earth() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.0003;
    }
  });

  return (
    <Sphere ref={meshRef} args={[2, 64, 64]}>
      <meshStandardMaterial
        color="#0ea5e9"
        metalness={0.4}
        roughness={0.7}
        emissive="#0369a1"
        emissiveIntensity={0.2}
      />
    </Sphere>
  );
}

interface AsteroidObjectProps {
  asteroid: Asteroid;
  orbitalData: OrbitalData;
  onSelect: (asteroid: Asteroid) => void;
  isSelected: boolean;
}

function AsteroidObject({ asteroid, orbitalData, onSelect, isSelected }: AsteroidObjectProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const angleRef = useRef(orbitalData.angle);

  useFrame(() => {
    // Update orbital position based on velocity
    angleRef.current += orbitalData.orbitSpeed;

    if (groupRef.current) {
      const x = Math.cos(angleRef.current) * orbitalData.radius;
      const z = Math.sin(angleRef.current) * orbitalData.radius;
      groupRef.current.position.set(x, orbitalData.height, z);
    }

    if (meshRef.current) {
      meshRef.current.rotation.x += Math.random() * 0.01;
      meshRef.current.rotation.y += Math.random() * 0.01;

      if (isSelected) {
        meshRef.current.scale.set(1.3, 1.3, 1.3);
      } else if (hovered) {
        meshRef.current.scale.set(1.15, 1.15, 1.15);
      } else {
        meshRef.current.scale.set(1, 1, 1);
      }
    }
  });

  const size = Math.max(0.15, Math.min(asteroid.diameter * 0.3, 1.5));
  const color = asteroid.isPotentiallyHazardous ? '#ef4444' : '#8b5cf6';

  return (
    <group ref={groupRef}>
      <Sphere
        ref={meshRef}
        args={[size, 16, 16]}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onClick={() => onSelect(asteroid)}
      >
        <meshStandardMaterial
          color={color}
          metalness={0.8}
          roughness={0.2}
          emissive={color}
          emissiveIntensity={isSelected || hovered ? 0.8 : 0.4}
        />
      </Sphere>
    </group>
  );
}

interface Scene3DProps {
  asteroids: Asteroid[];
  onAsteroidSelect: (asteroid: Asteroid | null) => void;
  selectedAsteroid: Asteroid | null;
}

function Scene3D({ asteroids, onAsteroidSelect, selectedAsteroid }: Scene3DProps) {
  // Generate orbital data for asteroids with velocity-based speed
  const orbitalDataMap = new Map<string, OrbitalData>();

  asteroids.forEach((asteroid, index) => {
    const angle = (index / asteroids.length) * Math.PI * 2;
    const radius = 8 + Math.random() * 8;
    const height = (Math.random() - 0.5) * 6;
    
    // Scale orbit speed based on velocity: normalize to 0.0001 - 0.0008 range
    const minVelocity = Math.min(...asteroids.map(a => a.velocityKmPerSec));
    const maxVelocity = Math.max(...asteroids.map(a => a.velocityKmPerSec));
    const velocityRange = maxVelocity - minVelocity || 1;
    const normalizedVelocity = (asteroid.velocityKmPerSec - minVelocity) / velocityRange;
    const orbitSpeed = 0.0001 + normalizedVelocity * 0.0007;

    orbitalDataMap.set(asteroid.id, {
      angle,
      radius,
      height,
      orbitSpeed,
    });
  });

  return (
    <>
      <color attach="background" args={['#0f172a']} />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#8b5cf6" />

      <Earth />

      {asteroids.map((asteroid) => {
        const orbitalData = orbitalDataMap.get(asteroid.id);
        if (!orbitalData) return null;

        return (
          <AsteroidObject
            key={asteroid.id}
            asteroid={asteroid}
            orbitalData={orbitalData}
            onSelect={onAsteroidSelect}
            isSelected={selectedAsteroid?.id === asteroid.id}
          />
        );
      })}

      <OrbitControls
        autoRotate
        autoRotateSpeed={0.5}
        enableZoom
        enablePan
        minDistance={5}
        maxDistance={50}
      />
    </>
  );
}

export function Asteroid3DVisualizer() {
  const [asteroids, setAsteroids] = useState<Asteroid[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAsteroid, setSelectedAsteroid] = useState<Asteroid | null>(null);

  useEffect(() => {
    async function fetchAsteroids() {
      try {
        const response = await fetch('/api/asteroids');
        const data = await response.json();
        if (data.asteroids) {
          setAsteroids(data.asteroids);
        }
      } catch (err) {
        setError('Failed to load asteroid data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchAsteroids();
  }, []);

  if (error) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-slate-950">
        <div className="text-red-400 text-lg font-mono">{error}</div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen relative">
      {loading ? (
        <div className="flex items-center justify-center h-full bg-slate-950">
          <div className="text-cyan-400 text-lg font-mono">⟳ Initializing 3D scene...</div>
        </div>
      ) : (
        <>
          <Canvas camera={{ position: [0, 10, 20], fov: 45 }}>
            <Scene3D 
              asteroids={asteroids} 
              onAsteroidSelect={setSelectedAsteroid}
              selectedAsteroid={selectedAsteroid}
            />
          </Canvas>

          {/* Side Panel with Asteroid Details */}
          {selectedAsteroid && (
            <div className="absolute right-6 top-1/2 transform -translate-y-1/2 z-20 bg-slate-950 border-2 border-cyan-400 p-6 w-80 text-white font-mono shadow-2xl">
              <div className="flex items-start justify-between mb-4">
                <h2 className="text-cyan-400 font-bold text-lg">{selectedAsteroid.name}</h2>
                <button
                  onClick={() => setSelectedAsteroid(null)}
                  className="text-slate-400 hover:text-cyan-400 text-xl leading-none font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 text-sm">
                <div className="pb-3 border-b border-slate-700">
                  <p className="text-slate-400 mb-1">Diameter</p>
                  <p className="text-blue-400 font-bold">{selectedAsteroid.diameter.toFixed(3)} km</p>
                </div>

                <div className="pb-3 border-b border-slate-700">
                  <p className="text-slate-400 mb-1">Distance from Earth</p>
                  <p className="text-green-400 font-bold">
                    {selectedAsteroid.distanceKm.toFixed(0)} km
                  </p>
                  <p className="text-green-300 text-xs">({selectedAsteroid.distanceMiles.toFixed(0)} miles)</p>
                </div>

                <div className="pb-3 border-b border-slate-700">
                  <p className="text-slate-400 mb-1">Velocity</p>
                  <p className="text-purple-400 font-bold">
                    {selectedAsteroid.velocityKmPerSec.toFixed(2)} km/s
                  </p>
                  <p className="text-purple-300 text-xs">({selectedAsteroid.velocityMilesPerHour.toFixed(0)} mi/h)</p>
                </div>

                <div className="pb-3 border-b border-slate-700">
                  <p className="text-slate-400 mb-1">Closest Approach</p>
                  <p className="text-yellow-400 font-bold">{selectedAsteroid.closestApproachDate}</p>
                </div>

                <div className="pt-2">
                  <span
                    className={`inline-block px-3 py-1 text-xs font-bold rounded ${
                      selectedAsteroid.isPotentiallyHazardous
                        ? 'bg-red-900 border border-red-600 text-red-200'
                        : 'bg-green-900 border border-green-600 text-green-200'
                    }`}
                  >
                    {selectedAsteroid.isPotentiallyHazardous ? '⚠ HAZARDOUS' : '✓ SAFE'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
