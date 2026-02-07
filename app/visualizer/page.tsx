'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Asteroid3DVisualizer } from '@/components/asteroid-3d-scene';

export default function VisualizerPage() {
  const router = useRouter();

  async function handleLogout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/auth/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  }

  return (
    <div className="relative w-full h-screen bg-slate-950">
      {/* Header overlay */}
      <header className="absolute top-0 left-0 right-0 z-20 border-b border-cyan-500 bg-slate-950 bg-opacity-90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-mono font-bold text-cyan-400 tracking-wider">
                3D ASTEROID VISUALIZER
              </h1>
              <p className="text-slate-400 font-mono text-xs mt-1">
                Interactive visualization of near-Earth asteroids
              </p>
            </div>
            <div className="flex items-center gap-4">
              <nav className="flex gap-4">
                <Link
                  href="/"
                  className="px-4 py-2 border border-cyan-400 text-cyan-400 font-mono text-sm hover:bg-cyan-900 hover:bg-opacity-30 transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  href="/asteroids"
                  className="px-4 py-2 border border-blue-400 text-blue-400 font-mono text-sm hover:bg-blue-900 hover:bg-opacity-30 transition-colors"
                >
                  All Asteroids
                </Link>
                <Link
                  href="/visualizer"
                  className="px-4 py-2 border border-purple-400 text-purple-400 font-mono text-sm hover:bg-purple-900 hover:bg-opacity-30 transition-colors"
                >
                  Visualizer
                </Link>
              </nav>
              <button
                onClick={handleLogout}
                className="px-4 py-2 border border-red-400 text-red-400 font-mono text-sm hover:bg-red-900 hover:bg-opacity-30 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Controls overlay */}
      <div className="absolute bottom-6 left-6 z-20 p-4 border border-blue-500 bg-slate-950 bg-opacity-90 max-w-sm font-mono text-xs">
        <p className="text-blue-400 font-bold mb-2">CONTROLS</p>
        <p className="text-slate-300 leading-relaxed">
          ► Click asteroids to view details<br />
          ► Drag to rotate view<br />
          ► Scroll to zoom in/out<br />
          ► Right-click + drag to pan<br />
          ► Red = Hazardous | Purple = Safe
        </p>
      </div>

      {/* 3D Visualizer */}
      <Asteroid3DVisualizer />
    </div>
  );
}
