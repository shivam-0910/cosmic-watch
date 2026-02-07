'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { HazardousAlerts } from '@/components/hazardous-alerts';

interface User {
  id: string;
  email: string;
  name: string;
}

export default function Page() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await fetch('/api/auth/user');
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        }
      } catch (err) {
        console.error('Failed to fetch user:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, []);

  async function handleLogout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/auth/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      {/* Starfield background effect */}
      <div className="fixed inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-10 left-10 w-1 h-1 bg-cyan-400 rounded-full"></div>
        <div className="absolute top-20 right-20 w-1 h-1 bg-blue-400 rounded-full"></div>
        <div className="absolute bottom-32 left-32 w-1 h-1 bg-purple-400 rounded-full"></div>
        <div className="absolute top-40 left-1/2 w-1 h-1 bg-cyan-300 rounded-full"></div>
        <div className="absolute bottom-20 right-40 w-1 h-1 bg-blue-300 rounded-full"></div>
        <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-purple-300 rounded-full"></div>
      </div>

      {/* Header */}
      <header className="border-b border-cyan-500 bg-slate-950 bg-opacity-80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-mono font-bold text-cyan-400 tracking-wider">
                ASTEROID EXPLORER
              </h1>
              <p className="text-slate-400 font-mono text-sm mt-2">
                NASA Near-Earth Objects Database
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

      {/* Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!loading && user && (
          <div className="mb-6 p-4 border border-green-500 bg-slate-900 bg-opacity-50 rounded">
            <p className="text-green-300 font-mono text-sm">
              ► Welcome, <span className="font-bold text-green-400">{user.name}</span>! Ready to explore asteroids?
            </p>
          </div>
        )}

        <div className="mb-6 p-4 border border-blue-500 bg-slate-900 bg-opacity-50">
          <p className="text-blue-300 font-mono text-xs leading-relaxed">
            ► System Status: ONLINE<br />
            ► Data Source: NASA NeoWs API<br />
            ► Monitoring asteroids for the next 7 days<br />
            ► Dashboard shows potentially hazardous objects<br />
            ► View complete database in All Asteroids
          </p>
        </div>

        <h2 className="text-2xl font-mono font-bold text-cyan-400 mb-6 tracking-wider">
          HAZARDOUS OBJECT ALERTS
        </h2>

        <HazardousAlerts />

        <div className="mt-8 p-4 border border-purple-500 bg-slate-900 bg-opacity-50">
          <p className="text-purple-300 font-mono text-xs leading-relaxed">
            ► Hazardous Designation: Asteroids larger than 140m classified as potentially hazardous<br />
            ► Data updated from NASA NeoWs API<br />
            ► All measurements are approximate
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-cyan-500 bg-slate-950 bg-opacity-80 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-slate-500 font-mono text-xs text-center">
            Asteroid Explorer | Data provided by NASA
          </p>
        </div>
      </footer>
    </main>
  );
}
