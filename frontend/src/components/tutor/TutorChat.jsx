import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  AlertTriangle, 
  ShieldCheck, 
  RotateCcw, 
  Cpu, 
  Terminal, 
  CheckCircle,
  Copy,
  Info,
  ExternalLink,
  RefreshCw
} from 'lucide-react';

const SUGGESTED_QUESTIONS = [
  "What information should I never share with AI?",
  "Why are API keys dangerous to paste in prompts?",
  "What is prompt injection and how does it work?",
  "How can I identify AI-generated phishing emails?",
  "How should I verify an AI-generated answer?",
];

export default function TutorChat({ initialQuery = '' }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'tutor',
      text: "Hello! I am **AI-SAFE**, your AI Security & Awareness Tutor. Ask me any question about LLM guardrails, data privacy, secret management, prompt injection, or social engineering defenses.",
      topic: "AI Safety Overview",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputQuery, setInputQuery] = useState(initialQuery || '');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (initialQuery) {
      handleSendMessage(initialQuery);
    }
  }, [initialQuery]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (queryText) => {
    const textToSend = (queryText || inputQuery).trim();
    if (!textToSend || loading) return;

    // Reset input and error
    setInputQuery('');
    setErrorMessage(null);

    const userMessageId = `user-${Date.now()}`;
    const newUserMsg = {
      id: userMessageId,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newUserMsg]);
    setLoading(true);

    // Timeout-controlled fetch helper
    const executePost = async (url) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 25000);
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: textToSend }),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        return res;
      } catch (err) {
        clearTimeout(timeoutId);
        throw err;
      }
    };

    try {
      let response;

      // 1. Try relative path (handled by Vite proxy)
      try {
        response = await executePost('/api/tutor/chat');
        // If proxy returns 404, fallback directly to localhost:8000
        if (response.status === 404) {
          response = await executePost('http://localhost:8000/api/tutor/chat');
        }
      } catch (proxyErr) {
        // If relative fetch failed, try direct port 8000
        response = await executePost('http://localhost:8000/api/tutor/chat');
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const detail = errorData.detail;

        if (response.status === 404) {
          throw new Error('API endpoint /api/tutor/chat not found (HTTP 404). Please ensure the FastAPI server is running on port 8000.');
        } else if (response.status === 401 || response.status === 403) {
          throw new Error(detail || 'Gemini authentication error (HTTP 401/403). Please verify your GEMINI_API_KEY in backend/.env.');
        } else if (response.status >= 500) {
          throw new Error(detail || `Server error (HTTP ${response.status}). Please check backend logs.`);
        } else {
          throw new Error(detail || `Request failed with status ${response.status}`);
        }
      }

      const data = await response.json();

      const tutorReply = {
        id: `tutor-${Date.now()}`,
        sender: 'tutor',
        text: data.response || 'No response received from AI Tutor.',
        topic: data.topic || 'AI Cybersecurity',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, tutorReply]);
    } catch (err) {
      if (err.name === 'AbortError') {
        setErrorMessage('AI Tutor is temporarily unavailable (request timed out after 25s). Please try again.');
      } else {
        setErrorMessage(err.message || 'Unable to connect to AI Tutor service. Ensure FastAPI backend is running on http://localhost:8000.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCopyText = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome',
        sender: 'tutor',
        text: "Chat cleared. Ask me another question about cybersecurity or AI safety best practices!",
        topic: "AI Safety Overview",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setErrorMessage(null);
  };

  // Markdown-like Renderer for bold, bullet points, headers, and code blocks
  const renderFormattedText = (rawText) => {
    if (!rawText) return null;

    const lines = rawText.split('\n');
    let inCodeBlock = false;
    let codeContent = [];

    const elements = [];

    lines.forEach((line, idx) => {
      if (line.startsWith('```')) {
        if (inCodeBlock) {
          elements.push(
            <pre key={`code-${idx}`} className="p-3 my-2 rounded-lg bg-slate-950 border border-cyber-border font-mono text-xs text-cyan-300 overflow-x-auto">
              {codeContent.join('\n')}
            </pre>
          );
          codeContent = [];
          inCodeBlock = false;
        } else {
          inCodeBlock = true;
        }
        return;
      }

      if (inCodeBlock) {
        codeContent.push(line);
        return;
      }

      // Headers (e.g. ### or ##)
      if (line.startsWith('### ')) {
        elements.push(
          <h4 key={idx} className="text-sm font-bold text-white mt-3 mb-1">
            {line.replace('### ', '')}
          </h4>
        );
        return;
      }

      if (line.startsWith('## ')) {
        elements.push(
          <h3 key={idx} className="text-base font-bold text-cyan-300 mt-3 mb-1">
            {line.replace('## ', '')}
          </h3>
        );
        return;
      }

      // Bullet points
      if (line.startsWith('- ') || line.startsWith('* ')) {
        const bulletText = line.substring(2);
        elements.push(
          <li key={idx} className="ml-4 list-disc text-slate-300 my-0.5 leading-relaxed">
            {parseInlineMarkdown(bulletText)}
          </li>
        );
        return;
      }

      // Numbered lists
      if (/^\d+\.\s/.test(line)) {
        const numText = line.replace(/^\d+\.\s/, '');
        elements.push(
          <li key={idx} className="ml-4 list-decimal text-slate-300 my-0.5 leading-relaxed">
            {parseInlineMarkdown(numText)}
          </li>
        );
        return;
      }

      // Regular line
      if (line.trim() === '') {
        elements.push(<div key={idx} className="h-2" />);
      } else {
        elements.push(
          <p key={idx} className="text-slate-300 leading-relaxed my-1">
            {parseInlineMarkdown(line)}
          </p>
        );
      }
    });

    return elements;
  };

  const parseInlineMarkdown = (text) => {
    // Basic inline bold and code replacement
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-slate-100 font-semibold">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={i} className="px-1.5 py-0.5 rounded bg-slate-950 border border-cyber-border font-mono text-[11px] text-cyan-300">{part.slice(1, -1)}</code>;
      }
      return part;
    });
  };

  return (
    <div className="cyber-card p-6 sm:p-8 space-y-6 border-cyan-500/40 shadow-glow-cyan">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-cyber-border/80">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-cyan-500/20 to-blue-500/20 border border-cyan-500/40 text-cyan-400">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                Ask the AI Security Tutor
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-cyan-400" />
                  AI Tutor • Powered by Gemini
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Ask questions about safe AI practices, threat vectors, prompt vulnerabilities, or security guardrails.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {messages.length > 1 && (
            <button
              onClick={handleClearChat}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyber-surface hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-cyber-border text-xs font-mono transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Chat</span>
            </button>
          )}
        </div>
      </div>

      {/* Safety Notice Banner */}
      <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 text-xs text-amber-300 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <strong className="font-semibold block text-amber-200">Security & Privacy Notice:</strong>
          <span>Never enter real passwords, API keys, financial information, government IDs, or confidential company data.</span>
        </div>
      </div>

      {/* Suggested Questions Carousel / Wrap */}
      <div className="space-y-2">
        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block">
          Suggested Security Inquiries:
        </span>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_QUESTIONS.map((question, idx) => (
            <button
              key={idx}
              disabled={loading}
              onClick={() => handleSendMessage(question)}
              className="px-3 py-1.5 rounded-lg bg-cyber-surface hover:bg-cyber-highlight border border-cyan-500/20 hover:border-cyan-400/50 text-xs text-cyan-300 hover:text-white transition-all text-left disabled:opacity-50 cursor-pointer"
            >
              {question}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Stream */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/90 border border-cyber-border min-h-[260px] max-h-[460px] overflow-y-auto space-y-4 font-sans text-xs">
        {messages.map((msg) => {
          const isTutor = msg.sender === 'tutor';

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isTutor ? 'justify-start' : 'justify-end'}`}
            >
              {isTutor && (
                <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shrink-0 mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[78%] p-4 rounded-2xl border space-y-2 ${
                  isTutor
                    ? 'bg-cyber-surface/90 border-cyber-border text-slate-200 rounded-tl-sm'
                    : 'bg-gradient-to-r from-cyan-600/90 to-blue-600/90 border-cyan-400/40 text-white rounded-tr-sm shadow-sm'
                }`}
              >
                {/* Message Header */}
                <div className="flex items-center justify-between gap-3 text-[10px] font-mono pb-1 border-b border-white/10">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold">
                      {isTutor ? 'AI-SAFE Tutor' : 'You'}
                    </span>
                    {msg.topic && isTutor && (
                      <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                        {msg.topic}
                      </span>
                    )}
                  </div>
                  <span className="text-slate-400">{msg.timestamp}</span>
                </div>

                {/* Message Content */}
                <div className="text-xs leading-relaxed">
                  {isTutor ? renderFormattedText(msg.text) : msg.text}
                </div>

                {/* Copy Action for Tutor Responses */}
                {isTutor && (
                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => handleCopyText(msg.id, msg.text)}
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-cyan-300 transition-colors"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <CheckCircle className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {loading && (
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shrink-0 animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-2xl bg-cyber-surface border border-cyber-border text-slate-300 rounded-tl-sm flex items-center gap-3">
              <span className="w-3.5 h-3.5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
              <span className="font-mono text-xs text-cyan-300">
                Gemini is generating educational security response...
              </span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/40 text-xs text-rose-300 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold block">Tutor Communication Notice:</strong>
            <span>{errorMessage}</span>
          </div>
        </div>
      )}

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex gap-2"
      >
        <div className="relative flex-1">
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            disabled={loading}
            placeholder="Ask about prompt injection, phishing detection, API secrets, or PII rules..."
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-cyber-border focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-slate-200 text-xs font-sans placeholder:text-slate-600 outline-none transition-all"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !inputQuery.trim()}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-400 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs font-mono transition-all shadow-glow-cyan disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Send Query</span>
        </button>
      </form>
    </div>
  );
}
