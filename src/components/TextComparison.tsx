"use client";

import React, { useState } from 'react';
import {
  compareTexts,
  compareArabicTexts,
  WordDiff,
  calculateAccuracy,
  getComparisonSummary,
  ComparisonSummary
} from '../utils/textComparison';

interface TextComparisonProps {
  original?: string;
  spoken?: string;
  showNormalized?: boolean;
}

export const TextComparison: React.FC<TextComparisonProps> = ({
  original = '',
  spoken = '',
  showNormalized = true
}) => {
  const [originalText, setOriginalText] = useState(original);
  const [spokenText, setSpokenText] = useState(spoken);
  const [useNormalization, setUseNormalization] = useState(showNormalized);

  // Perform comparison
  const diffs: WordDiff[] = useNormalization
    ? compareArabicTexts(originalText, spokenText, true)
    : compareTexts(originalText, spokenText);

  const summary: ComparisonSummary = getComparisonSummary(diffs);

  // Render a word with appropriate styling
  const renderWord = (diff: WordDiff, index: number) => {
    const baseClasses = "inline-block px-2 py-1 mx-1 my-1 rounded-md transition-all duration-200";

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
        title={`Type: ${diff.type}`}
      >
        {diff.word}
      </span>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Text Comparison Tool
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Compare original text with spoken input to see accuracy
        </p>
      </div>

      {/* Input Fields */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Original Text (Expected)
          </label>
          <textarea
            value={originalText}
            onChange={(e) => setOriginalText(e.target.value)}
            className="w-full h-32 p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            placeholder="Enter the original text here..."
            dir="auto"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Spoken Text (Actual)
          </label>
          <textarea
            value={spokenText}
            onChange={(e) => setSpokenText(e.target.value)}
            className="w-full h-32 p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            placeholder="Enter the spoken text here..."
            dir="auto"
          />
        </div>
      </div>

      {/* Options */}
      <div className="mb-6">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={useNormalization}
            onChange={(e) => setUseNormalization(e.target.checked)}
            className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
          />
          <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
            Use Arabic normalization (remove diacritics)
          </span>
        </label>
      </div>

      {/* Accuracy Summary */}
      {(originalText || spokenText) && (
        <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 text-center">
            <div>
              <div className={`text-2xl font-bold ${
                summary.accuracy >= 90 ? 'text-green-600' :
                summary.accuracy >= 70 ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {summary.accuracy}%
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Accuracy</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                {summary.totalWords}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Total Words</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {summary.correctWords}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Correct</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-600">
                {summary.insertedWords}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Inserted</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-yellow-600">
                {summary.deletedWords}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Missing</div>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="mb-4 flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"></span>
          <span className="text-gray-600 dark:text-gray-400">Correct (Black)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 rounded"></span>
          <span className="text-gray-600 dark:text-gray-400">Extra words (Red)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300 dark:border-yellow-700 rounded"></span>
          <span className="text-gray-600 dark:text-gray-400">Missing words (Yellow)</span>
        </div>
      </div>

      {/* Comparison Result */}
      <div className="min-h-[100px] p-4 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          Comparison Result:
        </h3>
        {diffs.length > 0 ? (
          <div className="leading-relaxed" dir="auto">
            {diffs.map((diff, index) => renderWord(diff, index))}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400 italic">
            Enter text in both fields to see comparison results
          </p>
        )}
      </div>

      {/* Sample Texts Button */}
      <div className="mt-4 flex gap-2">
        <button
          onClick={() => {
            setOriginalText("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ");
            setSpokenText("بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ");
          }}
          className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm"
        >
          Load Sample Arabic
        </button>
        <button
          onClick={() => {
            setOriginalText("The quick brown fox jumps over the lazy dog");
            setSpokenText("The quick brown fox jumped over the lazy cat");
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
        >
          Load Sample English
        </button>
        <button
          onClick={() => {
            setOriginalText("");
            setSpokenText("");
          }}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
        >
          Clear All
        </button>
      </div>
    </div>
  );
};

export default TextComparison;
