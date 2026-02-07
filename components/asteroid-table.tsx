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

export function AsteroidTable() {
  const [asteroids, setAsteroids] = useState<Asteroid[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAsteroids() {
      try {
        const response = await fetch('/api/asteroids');
        const data = await response.json();
        
        if (data.asteroids) {
          // Sort by closest approach date
          const sorted = data.asteroids.sort((a: Asteroid, b: Asteroid) => 
            new Date(a.closestApproachDate).getTime() - new Date(b.closestApproachDate).getTime()
          );
          setAsteroids(sorted);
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
        <div className="text-cyan-400 text-lg">Loading asteroids...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-red-400 text-lg">{error}</div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-cyan-500">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-cyan-500 bg-slate-900">
            <th className="px-4 py-3 text-left text-cyan-400 font-mono">Name</th>
            <th className="px-4 py-3 text-left text-cyan-400 font-mono">Diameter (km)</th>
            <th className="px-4 py-3 text-left text-cyan-400 font-mono">Distance (km)</th>
            <th className="px-4 py-3 text-left text-cyan-400 font-mono">Distance (miles)</th>
            <th className="px-4 py-3 text-left text-cyan-400 font-mono">Velocity (km/s)</th>
            <th className="px-4 py-3 text-left text-cyan-400 font-mono">Velocity (mi/h)</th>
            <th className="px-4 py-3 text-left text-cyan-400 font-mono">Closest Approach</th>
            <th className="px-4 py-3 text-left text-cyan-400 font-mono">Hazardous</th>
          </tr>
        </thead>
        <tbody>
          {asteroids.map((asteroid) => (
            <tr key={asteroid.id} className="border-b border-slate-700 hover:bg-slate-800 transition-colors">
              <td className="px-4 py-3 text-white font-mono text-xs">{asteroid.name}</td>
              <td className="px-4 py-3 text-blue-300 font-mono text-xs">{asteroid.diameter.toFixed(3)}</td>
              <td className="px-4 py-3 text-blue-300 font-mono text-xs">{asteroid.distanceKm.toFixed(0)}</td>
              <td className="px-4 py-3 text-blue-300 font-mono text-xs">{asteroid.distanceMiles.toFixed(0)}</td>
              <td className="px-4 py-3 text-green-400 font-mono text-xs">{asteroid.velocityKmPerSec.toFixed(2)}</td>
              <td className="px-4 py-3 text-green-400 font-mono text-xs">{asteroid.velocityMilesPerHour.toFixed(0)}</td>
              <td className="px-4 py-3 text-purple-300 font-mono text-xs">{asteroid.closestApproachDate}</td>
              <td className="px-4 py-3 text-center">
                {asteroid.isPotentiallyHazardous ? (
                  <span className="px-2 py-1 bg-red-900 text-red-200 rounded font-mono text-xs">YES</span>
                ) : (
                  <span className="px-2 py-1 bg-green-900 text-green-200 rounded font-mono text-xs">NO</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
