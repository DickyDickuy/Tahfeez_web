"use client";

import React, { useState, useEffect } from 'react';
import {
  saveSession,
  getCurrentStreak,
  getSessionStats,
  SessionStats,
  initializeSessionsTable
} from '../utils/supabase';

interface SessionTrackerProps {
  onSessionSaved?: (success: boolean) => void;
}

export const SessionTracker: React.FC<SessionTrackerProps> = ({ onSessionSaved }) => {
  const [stats, setStats] = useState<SessionStats>({
    currentStreak: 0,
    totalSessions: 0,
    averageAccuracy: 0,
    totalPracticeTime: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionForm, setSessionForm] = useState({
    mistakes: 0,
    duration: 0
  });
  const [isTracking, setIsTracking] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);

  // Load initial stats
  useEffect(() => {
    loadStats();
    checkTableExists();
  }, []);

  const checkTableExists = async () => {
    const tableExists = await initializeSessionsTable();
    if (!tableExists) {
      setError('Database table not found. Please check the console for setup instructions.');
    }
  };

  const loadStats = async () => {
    setLoading(true);
    try {
      const sessionStats = await getSessionStats();
      setStats(sessionStats);
      setError(null);
    } catch (err) {
      setError('Failed to load session statistics');
      console.error('Error loading stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const startSession = () => {
    setSessionStartTime(Date.now());
    setIsTracking(true);
    setSessionForm({ mistakes: 0, duration: 0 });
    setError(null);
  };

  const endSession = () => {
    if (sessionStartTime) {
      const duration = Math.round((Date.now() - sessionStartTime) / 1000);
      setSessionForm(prev => ({ ...prev, duration }));
      setIsTracking(false);
      setSessionStartTime(null);
    }
  };

  const handleSaveSession = async () => {
    if (sessionForm.duration === 0) {
      setError('Please track a session first');
      return;
    }

    setLoading(true);
    try {
      const result = await saveSession(sessionForm.mistakes, sessionForm.duration);

      if (result) {
        setError(null);
        await loadStats(); // Refresh stats after saving
        setSessionForm({ mistakes: 0, duration: 0 });
        onSessionSaved?.(true);
      } else {
        setError('Failed to save session');
        onSessionSaved?.(false);
      }
    } catch (err) {
      setError('Failed to save session');
      console.error('Error saving session:', err);
      onSessionSaved?.(false);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${remainingSeconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    } else {
      return `${remainingSeconds}s`;
    }
  };

  const formatTotalTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          📊 Session Tracker
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Track your practice sessions and monitor your progress
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-red-700 dark:text-red-400">❌ {error}</p>
        </div>
      )}

      {/* Stats Dashboard */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          🏆 Your Progress
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Current Streak */}
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/30 dark:to-emerald-800/30 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">🔥</span>
              <h3 className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                Current Streak
              </h3>
            </div>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {loading ? '...' : `${stats.currentStreak} days`}
            </p>
          </div>

          {/* Total Sessions */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">📚</span>
              <h3 className="text-sm font-medium text-blue-700 dark:text-blue-300">
                Total Sessions
              </h3>
            </div>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {loading ? '...' : stats.totalSessions}
            </p>
          </div>

          {/* Average Accuracy */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/30 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">🎯</span>
              <h3 className="text-sm font-medium text-purple-700 dark:text-purple-300">
                Average Accuracy
              </h3>
            </div>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {loading ? '...' : `${stats.averageAccuracy}%`}
            </p>
          </div>

          {/* Total Practice Time */}
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/30 dark:to-orange-800/30 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">⏱️</span>
              <h3 className="text-sm font-medium text-orange-700 dark:text-orange-300">
                Total Practice Time
              </h3>
            </div>
            <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {loading ? '...' : formatTotalTime(stats.totalPracticeTime)}
            </p>
          </div>
        </div>

        {/* Refresh Button */}
        <div className="mt-4 text-center">
          <button
            onClick={loadStats}
            disabled={loading}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors duration-200 text-sm"
          >
            {loading ? 'Loading...' : '🔄 Refresh Stats'}
          </button>
        </div>
      </div>

      {/* Session Tracker */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          ⏱️ Session Tracker
        </h2>

        {/* Session Controls */}
        <div className="flex items-center justify-center gap-4 mb-6">
          {!isTracking ? (
            <button
              onClick={startSession}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors duration-200 flex items-center gap-2 text-lg font-medium"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h8m-1 0a3 3 0 11-6 0" />
              </svg>
              Start Session
            </button>
          ) : (
            <button
              onClick={endSession}
              className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-200 flex items-center gap-2 text-lg font-medium"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10h6v4H9z" />
              </svg>
              End Session
            </button>
          )}
        </div>

        {/* Session Status */}
        {isTracking && (
          <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-center gap-2">
              <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
              <p className="text-emerald-700 dark:text-emerald-300 font-medium">
                Session in progress...
              </p>
            </div>
          </div>
        )}

        {/* Session Form */}
        {sessionForm.duration > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              📝 Session Summary
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Session Duration
                </label>
                <div className="px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-900 dark:text-white">
                  {formatTime(sessionForm.duration)}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Number of Mistakes
                </label>
                <input
                  type="number"
                  min="0"
                  value={sessionForm.mistakes}
                  onChange={(e) => setSessionForm(prev => ({ ...prev, mistakes: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Calculated Accuracy */}
            <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Session Accuracy
              </h4>
              <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                {Math.max(0, 100 - sessionForm.mistakes)}%
              </p>
            </div>

            {/* Save Button */}
            <button
              onClick={handleSaveSession}
              disabled={loading}
              className="w-full px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 font-medium"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                  </svg>
                  Save Session
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-3">
          💡 How to Use Session Tracker:
        </h3>
        <ul className="space-y-2 text-blue-700 dark:text-blue-300">
          <li>• Click "Start Session" when you begin practice</li>
          <li>• Practice your Quran recitation or memorization</li>
          <li>• Click "End Session" when you finish</li>
          <li>• Enter the number of mistakes you made</li>
          <li>• Click "Save Session" to record your progress</li>
          <li>• Your streak updates automatically based on daily activity</li>
        </ul>
      </div>

      {/* Database Setup Info */}
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-200 mb-3">
          🔧 Database Setup Required:
        </h3>
        <div className="space-y-2 text-yellow-700 dark:text-yellow-300 text-sm">
          <p>To use session tracking, you need to:</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Create a Supabase account at <a href="https://supabase.com" className="underline" target="_blank" rel="noopener noreferrer">supabase.com</a></li>
            <li>Create a new project</li>
            <li>Copy your project URL and API key</li>
            <li>Create a <code className="bg-yellow-200 dark:bg-yellow-800 px-1 rounded">.env.local</code> file with your credentials</li>
            <li>Run the SQL commands shown in the console to create the sessions table</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default SessionTracker;
