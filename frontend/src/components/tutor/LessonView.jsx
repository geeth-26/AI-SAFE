import React, { useState } from 'react';
import { 
  ArrowLeft, 
  BookOpen, 
  FileCode, 
  HelpCircle, 
  Award, 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  AlertTriangle,
  Lightbulb,
  Sparkles,
  Trophy
} from 'lucide-react';
import ScenarioCard from './ScenarioCard';
import QuizCard from './QuizCard';

const STEPS = [
  { id: 1, label: 'Learn' },
  { id: 2, label: 'Example' },
  { id: 3, label: 'Scenario' },
  { id: 4, label: 'Mini-Quiz' },
  { id: 5, label: 'Completion' },
];

export default function LessonView({ 
  topic, 
  allTopics = [], 
  onBackToDashboard, 
  onCompleteLesson,
  onSelectNextTopic 
}) {
  const [currentStep, setCurrentStep] = useState(1);
  const [scenarioSuccess, setScenarioSuccess] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [totalQuiz, setTotalQuiz] = useState(3);

  const handleScenarioFinished = (isCorrect) => {
    setScenarioSuccess(isCorrect);
    setCurrentStep(4); // Move to Mini-Quiz
  };

  const handleQuizFinished = (score, total) => {
    setQuizScore(score);
    setTotalQuiz(total);
    // Save progress
    onCompleteLesson(topic.id, {
      completed: true,
      scenarioCorrect: scenarioSuccess,
      quizScore: score,
      totalQuiz: total,
      completedAt: new Date().toISOString(),
    });
    setCurrentStep(5); // Move to Completion
  };

  // Find next topic
  const currentIdx = allTopics.findIndex((t) => t.id === topic.id);
  const nextTopic = currentIdx >= 0 && currentIdx < allTopics.length - 1 ? allTopics[currentIdx + 1] : null;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Bar with Back Button & Topic Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-cyber-border/70">
        <button
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 hover:text-white transition-colors self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Modules</span>
        </button>

        <div className="text-right sm:text-left">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-widest block">
            Module: {topic.difficulty} ({topic.duration})
          </span>
          <h2 className="text-xl font-bold text-white tracking-wide">{topic.title}</h2>
        </div>
      </div>

      {/* Stepper Navigation */}
      <div className="cyber-card p-4">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          {STEPS.map((step, idx) => {
            const isActive = currentStep === step.id;
            const isDone = currentStep > step.id;

            return (
              <React.Fragment key={step.id}>
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={`w-8 h-8 rounded-xl font-mono text-xs font-bold flex items-center justify-center transition-all ${
                      isActive
                        ? 'bg-cyan-500 text-slate-950 shadow-glow-cyan scale-110'
                        : isDone
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-900 text-slate-500 border border-cyber-border'
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="w-4 h-4" /> : step.id}
                  </div>
                  <span className={`text-[11px] font-mono ${isActive ? 'text-cyan-300 font-semibold' : 'text-slate-500'}`}>
                    {step.label}
                  </span>
                </div>

                {idx < STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 rounded transition-colors ${
                      currentStep > idx + 1 ? 'bg-emerald-500/60' : 'bg-cyber-border'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Step 1: LEARN */}
      {currentStep === 1 && (
        <div className="cyber-card p-6 sm:p-8 space-y-6 animate-fadeIn">
          <div className="flex items-center gap-2.5 pb-3 border-b border-cyber-border/70">
            <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-400">
                Step 1: Security Concept
              </span>
              <h3 className="text-lg font-bold text-white">{topic.lesson.concept}</h3>
            </div>
          </div>

          {/* Detailed Explanation */}
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed font-sans">
            <div className="p-5 rounded-xl bg-slate-950/80 border border-cyber-border space-y-2">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold block">
                Overview & Mechanics
              </span>
              <p>{topic.lesson.explanation}</p>
            </div>

            <div className="p-5 rounded-xl bg-slate-950/80 border border-cyan-500/20 space-y-2">
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold block flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Why It Matters
              </span>
              <p>{topic.lesson.whyItMatters}</p>
            </div>
          </div>

          {/* Key Rules List */}
          <div className="space-y-3 pt-2">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold block">
              Core Security Rules:
            </span>
            <div className="grid grid-cols-1 gap-2.5">
              {topic.lesson.keyRules.map((rule, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-lg bg-cyber-surface border border-cyber-border/70 text-xs text-slate-200 flex items-start gap-2.5"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{rule}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Advance Button */}
          <div className="flex justify-end pt-4 border-t border-cyber-border/70">
            <button
              onClick={() => setCurrentStep(2)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-sm transition-all shadow-glow-cyan cursor-pointer"
            >
              <span>Next: Real-World Example</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: REAL-WORLD EXAMPLE */}
      {currentStep === 2 && (
        <div className="cyber-card p-6 sm:p-8 space-y-6 animate-fadeIn">
          <div className="flex items-center gap-2.5 pb-3 border-b border-cyber-border/70">
            <div className="p-2 rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-400">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-teal-400">
                Step 2: Realistic Example
              </span>
              <h3 className="text-lg font-bold text-white">{topic.example.title}</h3>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-cyber-border text-xs text-slate-300">
            <span className="font-mono text-cyan-300 block mb-1">Context:</span>
            <p>{topic.example.context}</p>
          </div>

          {/* Sample Snippet */}
          <div className="space-y-2">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
              Vulnerable Payload / Prompt:
            </span>
            <pre className="p-4 rounded-xl bg-slate-950 border border-cyber-border text-xs font-mono text-slate-200 whitespace-pre-wrap leading-relaxed overflow-x-auto">
              {topic.example.sampleText}
            </pre>
          </div>

          {/* Risk Analysis Callout */}
          <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 text-xs text-rose-300 space-y-1">
            <span className="font-bold flex items-center gap-1.5 font-mono text-rose-400">
              <AlertTriangle className="w-4 h-4" />
              Threat & Impact Breakdown:
            </span>
            <p className="text-slate-300 leading-relaxed">{topic.example.riskAnalysis}</p>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-cyber-border/70">
            <button
              onClick={() => setCurrentStep(1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyber-surface hover:bg-slate-800 text-slate-300 text-xs font-mono transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Previous
            </button>

            <button
              onClick={() => setCurrentStep(3)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-sm transition-all shadow-glow-cyan cursor-pointer"
            >
              <span>Next: Security Scenario</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: SCENARIO & DECISION */}
      {currentStep === 3 && (
        <ScenarioCard
          scenario={topic.scenario}
          onScenarioComplete={handleScenarioFinished}
        />
      )}

      {/* Step 4: MINI-QUIZ */}
      {currentStep === 4 && (
        <QuizCard
          questions={topic.quiz}
          onQuizFinish={handleQuizFinished}
        />
      )}

      {/* Step 5: COMPLETION */}
      {currentStep === 5 && (
        <div className="cyber-card p-6 sm:p-8 text-center space-y-8 animate-fadeIn border-emerald-500/30 shadow-glow-emerald">
          <div className="space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500/20 to-cyan-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-glow-emerald">
              <Trophy className="w-8 h-8" />
            </div>
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 font-bold block">
              Module Completed!
            </span>
            <h3 className="text-2xl font-extrabold text-white">
              {topic.title}
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              You have successfully completed this interactive lesson, made the defensive decision, and finished the security assessment.
            </p>
          </div>

          {/* Score Badge */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-cyber-border max-w-sm mx-auto flex items-center justify-around font-mono">
            <div>
              <span className="text-[11px] text-slate-400 uppercase block">Quiz Result</span>
              <span className="text-xl font-bold text-white">{quizScore} / {totalQuiz}</span>
            </div>
            <div className="w-px h-8 bg-cyber-border" />
            <div>
              <span className="text-[11px] text-slate-400 uppercase block">Scenario</span>
              <span className={`text-xl font-bold ${scenarioSuccess ? 'text-emerald-400' : 'text-amber-400'}`}>
                {scenarioSuccess ? 'Defended' : 'Reviewed'}
              </span>
            </div>
          </div>

          {/* Key Takeaways / Tips */}
          <div className="text-left p-4 rounded-xl bg-slate-950/60 border border-cyan-500/20 space-y-2 max-w-xl mx-auto">
            <span className="text-xs font-mono text-cyan-300 font-semibold flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
              Key Security Takeaways
            </span>
            <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-5">
              {topic.securityTips.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 border-t border-cyber-border/70">
            <button
              onClick={onBackToDashboard}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-cyber-surface hover:bg-slate-800 text-slate-200 border border-cyber-border text-xs font-mono font-semibold transition-colors"
            >
              Return to Tutor Dashboard
            </button>

            {nextTopic && (
              <button
                onClick={() => onSelectNextTopic(nextTopic)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs font-mono transition-all shadow-glow-cyan cursor-pointer"
              >
                <span>Next Module: {nextTopic.title.slice(0, 24)}...</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
