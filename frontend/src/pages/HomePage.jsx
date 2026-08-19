import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Server,
  Terminal,
  Layers,
  Database,
  CheckCircle2,
  ArrowRight,
  Code2,
  Lock,
  Cpu,
  Zap,
  Globe,
  ShieldAlert,
  Sparkles,
  BookOpen,
  GraduationCap
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="relative min-h-[calc(100vh-4rem)] cyber-grid-bg px-4 sm:px-6 lg:px-8 py-10">
      {/* Background Ambient Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-2/3 right-10 w-[400px] h-[250px] bg-blue-600/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="relative max-w-6xl mx-auto space-y-10">
        {/* Hero Section */}
        <section className="text-center space-y-5 pt-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyber-cyan text-xs font-mono">
            <Zap className="w-3.5 h-3.5" />
            Full-Stack AI Security Suite
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white">
            AI Awareness & <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-500 bg-clip-text text-transparent">
              Security Tutor Platform
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-slate-300 text-base sm:text-lg leading-relaxed">
            Welcome to <strong className="text-cyan-300 font-semibold">AI-SAFE</strong>.
            An interactive cybersecurity tutor designed to analyze LLM vulnerabilities,
            detect prompt injections, and teach defensive AI engineering.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/tutor"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-400 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-sm transition-all shadow-glow-cyan"
            >
              <GraduationCap className="w-5 h-5" />
              Explore Security Tutor
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/scanner"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-cyber-surface hover:bg-cyber-highlight border border-cyan-500/40 text-cyan-300 hover:text-white font-bold text-sm transition-all"
            >
              <ShieldAlert className="w-5 h-5 text-cyan-400" />
              AI Threat Scanner
            </Link>
          </div>
        </section>

        {/* Dual Core Pillars Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Pillar 1: Tutor */}
          <div className="cyber-card p-6 sm:p-8 space-y-4 border-cyan-500/30 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <BookOpen className="w-3 h-3" />
                Interactive Curriculum
              </div>
              <h2 className="text-xl font-bold text-white">AI Security Awareness Tutor</h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Step-by-step interactive modules covering prompt injection, PII privacy, API key hygiene, hallucinations, deepfakes, and confidential IP governance.
              </p>
            </div>

            <Link
              to="/tutor"
              className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 hover:text-cyan-300 font-semibold pt-4"
            >
              <span>Start Learning Modules (8 Lessons)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Pillar 2: Scanner */}
          <div className="cyber-card p-6 sm:p-8 space-y-4 border-cyan-500/30 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <ShieldAlert className="w-3 h-3" />
                Live Pre-Flight Scanner
              </div>
              <h2 className="text-xl font-bold text-white">Deterministic Guardrail Engine</h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Scan your prompts and code payloads in-memory for accidental secrets, passwords, cards, or identifiers before sharing with public LLMs.
              </p>
            </div>

            <Link
              to="/scanner"
              className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 hover:text-cyan-300 font-semibold pt-4"
            >
              <span>Launch Safety Scanner</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
