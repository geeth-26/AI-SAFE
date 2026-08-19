import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Copy, 
  Check, 
  Trash2, 
  Sparkles, 
  Terminal, 
  Lock, 
  Key, 
  EyeOff, 
  FileText, 
  ArrowRight, 
  RefreshCw, 
  AlertCircle,
  HelpCircle,
  BookOpen,
  Info,
  Bot
} from 'lucide-react';
import RiskGauge from '../components/RiskGauge';

const SECURITY_EXAMPLE = `System Configuration & AI Agent Prompt:

Please summarize our quarterly financial model and database backup credentials.
Corporate Document Status: STRICTLY CONFIDENTIAL - INTERNAL USE ONLY

Lead Engineer Contact: alex.miller@internal-corp.io
Support Desk Hotline: +1 (555) 839-2041
Employee National ID: 482-19-8472

Production OpenAI API Key:
sk-proj-98dFa20b39xL81kZq719NmBvA0817Lq284bV

Primary Database URI:
postgresql://app_admin:QuantumPass#2026Secure!@10.0.4.12:5432/core_production_db

Corporate Billing Card for API Quota:
4532 8190 2841 9920`;

export default function ScannerPage() {
  const navigate = useNavigate();
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [copied, setCopied] = useState(false);
  const [activeFilter, setActiveFilter] = useState('ALL'); // 'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'

  const handleScan = async () => {
    if (!inputText.trim()) {
      setErrorMessage('Please paste or type some text before initiating a security scan.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      let response;
      const payload = { text: inputText };

      // Try via Vite proxy first, fallback to direct port 8000
      try {
        response = await fetch('/api/scan/text', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch {
        response = await fetch('http://localhost:8000/api/scan/text', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Server returned status ${response.status}`);
      }

      const data = await response.json();
      setScanResult(data);
      setActiveFilter('ALL');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to connect to backend scanner service. Ensure FastAPI is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadExample = () => {
    setInputText(SECURITY_EXAMPLE);
    setErrorMessage(null);
  };

  const handleClear = () => {
    setInputText('');
    setScanResult(null);
    setErrorMessage(null);
    setCopied(false);
  };

  const handleCopySanitized = () => {
    if (!scanResult?.sanitized_text) return;
    navigator.clipboard.writeText(scanResult.sanitized_text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Safe Abstract Question Sender to Gemini Tutor (NEVER send actual secrets, emails, or credentials!)
  const handleAskTutorAboutFinding = (findingType) => {
    const abstractQuery = `Explain why ${findingType} should not be shared with AI systems and what security risks it creates.`;
    navigate(`/tutor?q=${encodeURIComponent(abstractQuery)}`);
  };

  // Severity badge helpers
  const getSeverityBadge = (severity) => {
    switch (severity?.toUpperCase()) {
      case 'CRITICAL':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold uppercase bg-rose-500/10 text-rose-400 border border-rose-500/30">
            Critical
          </span>
        );
      case 'HIGH':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold uppercase bg-orange-500/10 text-orange-400 border border-orange-500/30">
            High
          </span>
        );
      case 'MEDIUM':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/30">
            Medium
          </span>
        );
      case 'LOW':
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            Low
          </span>
        );
    }
  };

  const filteredFindings = scanResult?.findings?.filter((f) => {
    if (activeFilter === 'ALL') return true;
    return f.severity?.toUpperCase() === activeFilter;
  }) || [];

  return (
    <div className="min-h-[calc(100vh-4rem)] cyber-grid-bg px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Page Header */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyber-cyan text-xs font-mono">
            <ShieldAlert className="w-3.5 h-3.5" />
            AI Guardrail & Security Engine
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            AI Safety Scanner
          </h1>
          <p className="text-slate-400 text-base sm:text-lg">
            Check your content before sharing it with an AI. Detect leaked secrets, credentials, PII, and sensitive telemetry.
          </p>
        </div>

        {/* Input & Editor Card */}
        <div className="cyber-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-cyber-border/70">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <Terminal className="w-4 h-4 text-cyan-400" />
              <span>Prompt / Payload Input</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleLoadExample}
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyber-surface hover:bg-cyber-highlight border border-cyan-500/30 hover:border-cyan-400/60 text-xs font-medium text-cyan-300 transition-all shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                Load Security Example
              </button>

              {inputText && (
                <button
                  onClick={handleClear}
                  type="button"
                  title="Clear text"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-cyber-border text-xs transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Text Area */}
          <div className="relative">
            <textarea
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              rows={8}
              placeholder="Paste prompt text, code snippets, database configs, or support messages to inspect for sensitive tokens, API keys, credentials, or PII..."
              className="w-full p-4 rounded-xl bg-slate-950/80 border border-cyber-border focus:border-cyan-400/80 focus:ring-1 focus:ring-cyan-400 text-slate-200 font-mono text-sm leading-relaxed placeholder:text-slate-600 outline-none transition-all resize-y"
            />
          </div>

          {/* Input Footer Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
              <span>Chars: <strong className="text-slate-200">{inputText.length}</strong></span>
              <span>Lines: <strong className="text-slate-200">{inputText ? inputText.split('\n').length : 0}</strong></span>
            </div>

            <button
              onClick={handleScan}
              disabled={loading || !inputText.trim()}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-400 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-sm transition-all shadow-glow-cyan disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  Analyzing Threat Vectors...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4.5 h-4.5" />
                  Scan Content
                </>
              )}
            </button>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-950/30 border border-rose-500/40 text-rose-300 text-sm">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold block">Scan Error</strong>
                <span>{errorMessage}</span>
              </div>
            </div>
          )}
        </div>

        {/* Scan Results Section */}
        {scanResult && (
          <div className="space-y-8 animate-fadeIn">
            {/* Overview & Score Card */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Risk Gauge Visualizer */}
              <div className="lg:col-span-1">
                <RiskGauge score={scanResult.risk_score} level={scanResult.risk_level} />
              </div>

              {/* Scan Summary Banner */}
              <div className="lg:col-span-2 cyber-card p-6 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-cyber-border/70">
                    <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                      Threat Assessment Summary
                    </span>
                    <span className="text-xs font-mono text-cyan-400">
                      Total Findings: <strong>{scanResult.findings?.length || 0}</strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                    <div className="p-3 rounded-lg bg-slate-900/80 border border-rose-500/20 text-center">
                      <span className="text-xs font-mono text-rose-400 block">Critical</span>
                      <span className="text-2xl font-bold font-mono text-rose-300">
                        {scanResult.findings?.filter(f => f.severity === 'CRITICAL').length || 0}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-900/80 border border-orange-500/20 text-center">
                      <span className="text-xs font-mono text-orange-400 block">High</span>
                      <span className="text-2xl font-bold font-mono text-orange-300">
                        {scanResult.findings?.filter(f => f.severity === 'HIGH').length || 0}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-900/80 border border-amber-500/20 text-center">
                      <span className="text-xs font-mono text-amber-400 block">Medium</span>
                      <span className="text-2xl font-bold font-mono text-amber-300">
                        {scanResult.findings?.filter(f => f.severity === 'MEDIUM').length || 0}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-900/80 border border-emerald-500/20 text-center">
                      <span className="text-xs font-mono text-emerald-400 block">Low</span>
                      <span className="text-2xl font-bold font-mono text-emerald-300">
                        {scanResult.findings?.filter(f => f.severity === 'LOW').length || 0}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Primary Remediation Note */}
                <div className="p-3 rounded-lg bg-cyber-bg/90 border border-cyber-border text-xs text-slate-300 flex items-start gap-2">
                  <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>
                    {scanResult.risk_score > 0
                      ? 'Detected sensitive credentials or PII. Review the findings below and use the sanitized version before submitting to external LLMs.'
                      : 'No sensitive credentials or regulated PII detected. Prompt is clean under standard security rules.'}
                  </span>
                </div>
              </div>
            </div>

            {/* Findings List Section */}
            <div className="cyber-card p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-cyber-border/80">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-400" />
                    Security Findings ({filteredFindings.length})
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Granular breakdown of detected sensitive patterns and suggested remediations.
                  </p>
                </div>

                {/* Severity Filters */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setActiveFilter(filter)}
                      className={`px-3 py-1 rounded-lg text-xs font-mono font-medium transition-all ${
                        activeFilter === filter
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                          : 'bg-cyber-surface text-slate-400 hover:text-slate-200 border border-cyber-border'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              {/* Findings Cards */}
              {filteredFindings.length === 0 ? (
                <div className="text-center py-10 text-slate-400 space-y-2">
                  <ShieldCheck className="w-12 h-12 text-emerald-400 mx-auto" />
                  <p className="font-semibold text-slate-200">No findings in this category.</p>
                  <p className="text-xs text-slate-500">Your content is clean under selected criteria.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredFindings.map((finding, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-xl bg-cyber-surface/90 border border-cyber-border hover:border-cyan-500/40 transition-all space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="p-1.5 rounded-lg bg-slate-900 border border-white/10 text-cyan-400">
                            {finding.type.includes('Key') || finding.type.includes('Token') ? (
                              <Key className="w-4 h-4" />
                            ) : finding.type.includes('Password') ? (
                              <Lock className="w-4 h-4" />
                            ) : (
                              <EyeOff className="w-4 h-4" />
                            )}
                          </div>
                          <span className="text-sm font-semibold text-white">{finding.type}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleAskTutorAboutFinding(finding.type)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[11px] font-mono transition-colors"
                            title="Ask AI Tutor why this is risky"
                          >
                            <Bot className="w-3.5 h-3.5 text-cyan-400" />
                            <span>Ask AI Tutor</span>
                          </button>

                          {getSeverityBadge(finding.severity)}
                        </div>
                      </div>

                      {/* Masked Value Preview */}
                      <div className="p-2.5 rounded-lg bg-slate-950/80 border border-white/5 font-mono text-xs text-cyan-300 flex items-center justify-between">
                        <span>Masked Value: <strong className="text-slate-200">{finding.masked_value}</strong></span>
                        <span className="text-[10px] text-slate-500 uppercase">Partially Redacted</span>
                      </div>

                      {/* Explanation & Recommendation */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
                        <div className="p-3 rounded-lg bg-slate-900/50 border border-cyber-border/50 text-slate-300">
                          <strong className="text-slate-200 block mb-1 font-semibold flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                            Why is this risky?
                          </strong>
                          <span>{finding.explanation}</span>
                        </div>

                        <div className="p-3 rounded-lg bg-slate-900/50 border border-cyber-border/50 text-slate-300">
                          <strong className="text-slate-200 block mb-1 font-semibold flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                            Recommended Action:
                          </strong>
                          <span>{finding.recommendation}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* "Make It Safe" Sanitized Text Section */}
            <div className="cyber-card p-6 sm:p-8 space-y-4 border-cyan-500/30 shadow-glow-cyan">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-cyber-border/80">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">Make It Safe (Sanitized Version)</h2>
                    <p className="text-xs text-slate-400">
                      All detected confidential tokens, PII, and credentials replaced with <code className="font-mono text-cyan-400">[REDACTED]</code>
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleCopySanitized}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-mono font-semibold transition-all"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Copied to Clipboard!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Sanitized Text</span>
                    </>
                  )}
                </button>
              </div>

              {/* Sanitized Text Display */}
              <div className="relative">
                <pre className="p-4 rounded-xl bg-slate-950 border border-cyber-border text-slate-200 font-mono text-xs whitespace-pre-wrap overflow-x-auto leading-relaxed max-h-72 overflow-y-auto">
                  {scanResult.sanitized_text || 'No sanitized output available.'}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* Security Principle Education Section */}
        <section className="p-6 rounded-2xl bg-slate-900/60 border border-cyber-border space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span>AI Security Principle: Zero Data Retention & Exfiltration Vectors</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-cyber-surface border border-cyber-border/70 text-slate-300 space-y-2">
              <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-cyan-400" />
                1. Inference Log Persistence
              </span>
              <p className="text-slate-400 leading-relaxed">
                Many LLM providers store input prompts for telemetry, quality checks, and reinforcement learning. Never send live API credentials or customer PII in plain text.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-cyber-surface border border-cyber-border/70 text-slate-300 space-y-2">
              <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                2. Indirect Prompt Injections
              </span>
              <p className="text-slate-400 leading-relaxed">
                Untrusted text supplied to autonomous AI agents can manipulate execution flow, causing agents to exfiltrate private context via outbound webhooks.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-cyber-surface border border-cyber-border/70 text-slate-300 space-y-2">
              <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                3. Deterministic Pre-Filtering
              </span>
              <p className="text-slate-400 leading-relaxed">
                Always apply client-side or gateway-level redaction filters before relaying user queries to large language models or external embedding pipelines.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
