import React from 'react';
import { 
  ShieldAlert, 
  EyeOff, 
  Key, 
  MailWarning, 
  Terminal, 
  BrainCircuit, 
  UserCheck, 
  FileLock, 
  Clock, 
  CheckCircle2, 
  ArrowRight,
  Sparkles
} from 'lucide-react';

const ICON_MAP = {
  ShieldAlert,
  EyeOff,
  Key,
  MailWarning,
  Terminal,
  BrainCircuit,
  UserCheck,
  FileLock,
};

export default function TopicCard({ topic, progress, onSelectTopic }) {
  const IconComponent = ICON_MAP[topic.icon] || ShieldAlert;
  const isCompleted = progress?.completed;
  const quizScore = progress?.quizScore ?? 0;
  const totalQuiz = progress?.totalQuiz ?? 3;

  const getDifficultyBadge = (diff) => {
    switch (diff?.toLowerCase()) {
      case 'beginner':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'intermediate':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      case 'advanced':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="cyber-card p-6 flex flex-col justify-between space-y-5 hover:border-cyan-500/50 group transition-all">
      <div className="space-y-4">
        {/* Top Badges & Icon */}
        <div className="flex items-center justify-between">
          <div className="p-3 rounded-xl bg-gradient-to-tr from-cyan-500/20 to-blue-500/10 border border-cyan-500/30 group-hover:border-cyan-400/60 text-cyber-cyan transition-all shadow-glow-cyan">
            <IconComponent className="w-6 h-6" />
          </div>

          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded text-[11px] font-mono border ${getDifficultyBadge(topic.difficulty)}`}>
              {topic.difficulty}
            </span>

            {isCompleted ? (
              <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 font-bold">
                <CheckCircle2 className="w-3 h-3" />
                {quizScore}/{totalQuiz} Quiz
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-slate-900 text-slate-400 border border-cyber-border">
                Not Started
              </span>
            )}
          </div>
        </div>

        {/* Title & Description */}
        <div className="space-y-1.5">
          <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
            {topic.title}
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
            {topic.description}
          </p>
        </div>
      </div>

      {/* Footer Details & Action Button */}
      <div className="pt-4 border-t border-cyber-border/70 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
          <Clock className="w-3.5 h-3.5 text-cyan-400" />
          <span>{topic.duration}</span>
        </div>

        <button
          onClick={() => onSelectTopic(topic)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
            isCompleted
              ? 'bg-cyber-surface hover:bg-slate-800 text-cyan-300 border border-cyan-500/30'
              : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-glow-cyan'
          }`}
        >
          <span>{isCompleted ? 'Review Module' : 'Start Lesson'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
