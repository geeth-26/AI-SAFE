import React, { useState } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  ArrowRight,
  Sparkles,
  Info
} from 'lucide-react';

export default function ScenarioCard({ scenario, onScenarioComplete }) {
  const [selectedOption, setSelectedOption] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!selectedOption) return;
    setSubmitted(true);
  };

  const isCorrect = selectedOption === scenario.correctAnswer;

  return (
    <div className="cyber-card p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-cyber-border/70">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-amber-400" />
          <h3 className="text-lg font-bold text-white">Interactive Security Scenario</h3>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">
          Decision Point
        </span>
      </div>

      {/* Situation Description */}
      <div className="p-4 rounded-xl bg-slate-950/80 border border-cyber-border text-sm text-slate-200 leading-relaxed font-sans">
        <p className="font-medium">{scenario.situation}</p>
      </div>

      {/* Multiple Choice Options */}
      <div className="space-y-3">
        <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block">
          Choose Your Action:
        </label>

        <div className="grid grid-cols-1 gap-3">
          {scenario.options.map((option) => {
            const isSelected = selectedOption === option.id;
            let optionStyles = 'bg-cyber-surface hover:bg-cyber-highlight border-cyber-border text-slate-300';

            if (submitted) {
              if (option.id === scenario.correctAnswer) {
                optionStyles = 'bg-emerald-950/40 border-emerald-500 text-emerald-200 shadow-glow-emerald';
              } else if (isSelected && !isCorrect) {
                optionStyles = 'bg-rose-950/40 border-rose-500 text-rose-200 shadow-glow-danger';
              } else {
                optionStyles = 'bg-slate-950/40 border-cyber-border/40 text-slate-500 opacity-60';
              }
            } else if (isSelected) {
              optionStyles = 'bg-cyan-500/10 border-cyan-400 text-cyan-200 shadow-glow-cyan';
            }

            return (
              <button
                key={option.id}
                disabled={submitted}
                onClick={() => setSelectedOption(option.id)}
                className={`p-4 rounded-xl border text-left text-sm transition-all flex items-start gap-3.5 ${optionStyles} cursor-pointer disabled:cursor-default`}
              >
                <span className={`w-6 h-6 rounded-lg font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 border ${
                  isSelected || (submitted && option.id === scenario.correctAnswer)
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                    : 'bg-slate-900 text-slate-400 border-slate-700'
                }`}>
                  {option.id}
                </span>
                <span className="flex-1 leading-relaxed">{option.text}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit Decision Button */}
      {!submitted ? (
        <div className="pt-2 flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={!selectedOption}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-sm transition-all shadow-glow-cyan disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>Confirm Decision</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        /* Explanation Step (Step 4) */
        <div className="space-y-6 pt-4 border-t border-cyber-border/80 animate-fadeIn">
          <div className={`p-4 rounded-xl border flex items-start gap-3 ${
            isCorrect
              ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
              : 'bg-rose-950/30 border-rose-500/40 text-rose-300'
          }`}>
            {isCorrect ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <span className="font-bold text-base block font-mono">
                {isCorrect ? 'Correct Decision!' : 'Security Risk Detected'}
              </span>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                {scenario.explanation}
              </p>
            </div>
          </div>

          {/* Safer Approach Box */}
          <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/20 space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>Recommended Defensive Best Practice</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {scenario.saferApproach}
            </p>
          </div>

          {/* Advance to Mini Quiz */}
          <div className="flex justify-end pt-2">
            <button
              onClick={() => onScenarioComplete(isCorrect)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-sm transition-all shadow-glow-emerald cursor-pointer"
            >
              <span>Continue to Mini-Quiz</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
