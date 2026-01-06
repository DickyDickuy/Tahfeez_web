"use client";

import React from 'react';
import { useVoiceInput } from '../hooks/useVoiceInput';

export const VoiceInput: React.FC = () => {
  const {
    transcript,
    isListening,
    isSupported,
    error,
    startListening,
    stopListening,
    clearTranscript,
  } = useVoiceInput();

  if (!isSupported) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-700">
          Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Arabic Voice Input
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Speak in Arabic (Saudi dialect)
        </p>
      </div>

      {/* Voice Status Indicator */}
      <div className="flex items-center justify-center mb-6">
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 ${
            isListening
              ? 'bg-red-100 dark:bg-red-900 animate-pulse'
              : 'bg-emerald-100 dark:bg-emerald-900'
          }`}
        >
          {isListening ? (
            <div className="flex space-x-1">
              <div className="w-1 bg-red-500 rounded-full animate-pulse" style={{ height: '20px', animationDelay: '0ms' }}></div>
              <div className="w-1 bg-red-500 rounded-full animate-pulse" style={{ height: '15px', animationDelay: '150ms' }}></div>
              <div className="w-1 bg-red-500 rounded-full animate-pulse" style={{ height: '25px', animationDelay: '300ms' }}></div>
              <div className="w-1 bg-red-500 rounded-full animate-pulse" style={{ height: '18px', animationDelay: '450ms' }}></div>
            </div>
          ) : (
            <svg
              className="w-8 h-8 text-emerald-600 dark:text-emerald-400"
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
          onClick={startListening}
          disabled={isListening}
          className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
          </svg>
          {isListening ? 'Listening...' : 'Start'}
        </button>

        <button
          onClick={stopListening}
          disabled={!isListening}
          className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10h6v4H9z" />
          </svg>
          Stop
        </button>
      </div>

      {/* Clear Button */}
      <button
        onClick={clearTranscript}
        className="w-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-medium py-2 px-4 rounded-lg transition-colors duration-200 mb-6"
      >
        Clear Text
      </button>

      {/* Error Display */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-700 dark:text-red-400 text-sm">
            Error: {error}
          </p>
        </div>
      )}

      {/* Transcript Display */}
      <div className="min-h-[120px] p-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Transcript:
        </h3>
        {transcript ? (
          <p className="text-lg text-gray-900 dark:text-white leading-relaxed font-arabic text-right">
            {transcript}
          </p>
        ) : (
          <p className="text-gray-500 dark:text-gray-400 italic">
            {isListening ? 'Listening for Arabic speech...' : 'Click Start to begin voice input'}
          </p>
        )}
      </div>

      {/* Status Indicator */}
      <div className="mt-4 flex items-center justify-center">
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
          isListening
            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
        }`}>
          <div className={`w-2 h-2 rounded-full ${
            isListening ? 'bg-red-500 animate-pulse' : 'bg-gray-400'
          }`}></div>
          {isListening ? 'Recording' : 'Ready'}
        </div>
      </div>
    </div>
  );
};

export default VoiceInput;
