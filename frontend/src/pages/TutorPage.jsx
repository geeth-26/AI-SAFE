import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShieldCheck, BookOpen, Sparkles, Trophy, Award, Lock, Zap } from 'lucide-react';
import { TUTOR_TOPICS } from '../data/tutorContent';
import ProgressCard from '../components/tutor/ProgressCard';
import TopicCard from '../components/tutor/TopicCard';
import LessonView from '../components/tutor/LessonView';
import TutorChat from '../components/tutor/TutorChat';

const STORAGE_KEY = 'ai_safe_tutor_progress';

export default function TutorPage() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [progressData, setProgressData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [activeTopic, setActiveTopic] = useState(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progressData));
    } catch (e) {
      console.error('Failed to save tutor progress:', e);
    }
  }, [progressData]);

  // Calculate Real Dynamic Stats
  const calculateStats = () => {
    const completedKeys = Object.keys(progressData).filter(
      (k) => progressData[k]?.completed
    );
    const completedCount = completedKeys.length;
    const totalTopics = TUTOR_TOPICS.length;

    let totalScore = 0;
    let totalQuestions = 0;

    completedKeys.forEach((key) => {
      const item = progressData[key];
      if (item?.quizScore !== undefined && item?.totalQuiz) {
        totalScore += item.quizScore;
        totalQuestions += item.totalQuiz;
      }
    });

    const quizAccuracy = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;

    // Awareness score: 60% weight on lesson completion, 40% on quiz accuracy
    const completionPart = (completedCount / totalTopics) * 60;
    const accuracyPart = (quizAccuracy / 100) * 40;
    const awarenessScore = Math.min(100, Math.round(completionPart + accuracyPart));

    // Learning Level based on awareness score
    let learningLevel = 'Novice Defender';
    if (awarenessScore >= 85) {
      learningLevel = 'Cyber AI Guardian';
    } else if (awarenessScore >= 55) {
      learningLevel = 'AI Safety Specialist';
    } else if (awarenessScore >= 25) {
      learningLevel = 'Security Aware';
    }

    return {
      completedCount,
      totalTopics,
      awarenessScore,
      quizAccuracy,
      learningLevel,
    };
  };

  const stats = calculateStats();

  const handleLessonComplete = (topicId, lessonResult) => {
    setProgressData((prev) => ({
      ...prev,
      [topicId]: lessonResult,
    }));
  };

  const handleResetProgress = () => {
    if (window.confirm('Are you sure you want to reset all your learning progress and quiz scores?')) {
      setProgressData({});
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] cyber-grid-bg px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Main Header */}
        {!activeTopic ? (
          <div className="space-y-8 animate-fadeIn">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyber-cyan text-xs font-mono">
                <BookOpen className="w-3.5 h-3.5" />
                Interactive Security Curriculum & Gemini AI Tutor
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                AI Security Tutor
              </h1>
              <p className="text-slate-400 text-base sm:text-lg max-w-3xl">
                Learn how to use AI safely, recognize AI-powered threats, and protect your data through real-world scenarios, interactive assessments, and dynamic Gemini AI guidance.
              </p>
            </div>

            {/* Dynamic Gemini Chat Section */}
            <TutorChat initialQuery={initialQuery} />

            {/* Dashboard Progress Metrics */}
            <ProgressCard stats={stats} onResetProgress={handleResetProgress} />

            {/* Curriculum Topics Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-cyber-border/70">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-cyan-400" />
                  Structured Learning Modules ({TUTOR_TOPICS.length})
                </h2>
                <span className="text-xs font-mono text-slate-400">
                  {stats.completedCount} of {TUTOR_TOPICS.length} Completed
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {TUTOR_TOPICS.map((topic) => (
                  <TopicCard
                    key={topic.id}
                    topic={topic}
                    progress={progressData[topic.id]}
                    onSelectTopic={(t) => {
                      setActiveTopic(t);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Active Lesson Interactive Journey */
          <LessonView
            topic={activeTopic}
            allTopics={TUTOR_TOPICS}
            onBackToDashboard={() => {
              setActiveTopic(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onCompleteLesson={handleLessonComplete}
            onSelectNextTopic={(nextT) => {
              setActiveTopic(nextT);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </div>
    </div>
  );
}
