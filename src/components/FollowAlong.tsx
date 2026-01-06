"use client";

import React, { useState, useEffect, useRef } from 'react';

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

export const FollowAlong: React.FC = () => {
  const [surah, setSurah] = useState<Surah | null>(null);
  const [selectedVerse, setSelectedVerse] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [highlightedWordIndex, setHighlightedWordIndex] = useState(-1);
  const [audioLoading, setAudioLoading] = useState(false);
  const [words, setWords] = useState<string[]>([]);

  const audioRef = useRef<HTMLAudioElement>(null);
  const timeUpdateIntervalRef = useRef<NodeJS.Timeout | null>(null);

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
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchSurah();
  }, []);

  // Update words when verse selection changes
  useEffect(() => {
    if (surah && surah.ayahs[selectedVerse]) {
      const verseText = surah.ayahs[selectedVerse].text;
      const wordsArray = verseText.split(/\s+/).filter(word => word.trim() !== '');
      setWords(wordsArray);
      setHighlightedWordIndex(-1);
      setCurrentTime(0);
      setDuration(0);

      // Stop current audio if playing
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        setIsPlaying(false);
      }
    }
  }, [selectedVerse, surah]);

  // Calculate highlighted word based on audio progress
  useEffect(() => {
    if (duration > 0 && words.length > 0 && currentTime > 0) {
      const progress = currentTime / duration;
      const wordIndex = Math.floor(progress * words.length);
      setHighlightedWordIndex(Math.min(wordIndex, words.length - 1));
    }
  }, [currentTime, duration, words.length]);

  // Audio event handlers
  const setupAudioEvents = () => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadStart = () => setAudioLoading(true);
    const handleCanPlay = () => setAudioLoading(false);
    const handleDurationChange = () => setDuration(audio.duration || 0);
    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
      setIsPlaying(false);
      setHighlightedWordIndex(-1);
      setCurrentTime(0);
    };
    const handleError = () => {
      setError("Failed to load audio");
      setAudioLoading(false);
      setIsPlaying(false);
    };

    audio.addEventListener('loadstart', handleLoadStart);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('loadstart', handleLoadStart);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  };

  useEffect(() => {
    const cleanup = setupAudioEvents();
    return cleanup;
  }, []);

  const getAudioUrl = (surahNumber: number, ayahNumber: number) => {
    return `http://api.alquran.cloud/v1/ayah/${surahNumber}:${ayahNumber}/ar.alafasy`;
  };

  const handlePlayPause = async () => {
    if (!audioRef.current || !surah) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      try {
        setError(null);
        setAudioLoading(true);

        // Set audio source if not already set or if verse changed
        const audioUrl = getAudioUrl(1, selectedVerse + 1);
        if (audioRef.current.src !== audioUrl) {
          audioRef.current.src = audioUrl;
        }

        await audioRef.current.play();
      } catch (err) {
        setError("Failed to play audio. Please try again.");
        setAudioLoading(false);
      }
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || duration === 0) return;

    const progressBar = e.currentTarget;
    const clickX = e.clientX - progressBar.getBoundingClientRect().left;
    const width = progressBar.clientWidth;
    const newTime = (clickX / width) * duration;

    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const renderWord = (word: string, index: number) => {
    const isHighlighted = index === highlightedWordIndex;
    const isPast = index < highlightedWordIndex;
    const isFuture = index > highlightedWordIndex;

    return (
      <span
        key={index}
        className={`inline-block px-2 py-1 mx-1 my-1 rounded-lg transition-all duration-300 font-arabic text-2xl cursor-pointer ${
          isHighlighted
            ? 'bg-emerald-200 dark:bg-emerald-700 text-emerald-900 dark:text-emerald-100 scale-110 shadow-lg border-2 border-emerald-500'
            : isPast
            ? 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 opacity-70'
            : isFuture
            ? 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            : 'text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'
        }`}
        onClick={() => {
          if (audioRef.current && duration > 0) {
            const wordProgress = index / words.length;
            const newTime = wordProgress * duration;
            audioRef.current.currentTime = newTime;
            setCurrentTime(newTime);
          }
        }}
        title={`Word ${index + 1}: ${word}`}
      >
        {word}
      </span>
    );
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
          <p className="text-red-600 dark:text-red-400 text-lg">❌ Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          🎵 Follow Along Audio
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-lg">
          Listen to professional recitation with real-time word highlighting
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
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                    : 'border-gray-200 dark:border-gray-600 hover:border-emerald-300 dark:hover:border-emerald-600 bg-gray-50 dark:bg-gray-700/50'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400 px-2 py-1 rounded-full text-sm font-bold">
                    {verse.numberInSurah}
                  </span>
                  {selectedVerse === index && isPlaying && (
                    <div className="flex items-center gap-1">
                      <div className="w-1 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
                      <div className="w-1 h-2 bg-emerald-500 rounded-full animate-pulse" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-1 h-4 bg-emerald-500 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  )}
                </div>
                <p className="text-sm font-arabic text-right leading-relaxed">
                  {verse.text.substring(0, 50)}...
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Audio Player */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="text-center mb-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            🎙️ Sheikh Mishary Rashid Alafasy
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Verse {selectedVerse + 1} of {surah?.numberOfAyahs || 0}
          </p>
        </div>

        {/* Audio Controls */}
        <div className="flex items-center justify-center gap-4 mb-6">
          <button
            onClick={handlePlayPause}
            disabled={audioLoading}
            className="flex items-center justify-center w-16 h-16 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white rounded-full transition-all duration-200 shadow-lg hover:shadow-xl disabled:cursor-not-allowed"
          >
            {audioLoading ? (
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
            ) : isPlaying ? (
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6" />
              </svg>
            ) : (
              <svg className="w-8 h-8 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h8m-1 0a3 3 0 11-6 0" />
              </svg>
            )}
          </button>

          <div className="text-sm text-gray-600 dark:text-gray-400">
            {formatTime(currentTime)} / {formatTime(duration)}
          </div>
        </div>

        {/* Progress Bar */}
        <div
          className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full cursor-pointer mb-6"
          onClick={handleSeek}
        >
          <div
            className="h-3 bg-emerald-600 rounded-full transition-all duration-100"
            style={{ width: duration > 0 ? `${(currentTime / duration) * 100}%` : '0%' }}
          ></div>
        </div>

        {/* Word Highlighting Display */}
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-gray-700 dark:to-gray-600 p-6 rounded-lg">
          <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
            <span>📝</span> Follow Along:
            {highlightedWordIndex >= 0 && (
              <span className="text-sm bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2 py-1 rounded-full">
                Word {highlightedWordIndex + 1} of {words.length}
              </span>
            )}
          </h4>

          <div className="leading-loose text-right" dir="rtl">
            {words.map((word, index) => renderWord(word, index))}
          </div>

          {words.length === 0 && (
            <p className="text-gray-500 dark:text-gray-400 italic text-center">
              Select a verse to see word highlighting
            </p>
          )}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-6 mt-6 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 bg-emerald-200 border-2 border-emerald-500 rounded"></span>
            <span className="text-gray-600 dark:text-gray-400">Currently Playing</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 bg-gray-200 dark:bg-gray-600 rounded"></span>
            <span className="text-gray-600 dark:text-gray-400">Already Played</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"></span>
            <span className="text-gray-600 dark:text-gray-400">Upcoming</span>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <h5 className="text-md font-semibold text-blue-800 dark:text-blue-200 mb-2">
            💡 How to Use:
          </h5>
          <ul className="space-y-1 text-sm text-blue-700 dark:text-blue-300">
            <li>• Click the play button to start audio recitation</li>
            <li>• Watch words highlight in real-time as they are recited</li>
            <li>• Click on any word to jump to that position in the audio</li>
            <li>• Use the progress bar to navigate through the recitation</li>
            <li>• Green highlighting shows the currently spoken word</li>
          </ul>
        </div>
      </div>

      {/* Hidden Audio Element */}
      <audio ref={audioRef} preload="metadata" />
    </div>
  );
};

export default FollowAlong;
