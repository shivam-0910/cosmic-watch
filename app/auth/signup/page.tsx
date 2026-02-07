'use client';

import React from "react"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Signup failed');
        return;
      }

      router.push('/');
    } catch (err) {
      setError('An error occurred. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white overflow-x-hidden flex items-center justify-center">
      {/* Starfield background effect */}
      <div className="fixed inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-10 left-10 w-1 h-1 bg-cyan-400 rounded-full"></div>
        <div className="absolute top-20 right-20 w-1 h-1 bg-blue-400 rounded-full"></div>
        <div className="absolute bottom-32 left-32 w-1 h-1 bg-purple-400 rounded-full"></div>
        <div className="absolute top-40 left-1/2 w-1 h-1 bg-cyan-300 rounded-full"></div>
        <div className="absolute bottom-20 right-40 w-1 h-1 bg-blue-300 rounded-full"></div>
        <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-purple-300 rounded-full"></div>
      </div>

      <div className="w-full max-w-md z-10">
        <div className="border border-blue-400 bg-slate-900 bg-opacity-80 p-8 rounded">
          <h1 className="text-3xl font-mono font-bold text-cyan-400 mb-2 tracking-wider text-center">
            ASTEROID EXPLORER
          </h1>
          <p className="text-slate-400 font-mono text-xs text-center mb-8">
            Create your account
          </p>

          {error && (
            <div className="mb-4 p-3 border border-red-500 bg-red-900 bg-opacity-30 text-red-300 font-mono text-sm rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-cyan-400 font-mono text-sm mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-slate-800 border border-slate-600 text-white font-mono text-sm px-3 py-2 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
              />
            </div>

            <div>
              <label className="block text-cyan-400 font-mono text-sm mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-slate-800 border border-slate-600 text-white font-mono text-sm px-3 py-2 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
              />
            </div>

            <div>
              <label className="block text-cyan-400 font-mono text-sm mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-slate-800 border border-slate-600 text-white font-mono text-sm px-3 py-2 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
              />
            </div>

            <div>
              <label className="block text-cyan-400 font-mono text-sm mb-2">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full bg-slate-800 border border-slate-600 text-white font-mono text-sm px-3 py-2 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-800 border border-blue-400 text-blue-400 font-mono text-sm py-2 hover:bg-blue-900 hover:bg-opacity-30 transition-colors disabled:opacity-50"
            >
              {loading ? '⟳ Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-700">
            <p className="text-slate-400 font-mono text-xs text-center mb-4">
              Already have an account?
            </p>
            <Link
              href="/auth/login"
              className="block w-full bg-slate-800 border border-cyan-400 text-cyan-400 font-mono text-sm py-2 text-center hover:bg-cyan-900 hover:bg-opacity-30 transition-colors"
            >
              Login
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
