import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, Terminal, BookOpen, Cpu } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function Navbar() {
  const location = useLocation();

  const isCurrent = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 border-b border-cyber-border bg-cyber-bg/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative p-2 rounded-xl bg-gradient-to-tr from-cyan-500/20 to-blue-500/10 border border-cyan-500/30 group-hover:border-cyan-400/60 transition-all shadow-glow-cyan">
              <Shield className="w-6 h-6 text-cyber-cyan" />
              <span className="absolute inset-0 rounded-xl bg-cyan-400/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-wider text-white flex items-center gap-1.5">
                AI<span className="text-cyber-cyan">-SAFE</span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  v0.1
                </span>
              </span>
              <p className="text-[11px] text-slate-400 font-mono hidden sm:block">
                AI Awareness & Security Tutor
              </p>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link
              to="/"
              className={`flex items-center gap-2 transition-colors ${
                isCurrent('/')
                  ? 'text-cyber-cyan font-semibold drop-shadow-[0_0_8px_rgba(0,242,254,0.4)]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Terminal className="w-4 h-4" />
              Dashboard
            </Link>
            <Link
              to="/scanner"
              className={`flex items-center gap-2 transition-colors ${
                isCurrent('/scanner')
                  ? 'text-cyber-cyan font-semibold drop-shadow-[0_0_8px_rgba(0,242,254,0.4)]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Cpu className="w-4 h-4" />
              AI Threat Scanner
            </Link>
            <Link
              to="/tutor"
              className={`flex items-center gap-2 transition-colors ${
                isCurrent('/tutor')
                  ? 'text-cyber-cyan font-semibold drop-shadow-[0_0_8px_rgba(0,242,254,0.4)]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Tutor Modules
            </Link>
          </nav>

          {/* Right Action & Live Health Indicator */}
          <div className="flex items-center gap-3">
            <StatusBadge />
          </div>
        </div>
      </div>
    </header>
  );
}
