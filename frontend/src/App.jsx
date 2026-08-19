import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import ScannerPage from './pages/ScannerPage';
import TutorPage from './pages/TutorPage';

export default function App() {
  return (
    <div className="min-h-screen bg-cyber-bg text-slate-100 flex flex-col font-sans">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/scanner" element={<ScannerPage />} />
          <Route path="/tutor" element={<TutorPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <footer className="border-t border-cyber-border py-4 px-6 text-center text-xs text-slate-500 font-mono">
        AI-SAFE – AI Awareness & Security Tutor &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
}
