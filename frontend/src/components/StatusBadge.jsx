import React, { useState, useEffect } from 'react';
import { ShieldCheck, ShieldAlert, RefreshCw, Activity } from 'lucide-react';

export default function StatusBadge() {
  const [status, setStatus] = useState('checking'); // 'checking' | 'connected' | 'disconnected'
  const [lastCheck, setLastCheck] = useState(null);

  const checkHealth = async () => {
    setStatus('checking');
    try {
      // First try relative path (/api/health) handled by Vite proxy
      // and fallback to absolute localhost:8000
      let response;
      try {
        response = await fetch('/api/health', { signal: AbortSignal.timeout(2500) });
      } catch (err) {
        response = await fetch('http://localhost:8000/api/health', { credentials: 'omit', signal: AbortSignal.timeout(2500) });
      }

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'ok') {
          setStatus('connected');
        } else {
          setStatus('disconnected');
        }
      } else {
        setStatus('disconnected');
      }
    } catch (error) {
      setStatus('disconnected');
    } finally {
      setLastCheck(new Date().toLocaleTimeString());
    }
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyber-surface border border-cyber-border text-xs font-medium">
      <div className="flex items-center gap-1.5">
        {status === 'checking' && (
          <>
            <span className="w-2 h-2 rounded-full bg-cyber-warning animate-ping" />
            <span className="text-amber-400 font-mono">Checking API...</span>
          </>
        )}

        {status === 'disconnected' && (
          <>
            <span className="w-2 h-2 rounded-full bg-cyber-danger shadow-[0_0_8px_rgba(244,63,94,0.8)]" />
            <span className="text-rose-400 font-mono">Backend: Offline</span>
          </>
        )}
      </div>

      <button
        onClick={checkHealth}
        title="Refresh health check"
        className="text-slate-400 hover:text-cyan-400 transition-colors p-0.5"
      >
        <RefreshCw className={`w-3 h-3 ${status === 'checking' ? 'animate-spin' : ''}`} />
      </button>
    </div>
  );
}
