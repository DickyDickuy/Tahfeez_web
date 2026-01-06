"use client";

import React, { useState } from 'react';
import { useVoiceInput } from '../hooks/useVoiceInput';
import {
  compareArabicTexts,
  WordDiff,
  getComparisonSummary,
  ComparisonSummary
} from '../utils/textComparison';

interface VoiceComparisonProps {
  originalText?: string;
  onComparisonComplete?: (summary: ComparisonSummary) => void;
}

export const VoiceComparison: React.FC<VoiceComparisonProps> = ({
  originalText = '',
  onComparisonComplete
}) => {
  const [targetText, setTargetText] = useState(originalText);
  const [showComparison, setShowComparison] = useState(false);

  const {
    transcript,
    isListening,
    isSupported,
    error,
    startListening,
    stopListening,
    clearTranscript,
  } = useVoiceInput();

  // Perform comparison when we have both texts
  const diffs: WordDiff[] = targetText && transcript
    ? compareArabicTexts(targetText, transcript, true)
    : [];

  const summary: ComparisonSummary = getComparisonSummary(diffs);

  // Handle comparison completion
  React.useEffect(() => {
    if (diffs.length > 0 && onComparisonComplete) {
      onComparisonComplete(summary);
    }
  }, [diffs.length, summary, onComparisonComplete]);

  // Render a word with appropriate styling
  const renderWord = (diff: WordDiff, index: number) => {
    const baseClasses = "inline-block px-2 py-1 mx-1 my-1 rounded-md transition-all duration-200 font-arabic";

    let colorClasses = "";
    let bgClasses = "";

    switch (diff.color) {
      case 'red':
        colorClasses = "text-red-800 dark:text-red-200";
        bgClasses = "bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700";
        break;
      case 'yellow':
        colorClasses = "text-yellow-800 dark:text-yellow-200";
        bgClasses = "bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300 dark:border-yellow-700";
        break;
      default:
        colorClasses = "text-gray-800 dark:text-gray-200";
        bgClasses = "bg-gray-50 dark:bg-gray-700/30 border border-gray-200 dark:border-gray-600";
    }

    return (
      <span
        key={index}
        className={`${baseClasses} ${colorClasses} ${bgClasses}`}
        title={`${diff.type}: ${diff.word}`}
      >
        {diff.word}
      </span>
    );
  };

  const handleStartPractice = () => {
    clearTranscript();
    setShowComparison(false);
    startListening();
  };

  const handleStopPractice = () => {
    stopListening();
    if (transcript && targetText) {
      setShowComparison(true);
    }
  };

  const handleReset = () => {
    clearTranscript();
    setShowComparison(false);
  };

  if (!isSupported) {
    return (
      <div className="w-full max-w-4xl mx-auto p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
        <p className="text-red-700 dark:text-red-400 text-center">
          🎤 Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Voice Quran Practice
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Recite the verse and see how accurately you pronounced it
        </p>
      </div>

      {/* Target Text Input */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          📖 Target Text (What you should recite):
        </label>
        <textarea
          value={targetText}
          onChange={(e) => setTargetText(e.target.value)}
          className="w-full h-24 p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-lg font-arabic leading-relaxed resize-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          placeholder="أدخل النص القرآني هنا..."
          dir="rtl"
        />
      </div>

      {/* Voice Input Section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        {/* Voice Status */}
        <div className="flex items-center justify-center mb-6">
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
              isListening
                ? 'bg-red-100 dark:bg-red-900 animate-pulse scale-110'
                : 'bg-emerald-100 dark:bg-emerald-900'
            }`}
          >
            {isListening ? (
              <div className="flex items-center space-x-1">
                <div className="w-2 bg-red-500 rounded-full animate-pulse" style={{ height: '30px', animationDelay: '0ms' }}></div>
                <div className="w-2 bg-red-500 rounded-full animate-pulse" style={{ height: '20px', animationDelay: '150ms' }}></div>
                <div className="w-2 bg-red-500 rounded-full animate-pulse" style={{ height: '35px', animationDelay: '300ms' }}></div>
                <div className="w-2 bg-red-500 rounded-full animate-pulse" style={{ height: '25px', animationDelay: '450ms' }}></div>
              </div>
            ) : (
              <svg
                className="w-10 h-10 text-emerald-600 dark:text-emerald-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
            )}
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={handleStartPractice}
            disabled={isListening || !targetText.trim()}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h8m-1 0a3 3 0 11-6 0" />
            </svg>
            {isListening ? 'Recording...' : 'Start Recitation'}
          </button>

          <button
            onClick={handleStopPractice}
            disabled={!isListening}
            className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10h6v4H9z" />
            </svg>
            Stop & Analyze
          </button>

          <button
            onClick={handleReset}
            className="bg-gray-600 hover:bg-gray-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Reset
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-700 dark:text-red-400 text-sm">
              ❌ {error}
            </p>
          </div>
        )}

        {/* Live Transcript */}
        <div className="min-h-[100px] p-4 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            🎙️ Your Recitation:
          </h3>
          {transcript ? (
            <p className="text-lg text-gray-900 dark:text-white leading-relaxed font-arabic text-right">
              {transcript}
            </p>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 italic">
              {isListening ? 'Listening for your recitation...' : 'Your voice input will appear here'}
            </p>
          )}
        </div>
      </div>

      {/* Accuracy Results */}
      {showComparison && diffs.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          {/* Accuracy Score */}
          <div className="text-center mb-6">
            <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full text-3xl font-bold ${
              summary.accuracy >= 90 ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' :
              summary.accuracy >= 70 ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400' :
              'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
            }`}>
              {summary.accuracy}%
            </div>
            <p className="mt-2 text-gray-600 dark:text-gray-400">Accuracy Score</p>
            <p className="text-sm text-gray-500 dark:text-gray-500">
              {summary.accuracy >= 90 ? '🎉 Excellent!' :
               summary.accuracy >= 70 ? '👍 Good job!' :
               '💪 Keep practicing!'}
            </p>
          </div>

          {/* Detailed Stats */}
          <div className="grid grid-cols-4 gap-4 mb-6 text-center">
            <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div className="text-xl font-bold text-gray-800 dark:text-gray-200">{summary.totalWords}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Total Words</div>
            </div>
            <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="text-xl font-bold text-green-600">{summary.correctWords}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Correct</div>
            </div>
            <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div className="text-xl font-bold text-red-600">{summary.insertedWords}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Extra</div>
            </div>
            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div className="text-xl font-bold text-yellow-600">{summary.deletedWords}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Missing</div>
            </div>
          </div>

          {/* Legend */}
          <div className="mb-4 flex flex-wrap gap-4 text-sm justify-center">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"></span>
              <span className="text-gray-600 dark:text-gray-400">Correct</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 rounded"></span>
              <span className="text-gray-600 dark:text-gray-400">Extra words</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300 dark:border-yellow-700 rounded"></span>
              <span className="text-gray-600 dark:text-gray-400">Missing words</span>
            </div>
          </div>

          {/* Detailed Comparison */}
          <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              📊 Detailed Analysis:
            </h3>
            <div className="leading-relaxed text-right" dir="rtl">
              {diffs.map((diff, index) => renderWord(diff, index))}
            </div>
          </div>
        </div>
      )}

      {/* Practice Tips */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-3">
          💡 Practice Tips:
        </h3>
        <ul className="space-y-2 text-sm text-blue-700 dark:text-blue-300">
          <li>• Speak clearly and at a moderate pace</li>
          <li>• Ensure your microphone is working and close to your mouth</li>
          <li>• Practice in a quiet environment for better recognition</li>
          <li>• Focus on proper pronunciation of each word</li>
          <li>• Review any missed or extra words highlighted in the analysis</li>
        </ul>
      </div>
    </div>
  );
};

export default VoiceComparison;
