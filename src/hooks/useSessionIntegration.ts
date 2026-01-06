"use client";

import { useState, useEffect, useCallback } from 'react';
import { saveSession, SessionStats, getSessionStats } from '../utils/supabase';

interface SessionData {
  mistakesCount: number;
  duration: number;
  accuracy: number;
}

interface UseSessionIntegrationReturn {
  isTracking: boolean;
  sessionData: SessionData | null;
  sessionStats: SessionStats;
  startSession: () => void;
  endSession: (mistakesCount: number, accuracy?: number) => Promise<boolean>;
  saveCurrentSession: () => Promise<boolean>;
  resetSession: () => void;
  loading: boolean;
  error: string | null;
}

export const useSessionIntegration = (): UseSessionIntegrationReturn => {
  const [isTracking, setIsTracking] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [sessionStats, setSessionStats] = useState<SessionStats>({
    currentStreak: 0,
    totalSessions: 0,
    averageAccuracy: 0,
    totalPracticeTime: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load initial stats on mount
  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = useCallback(async () => {
    try {
      const stats = await getSessionStats();
      setSessionStats(stats);
    } catch (err) {
      console.error('Failed to load session stats:', err);
    }
  }, []);

  const startSession = useCallback(() => {
    setSessionStartTime(Date.now());
    setIsTracking(true);
    setSessionData(null);
    setError(null);
  }, []);

  const endSession = useCallback(async (mistakesCount: number, accuracy?: number): Promise<boolean> => {
    if (!sessionStartTime) {
      setError('No active session to end');
      return false;
    }

    const duration = Math.round((Date.now() - sessionStartTime) / 1000);
    const calculatedAccuracy = accuracy ?? Math.max(0, Math.min(100, 100 - mistakesCount));

    const newSessionData: SessionData = {
      mistakesCount,
      duration,
      accuracy: calculatedAccuracy
    };

    setSessionData(newSessionData);
    setIsTracking(false);
    setSessionStartTime(null);

    // Automatically save the session
    return await saveSessionData(newSessionData);
  }, [sessionStartTime]);

  const saveSessionData = useCallback(async (data: SessionData): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      const result = await saveSession(data.mistakesCount, data.duration);

      if (result) {
        // Refresh stats after successful save
        await loadStats();
        return true;
      } else {
        setError('Failed to save session');
        return false;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save session';
      setError(errorMessage);
      console.error('Error saving session:', err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [loadStats]);

  const saveCurrentSession = useCallback(async (): Promise<boolean> => {
    if (!sessionData) {
      setError('No session data to save');
      return false;
    }

    return await saveSessionData(sessionData);
  }, [sessionData, saveSessionData]);

  const resetSession = useCallback(() => {
    setIsTracking(false);
    setSessionStartTime(null);
    setSessionData(null);
    setError(null);
  }, []);

  // Auto-cleanup on unmount
  useEffect(() => {
    return () => {
      if (isTracking) {
        // Optionally auto-end session on component unmount
        // This could be configurable based on use case
        console.warn('Session was in progress when component unmounted');
      }
    };
  }, [isTracking]);

  return {
    isTracking,
    sessionData,
    sessionStats,
    startSession,
    endSession,
    saveCurrentSession,
    resetSession,
    loading,
    error
  };
};

// Helper hook for auto session tracking
export const useAutoSessionTracking = () => {
  const sessionIntegration = useSessionIntegration();
  const [autoStarted, setAutoStarted] = useState(false);

  const startAutoSession = useCallback(() => {
    if (!sessionIntegration.isTracking) {
      sessionIntegration.startSession();
      setAutoStarted(true);
    }
  }, [sessionIntegration]);

  const endAutoSession = useCallback(async (mistakesCount: number, accuracy?: number) => {
    if (sessionIntegration.isTracking && autoStarted) {
      const success = await sessionIntegration.endSession(mistakesCount, accuracy);
      setAutoStarted(false);
      return success;
    }
    return false;
  }, [sessionIntegration, autoStarted]);

  return {
    ...sessionIntegration,
    startAutoSession,
    endAutoSession,
    autoStarted
  };
};
