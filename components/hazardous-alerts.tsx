'use client';

import { useEffect, useState } from 'react';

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
  orbitingBody: string;
}

export function HazardousAlerts() {
  const [hazardousAsteroids, setHazardousAsteroids] = useState<Asteroid[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAsteroids() {
      try {
        const response = await fetch('/api/asteroids');
        const data = await response.json();
        
        if (data.asteroids) {
          // Filter only hazardous asteroids and sort by closest approach date
          const hazardous = data.asteroids
            .filter((a: Asteroid) => a.isPotentiallyHazardous)
            .sort((a: Asteroid, b: Asteroid) => 
              new Date(a.closestApproachDate).getTime() - new Date(b.closestApproachDate).getTime()
            );
          setHazardousAsteroids(hazardous);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-cyan-400 text-lg font-mono">⟳ Scanning for hazardous objects...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-red-400 text-lg font-mono">{error}</div>
      </div>
    );
  }

  if (hazardousAsteroids.length === 0) {
    return (
      <div className="p-6 border border-green-500 bg-slate-900 bg-opacity-50">
        <p className="text-green-400 font-mono text-base">
          ✓ NO HAZARDOUS ASTEROIDS DETECTED
        </p>
        <p className="text-green-300 font-mono text-xs mt-2">
          All tracked near-Earth objects for the next 7 days are safe.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="p-4 border border-red-500 bg-red-950 bg-opacity-30">
        <p className="text-red-400 font-mono text-base font-bold">
          ⚠ ALERT: {hazardousAsteroids.length} POTENTIALLY HAZARDOUS ASTEROID(S) DETECTED
        </p>
        <p className="text-red-300 font-mono text-xs mt-2">
          Objects larger than 140m with close approach distances are classified as potentially hazardous.
        </p>
      </div>

      {hazardousAsteroids.map((asteroid) => (
        <div
          key={asteroid.id}
          className="p-4 border border-red-600 bg-slate-900 hover:bg-slate-800 transition-colors"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-red-400 font-mono font-bold text-lg">{asteroid.name}</h3>
              <div className="mt-3 grid grid-cols-2 gap-3 text-xs font-mono">
                <div>
                  <p className="text-slate-400">Diameter</p>
                  <p className="text-cyan-400">{asteroid.diameter.toFixed(3)} km</p>
                </div>
                <div>
                  <p className="text-slate-400">Distance from Earth</p>
                  <p className="text-blue-300">{asteroid.distanceKm.toFixed(0)} km</p>
                  <p className="text-blue-300 text-xs">{asteroid.distanceMiles.toFixed(0)} miles</p>
                </div>
                <div>
                  <p className="text-slate-400">Velocity</p>
                  <p className="text-green-400">{asteroid.velocityKmPerSec.toFixed(2)} km/s</p>
                  <p className="text-green-400 text-xs">{asteroid.velocityMilesPerHour.toFixed(0)} mi/h</p>
                </div>
                <div>
                  <p className="text-slate-400">Closest Approach</p>
                  <p className="text-purple-300">{asteroid.closestApproachDate}</p>
                </div>
              </div>
            </div>
            <div className="ml-4">
              <span className="px-3 py-2 bg-red-900 text-red-200 rounded font-mono text-xs font-bold">
                HAZARDOUS
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
