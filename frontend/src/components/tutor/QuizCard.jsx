import React, { useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  ArrowRight, 
  Award, 
  Trophy, 
  Sparkles,
  RotateCcw
} from 'lucide-react';

export default function QuizCard({ questions = [], onQuizFinish }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);

  const currentQ = questions[currentIdx] || questions[0];
  const isLastQuestion = currentIdx === questions.length - 1;

  const handleSelectOption = (optId) => {
    if (isAnswered) return;
    setSelectedOption(optId);
  };

  const handleConfirmAnswer = () => {
    if (!selectedOption || isAnswered) return;
    setIsAnswered(true);
    if (selectedOption === currentQ.correctAnswer) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (isLastQuestion) {
      setQuizCompleted(true);
    } else {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    }
  };

  const isCurrentCorrect = selectedOption === currentQ?.correctAnswer;

  return (
    <div className="cyber-card p-6 sm:p-8 space-y-6">
      {/* Top Header & Progress Indicator */}
      <div className="flex items-center justify-between pb-3 border-b border-cyber-border/70">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-cyber-cyan" />
          <h3 className="text-lg font-bold text-white">Module Mini-Quiz</h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-cyan-400">
            Question {currentIdx + 1} of {questions.length}
          </span>
          <div className="flex items-center gap-1">
            {questions.map((_, i) => (
              <span
                key={i}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === currentIdx
                    ? 'bg-cyber-cyan shadow-[0_0_8px_rgba(0,242,254,0.8)]'
                    : i < currentIdx
                    ? 'bg-emerald-400'
                    : 'bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {!quizCompleted ? (
        <div className="space-y-6">
          {/* Question Prompt */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-cyber-border">
            <p className="text-sm font-semibold text-white leading-relaxed">
              {currentQ.question}
            </p>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {currentQ.options.map((option) => {
              const isSelected = selectedOption === option.id;
              let optionStyles = 'bg-cyber-surface hover:bg-cyber-highlight border-cyber-border text-slate-300';

              if (isAnswered) {
                if (option.id === currentQ.correctAnswer) {
                  optionStyles = 'bg-emerald-950/40 border-emerald-500 text-emerald-200 shadow-glow-emerald';
                } else if (isSelected && !isCurrentCorrect) {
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
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(option.id)}
                  className={`p-4 rounded-xl border text-left text-sm transition-all flex items-start gap-3.5 ${optionStyles} cursor-pointer disabled:cursor-default`}
                >
                  <span className={`w-6 h-6 rounded-lg font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 border ${
                    isSelected || (isAnswered && option.id === currentQ.correctAnswer)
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

          {/* Action or Explanation */}
          {!isAnswered ? (
            <div className="flex justify-end pt-2">
              <button
                onClick={handleConfirmAnswer}
                disabled={!selectedOption}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-sm transition-all shadow-glow-cyan disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Submit Answer</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-4 pt-2 border-t border-cyber-border/80 animate-fadeIn">
              <div className={`p-4 rounded-xl border flex items-start gap-3 ${
                isCurrentCorrect
                  ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                  : 'bg-rose-950/30 border-rose-500/40 text-rose-300'
              }`}>
                {isCurrentCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 text-xs leading-relaxed">
                  <strong className="block text-sm font-semibold">
                    {isCurrentCorrect ? 'Correct!' : 'Incorrect'}
                  </strong>
                  <span>{currentQ.explanation}</span>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleNextQuestion}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-sm transition-all shadow-glow-cyan cursor-pointer"
                >
                  <span>{isLastQuestion ? 'View Results' : 'Next Question'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Quiz Completed Results */
        <div className="text-center py-6 space-y-6 animate-fadeIn">
          <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 max-w-sm mx-auto shadow-glow-cyan">
            <Trophy className="w-12 h-12 text-cyber-cyan mx-auto mb-2" />
            <span className="text-xs font-mono uppercase tracking-widest text-slate-400 block">
              Quiz Score
            </span>
            <span className="text-4xl font-extrabold font-mono text-white">
              {score} / {questions.length}
            </span>
            <p className="text-xs text-cyan-300 mt-1 font-medium">
              {score === questions.length ? 'Perfect Score! Security Master!' : 'Good job! Review the concepts anytime.'}
            </p>
          </div>

          <button
            onClick={() => onQuizFinish(score, questions.length)}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-sm transition-all shadow-glow-emerald cursor-pointer"
          >
            <span>Complete Module & Save Progress</span>
            <CheckCircle2 className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
