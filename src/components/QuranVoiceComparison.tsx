"use client";

import React, { useState, useEffect } from "react";
import { useVoiceInput } from "../hooks/useVoiceInput";
import {
  compareArabicTexts,
  WordDiff,
  getComparisonSummary,
  ComparisonSummary,
} from "../utils/textComparison";

interface Verse {
  number: number;
  text: string;
  numberInSurah: number;
}

interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  ayahs: Verse[];
}

interface ApiResponse {
  code: number;
  status: string;
  data: Surah;
}

export const QuranVoiceComparison: React.FC = () => {
  const [surah, setSurah] = useState<Surah | null>(null);
  const [selectedVerse, setSelectedVerse] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showComparison, setShowComparison] = useState(false);
  const [apiText, setApiText] = useState<string>("");
  const [hiddenMode, setHiddenMode] = useState(false);
  const [revealedWords, setRevealedWords] = useState<Set<number>>(new Set());

  const {
    transcript,
    isListening,
    isSupported,
    error: voiceError,
    startListening,
    stopListening,
    clearTranscript,
  } = useVoiceInput();

  // Fetch Surah Al-Fatiha from API
  useEffect(() => {
    const fetchSurah = async () => {
      try {
        const response = await fetch("http://api.alquran.cloud/v1/surah/1");
        if (!response.ok) {
          throw new Error("Failed to fetch surah data");
        }
        const data: ApiResponse = await response.json();
        setSurah(data.data);
        // Set the first verse as default
        if (data.data.ayahs.length > 0) {
          setApiText(data.data.ayahs[0].text);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchSurah();
  }, []);

  // Update API text when verse selection changes
  useEffect(() => {
    if (surah && surah.ayahs[selectedVerse]) {
      setApiText(surah.ayahs[selectedVerse].text);
      setShowComparison(false);
      clearTranscript();
      setRevealedWords(new Set());
    }
  }, [selectedVerse, surah, clearTranscript]);

  // Perform comparison when we have both texts
  const diffs: WordDiff[] =
    apiText && transcript ? compareArabicTexts(apiText, transcript, true) : [];

  const summary: ComparisonSummary = getComparisonSummary(diffs);

  // Update revealed words in hidden mode when matches are found
  useEffect(() => {
    if (hiddenMode && diffs.length > 0) {
      const newRevealedWords = new Set(revealedWords);

      diffs.forEach((diff, index) => {
        if (diff.type === "equal" && diff.color === "black") {
          newRevealedWords.add(index);
        }
      });

      if (newRevealedWords.size !== revealedWords.size) {
        setRevealedWords(newRevealedWords);
      }
    }
  }, [diffs, hiddenMode, revealedWords]);

  // Render word for hidden mode display
  const renderHiddenModeWord = (
    word: string,
    index: number,
    isRevealed: boolean,
  ) => {
    return (
      <span
        key={index}
        className={`inline-block font-arabic text-2xl leading-loose transition-all duration-500 ${
          isRevealed ? "opacity-100 scale-100" : "opacity-0 scale-95"
        }`}
        style={{
          transitionDelay: isRevealed ? `${index * 100}ms` : "0ms",
        }}
      >
        {word}{" "}
      </span>
    );
  };

  // Split API text into words for hidden mode rendering
  const apiWords = apiText.split(/\s+/).filter((word) => word.trim() !== "");

  // Render a word with appropriate styling based on comparison result
  const renderColoredWord = (diff: WordDiff, index: number) => {
    const baseClasses =
      "inline-block px-3 py-2 mx-1 my-1 rounded-lg transition-all duration-300 font-arabic text-lg";

    let colorClasses = "";
    let bgClasses = "";
    let icon = "";

    switch (diff.color) {
      case "red":
        colorClasses = "text-red-800 dark:text-red-200";
        bgClasses =
          "bg-red-100 dark:bg-red-900/40 border-2 border-red-300 dark:border-red-600 shadow-md";
        icon = "❌";
        break;
      case "yellow":
        colorClasses = "text-yellow-800 dark:text-yellow-200";
        bgClasses =
          "bg-yellow-100 dark:bg-yellow-900/40 border-2 border-yellow-300 dark:border-yellow-600 shadow-md";
        icon = "⚠️";
        break;
      default:
        colorClasses = "text-green-800 dark:text-green-200";
        bgClasses =
          "bg-green-100 dark:bg-green-900/40 border-2 border-green-300 dark:border-green-600 shadow-sm";
        icon = "✅";
    }

    return (
      <span
        key={index}
        className={`${baseClasses} ${colorClasses} ${bgClasses} hover:scale-105`}
        title={`${icon} ${diff.type}: ${diff.word}`}
      >
        <span className="text-xs mr-1">{icon}</span>
        {diff.word}
      </span>
    );
  };

  const handleStartRecitation = () => {
    clearTranscript();
    setShowComparison(false);
    if (!hiddenMode) {
      setRevealedWords(new Set());
    }
    startListening();
  };

  const handleStopRecitation = () => {
    stopListening();
    if (transcript && apiText) {
      setShowComparison(true);
    }
  };

  const handleReset = () => {
    clearTranscript();
    setShowComparison(false);
    setRevealedWords(new Set());
  };

  const toggleHiddenMode = () => {
    setHiddenMode(!hiddenMode);
    setRevealedWords(new Set());
    clearTranscript();
    setShowComparison(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300 text-lg">
            Loading Quran verses...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center p-8 bg-red-50 dark:bg-red-900/20 rounded-lg shadow-lg">
          <p className="text-red-600 dark:text-red-400 text-lg">
            ❌ Error: {error}
          </p>
        </div>
      </div>
    );
  }

  if (!isSupported) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
        <p className="text-red-700 dark:text-red-400 text-center text-lg">
          🎤 Speech recognition is not supported in this browser. Please use
          Chrome, Edge, or Safari.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          🎯 Quran Voice Practice
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-lg">
          Select a verse, recite it, and see your accuracy with color-coded
          feedback
        </p>
      </div>

      {/* Verse Selector */}
      {surah && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 text-center">
            📖 {surah.englishName} - {surah.englishNameTranslation}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
            {surah.ayahs.map((verse, index) => (
              <button
                key={verse.numberInSurah}
                onClick={() => setSelectedVerse(index)}
                className={`p-4 rounded-lg border-2 transition-all duration-200 text-left ${
                  selectedVerse === index
                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
                    : "border-gray-200 dark:border-gray-600 hover:border-emerald-300 dark:hover:border-emerald-600 bg-gray-50 dark:bg-gray-700/50"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400 px-2 py-1 rounded-full text-sm font-bold">
                    {verse.numberInSurah}
                  </span>
                </div>
                <p className="text-sm font-arabic text-right leading-relaxed">
                  {verse.text.substring(0, 50)}...
                </p>
              </button>
            ))}
          </div>

          {/* Hidden Mode Toggle */}
          <div className="mb-4 flex items-center justify-center">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={hiddenMode}
                onChange={toggleHiddenMode}
                className="w-5 h-5 text-emerald-600 bg-gray-100 border-gray-300 rounded focus:ring-emerald-500 focus:ring-2"
              />
              <span className="text-lg font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                🙈 Hidden Mode
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  (Words reveal as you recite them correctly)
                </span>
              </span>
            </label>
          </div>

          {/* Selected Verse Display */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-gray-700 dark:to-gray-600 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3 flex items-center gap-2">
              📝 Selected Verse {selectedVerse + 1}:
              {hiddenMode && (
                <span className="text-sm bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-2 py-1 rounded-full">
                  🙈 Hidden Mode Active
                </span>
              )}
            </h3>
            {hiddenMode ? (
              <div className="text-2xl font-arabic leading-loose text-right text-gray-900 dark:text-white min-h-[80px]">
                {apiWords.map((word, index) => {
                  // Find if this word position has been revealed
                  const isRevealed = revealedWords.has(index) || !isListening;
                  return renderHiddenModeWord(
                    word,
                    index,
                    // Use !! to force the transcript string into a boolean
                    isRevealed && (isListening || !!transcript),
                  );
                })}
              </div>
            ) : (
              <p className="text-2xl font-arabic leading-loose text-right text-gray-900 dark:text-white">
                {apiText}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Voice Recording Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        {/* Voice Status Indicator */}
        <div className="flex items-center justify-center mb-6">
          <div
            className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ${
              isListening
                ? "bg-red-100 dark:bg-red-900 animate-pulse scale-110 shadow-lg"
                : "bg-emerald-100 dark:bg-emerald-900 shadow-md"
            }`}
          >
            {isListening ? (
              <div className="flex items-center space-x-1">
                <div
                  className="w-2 bg-red-500 rounded-full animate-pulse"
                  style={{ height: "35px", animationDelay: "0ms" }}
                ></div>
                <div
                  className="w-2 bg-red-500 rounded-full animate-pulse"
                  style={{ height: "25px", animationDelay: "150ms" }}
                ></div>
                <div
                  className="w-2 bg-red-500 rounded-full animate-pulse"
                  style={{ height: "40px", animationDelay: "300ms" }}
                ></div>
                <div
                  className="w-2 bg-red-500 rounded-full animate-pulse"
                  style={{ height: "30px", animationDelay: "450ms" }}
                ></div>
              </div>
            ) : (
              <svg
                className="w-12 h-12 text-emerald-600 dark:text-emerald-400"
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
        <div className="flex gap-4 mb-6">
          <button
            onClick={handleStartRecitation}
            disabled={isListening || !apiText}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white font-medium py-4 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.036 8.464a5 5 0 010 7.072m-2.828-9.9a9 9 0 000 12.728"
              />
            </svg>
            {isListening ? "🎙️ Recording..." : "🎤 Start Recitation"}
          </button>

          <button
            onClick={handleStopRecitation}
            disabled={!isListening}
            className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-medium py-4 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 10h6v4H9z"
              />
            </svg>
            ⏹️ Stop & Analyze
          </button>

          <button
            onClick={handleReset}
            className="bg-gray-600 hover:bg-gray-700 text-white font-medium py-4 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            🔄 Reset
          </button>
        </div>

        {/* Error Display */}
        {(error || voiceError) && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-700 dark:text-red-400">
              ❌ {error || voiceError}
            </p>
          </div>
        )}

        {/* Live Transcript */}
        <div className="min-h-[120px] p-6 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg">
          <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
            <span>🎙️</span> Your Recitation:
          </h3>
          {transcript ? (
            <p className="text-xl text-gray-900 dark:text-white leading-relaxed font-arabic text-right">
              {transcript}
            </p>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 italic">
              {isListening
                ? "👂 Listening for your recitation..."
                : '🎯 Click "Start Recitation" to begin'}
            </p>
          )}
        </div>
      </div>

      {/* Colored Comparison Results */}
      {showComparison && diffs.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          {/* Accuracy Score Header */}
          <div className="text-center mb-8">
            <div
              className={`inline-flex items-center justify-center w-32 h-32 rounded-full text-4xl font-bold shadow-lg ${
                summary.accuracy >= 95
                  ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
                  : summary.accuracy >= 85
                    ? "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
                    : summary.accuracy >= 70
                      ? "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
                      : "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
              }`}
            >
              {summary.accuracy}%
            </div>
            <h3 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
              🎯 Accuracy Score
            </h3>
            <p className="text-lg text-gray-600 dark:text-gray-400 mt-2">
              {summary.accuracy >= 95
                ? "🏆 Perfect! Mashallah!"
                : summary.accuracy >= 85
                  ? "🎉 Excellent work!"
                  : summary.accuracy >= 70
                    ? "👍 Good job, keep practicing!"
                    : "💪 Keep practicing, you're improving!"}
            </p>
          </div>

          {/* Detailed Statistics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center">
              <div className="text-3xl font-bold text-gray-800 dark:text-gray-200">
                {summary.totalWords}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Total Words
              </div>
            </div>
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg text-center">
              <div className="text-3xl font-bold text-green-600">
                ✅ {summary.correctWords}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Correct
              </div>
            </div>
            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg text-center">
              <div className="text-3xl font-bold text-red-600">
                ❌ {summary.insertedWords}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Extra Words
              </div>
            </div>
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg text-center">
              <div className="text-3xl font-bold text-yellow-600">
                ⚠️ {summary.deletedWords}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Missing Words
              </div>
            </div>
          </div>

          {/* Color-Coded Word Comparison */}
          {/* Hidden Mode Results */}
          {hiddenMode && (
            <div className="mb-6 p-6 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg">
              <h4 className="text-lg font-semibold text-purple-800 dark:text-purple-200 mb-3 flex items-center gap-2">
                🙈 Hidden Mode Progress:
              </h4>
              <div className="mb-4">
                <div className="flex justify-between text-sm text-purple-700 dark:text-purple-300 mb-2">
                  <span>
                    Words Revealed: {revealedWords.size} / {apiWords.length}
                  </span>
                  <span>
                    {Math.round((revealedWords.size / apiWords.length) * 100)}%
                    Complete
                  </span>
                </div>
                <div className="w-full bg-purple-200 dark:bg-purple-800 rounded-full h-2">
                  <div
                    className="bg-purple-600 dark:bg-purple-400 h-2 rounded-full transition-all duration-500"
                    style={{
                      width: `${(revealedWords.size / apiWords.length) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
              <p className="text-sm text-purple-600 dark:text-purple-400">
                💡 Keep reciting correctly to reveal more words!
              </p>
            </div>
          )}

          {/* Colored Word Display */}
          <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700/50 dark:to-gray-600/50 rounded-xl border border-gray-200 dark:border-gray-600">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 text-center flex items-center justify-center gap-2">
              <span>🎨</span> Color-Coded Analysis
            </h3>

            {/* Legend */}
            <div className="flex flex-wrap justify-center gap-6 mb-6 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 bg-green-100 border-2 border-green-300 rounded"></span>
                <span className="text-gray-600 dark:text-gray-400">
                  ✅ Correct (Black/Green)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 bg-red-100 border-2 border-red-300 rounded"></span>
                <span className="text-gray-600 dark:text-gray-400">
                  ❌ Extra words (Red)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 bg-yellow-100 border-2 border-yellow-300 rounded"></span>
                <span className="text-gray-600 dark:text-gray-400">
                  ⚠️ Missing words (Yellow)
                </span>
              </div>
            </div>

            {/* Colored Word Display */}
            <div className="leading-loose text-right" dir="rtl">
              {diffs.map((diff, index) => renderColoredWord(diff, index))}
            </div>
          </div>

          {/* Improvement Suggestions */}
          <div className="mt-6 p-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <h4 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-3">
              💡 Tips for Improvement:
            </h4>
            <ul className="space-y-2 text-blue-700 dark:text-blue-300">
              {summary.deletedWords > 0 && (
                <li>
                  • Pay attention to the{" "}
                  <span className="font-bold text-yellow-600">
                    yellow highlighted
                  </span>{" "}
                  words - these were missed in your recitation
                </li>
              )}
              {summary.insertedWords > 0 && (
                <li>
                  • Review the{" "}
                  <span className="font-bold text-red-600">
                    red highlighted
                  </span>{" "}
                  words - these were extra words not in the original verse
                </li>
              )}
              {summary.accuracy < 90 && (
                <li>• Practice reciting more slowly and clearly</li>
              )}
              <li>
                • Listen to professional Quranic recitations for proper
                pronunciation
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuranVoiceComparison;
