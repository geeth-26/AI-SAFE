import React from 'react';
import { Award, BookOpen, CheckCircle, Target, Trophy, RotateCcw } from 'lucide-react';

export default function ProgressCard({ stats, onResetProgress }) {
  const {
    completedCount = 0,
    totalTopics = 8,
    awarenessScore = 0,
    quizAccuracy = 0,
    learningLevel = 'Novice Defender',
  } = stats;

  const getLevelColor = () => {
    if (awarenessScore >= 85) return 'text-cyan-300 bg-cyan-500/10 border-cyan-500/30';
    if (awarenessScore >= 55) return 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30';
    if (awarenessScore >= 25) return 'text-amber-300 bg-amber-500/10 border-amber-500/30';
    return 'text-slate-300 bg-slate-800/80 border-slate-700';
  };

  return (
    <div className="cyber-card p-6 sm:p-8 space-y-6 border-cyan-500/30 shadow-glow-cyan">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-cyber-border/80">
        <div>
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-cyber-cyan" />
            <h2 className="text-xl font-bold text-white tracking-wide">Security Awareness Dashboard</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Calculated in real-time based on completed modules and mini-quiz assessments.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className={`px-3.5 py-1.5 rounded-full border text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 ${getLevelColor()}`}>
            <Award className="w-4 h-4" />
            <span>Level: {learningLevel}</span>
          </div>

          {completedCount > 0 && (
            <button
              onClick={onResetProgress}
              title="Reset tutor progress"
              className="p-1.5 rounded-lg bg-cyber-surface hover:bg-slate-800 text-slate-400 hover:text-rose-400 border border-cyber-border text-xs transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Overall Awareness Score */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-cyan-500/20 text-center space-y-1">
          <div className="flex items-center justify-center gap-1 text-[11px] font-mono text-cyan-400 uppercase tracking-wider">
            <Target className="w-3.5 h-3.5" />
            Awareness Score
          </div>
          <div className="text-3xl font-extrabold font-mono text-white">
            {awarenessScore} <span className="text-xs text-slate-500 font-normal">/ 100</span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-700"
              style={{ width: `${awarenessScore}%` }}
            />
          </div>
        </div>

        {/* Lessons Completed */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-emerald-500/20 text-center space-y-1">
          <div className="flex items-center justify-center gap-1 text-[11px] font-mono text-emerald-400 uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" />
            Lessons Completed
          </div>
          <div className="text-3xl font-extrabold font-mono text-white">
            {completedCount} <span className="text-xs text-slate-500 font-normal">/ {totalTopics}</span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-700"
              style={{ width: `${(completedCount / totalTopics) * 100}%` }}
            />
          </div>
        </div>

        {/* Quiz Accuracy */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-teal-500/20 text-center space-y-1">
          <div className="flex items-center justify-center gap-1 text-[11px] font-mono text-teal-400 uppercase tracking-wider">
            <CheckCircle className="w-3.5 h-3.5" />
            Quiz Accuracy
          </div>
          <div className="text-3xl font-extrabold font-mono text-white">
            {quizAccuracy}%
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
            <div
              className="h-full bg-teal-400 rounded-full transition-all duration-700"
              style={{ width: `${quizAccuracy}%` }}
            />
          </div>
        </div>

        {/* Status Tier */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-purple-500/20 text-center space-y-1">
          <div className="flex items-center justify-center gap-1 text-[11px] font-mono text-purple-400 uppercase tracking-wider">
            <Award className="w-3.5 h-3.5" />
            Completion Rate
          </div>
          <div className="text-3xl font-extrabold font-mono text-white">
            {Math.round((completedCount / totalTopics) * 100)}%
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
            <div
              className="h-full bg-purple-500 rounded-full transition-all duration-700"
              style={{ width: `${(completedCount / totalTopics) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
