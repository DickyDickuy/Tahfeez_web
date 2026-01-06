"use client";

import React, { useState } from 'react';
import { useVoiceInput } from '../hooks/useVoiceInput';

interface SearchResult {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  manzil: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  sajda: boolean;
  surah: {
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation: string;
    revelationType: string;
    numberOfAyahs: number;
  };
}

interface SearchApiResponse {
  code: number;
  status: string;
  data: {
    count: number;
    matches: SearchResult[];
  };
}

export const QuranSearch: React.FC = () => {
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manualQuery, setManualQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [selectedAyah, setSelectedAyah] = useState<SearchResult | null>(null);

  const {
    transcript,
    isListening,
    isSupported,
    error: voiceError,
    startListening,
    stopListening,
    clearTranscript,
  } = useVoiceInput();

  const searchQuran = async (query: string) => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setShowResults(false);

    try {
      const encodedQuery = encodeURIComponent(query.trim());
      const response = await fetch(`http://api.alquran.cloud/v1/search/${encodedQuery}/all/en`);

      if (!response.ok) {
        throw new Error(`Search failed: ${response.status}`);
      }

      const data: SearchApiResponse = await response.json();

      if (data.code !== 200) {
        throw new Error(data.status || 'Search failed');
      }

      setSearchResults(data.data.matches);
      setShowResults(true);

      // Auto-navigate to first result if available
      if (data.data.matches.length > 0) {
        setSelectedAyah(data.data.matches[0]);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceSearch = () => {
    if (isListening) {
      stopListening();
      // Search will be triggered by useEffect when transcript updates
    } else {
      clearTranscript();
      startListening();
    }
  };

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    searchQuran(manualQuery);
  };

  // Trigger search when voice input is complete
  React.useEffect(() => {
    if (!isListening && transcript && transcript.trim().length > 2) {
      searchQuran(transcript);
    }
  }, [isListening, transcript]);

  const handleAyahSelect = (ayah: SearchResult) => {
    setSelectedAyah(ayah);
  };

  const highlightSearchTerm = (text: string, query: string) => {
    if (!query) return text;

    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark class="bg-yellow-200 dark:bg-yellow-600">$1</mark>');
  };

  const renderSearchResult = (result: SearchResult, index: number) => (
    <div
      key={`${result.surah.number}-${result.numberInSurah}`}
      className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 ${
        selectedAyah?.number === result.number
          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30'
          : 'border-gray-200 dark:border-gray-600 hover:border-emerald-300 dark:hover:border-emerald-600 hover:bg-gray-50 dark:hover:bg-gray-700/50'
      }`}
      onClick={() => handleAyahSelect(result)}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400 px-2 py-1 rounded-full text-sm font-bold">
            {result.surah.number}:{result.numberInSurah}
          </span>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {result.surah.englishName}
          </span>
        </div>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          Page {result.page}
        </span>
      </div>

      <p
        className="text-gray-800 dark:text-gray-200 leading-relaxed text-right font-arabic"
        dir="rtl"
        dangerouslySetInnerHTML={{
          __html: highlightSearchTerm(result.text, transcript || manualQuery)
        }}
      />

      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 italic">
        {result.surah.englishNameTranslation}
      </p>
    </div>
  );

  if (!isSupported) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
        <p className="text-red-700 dark:text-red-400 text-center text-lg">
          🎤 Speech recognition is not supported in this browser. You can still use manual search below.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          🔍 Quran Voice Search
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-lg">
          Speak or type to search through the entire Quran
        </p>
      </div>

      {/* Search Interface */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">

        {/* Voice Search Section */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            🎤 Voice Search
          </h2>

          {/* Voice Status Indicator */}
          <div className="flex items-center justify-center mb-6">
            <div
              className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
                isListening
                  ? 'bg-red-100 dark:bg-red-900 animate-pulse scale-110 shadow-lg'
                  : 'bg-emerald-100 dark:bg-emerald-900 shadow-md'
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
                <svg className="w-10 h-10 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              )}
            </div>
          </div>

          {/* Voice Control Button */}
          <div className="flex justify-center mb-6">
            <button
              onClick={handleVoiceSearch}
              className={`px-8 py-4 rounded-lg font-medium text-lg transition-all duration-200 flex items-center gap-3 shadow-lg hover:shadow-xl ${
                isListening
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isListening ? (
                <>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10h6v4H9z" />
                  </svg>
                  Stop & Search
                </>
              ) : (
                <>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                  Start Voice Search
                </>
              )}
            </button>
          </div>

          {/* Voice Transcript */}
          <div className="min-h-[80px] p-4 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              🎙️ Voice Input:
            </h3>
            {transcript ? (
              <p className="text-lg text-gray-900 dark:text-white leading-relaxed">
                "{transcript}"
              </p>
            ) : (
              <p className="text-gray-500 dark:text-gray-400 italic">
                {isListening ? 'Listening for your search query...' : 'Click "Start Voice Search" to begin'}
              </p>
            )}
          </div>
        </div>

        {/* Manual Search Section */}
        <div className="border-t border-gray-200 dark:border-gray-600 pt-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            ⌨️ Manual Search
          </h2>

          <form onSubmit={handleManualSearch} className="flex gap-3">
            <input
              type="text"
              value={manualQuery}
              onChange={(e) => setManualQuery(e.target.value)}
              placeholder="Type your search query here..."
              className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={loading || !manualQuery.trim()}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white rounded-lg transition-colors duration-200 flex items-center gap-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              )}
              Search
            </button>
          </form>
        </div>

        {/* Error Display */}
        {(error || voiceError) && (
          <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-700 dark:text-red-400">
              ❌ {error || voiceError}
            </p>
          </div>
        )}
      </div>

      {/* Search Results */}
      {showResults && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              📋 Search Results
            </h2>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Found {searchResults.length} result(s)
              </span>
              <button
                onClick={() => {
                  setShowResults(false);
                  setSearchResults([]);
                  setSelectedAyah(null);
                  clearTranscript();
                  setManualQuery('');
                }}
                className="px-3 py-1 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md text-sm transition-colors"
              >
                Clear
              </button>
            </div>
          </div>

          {searchResults.length > 0 ? (
            <div className="grid gap-4">
              {searchResults.map((result, index) => renderSearchResult(result, index))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400 text-lg">
                No results found for your search query.
              </p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                Try using different keywords or check your spelling.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Selected Ayah Detail */}
      {selectedAyah && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            🎯 Selected Ayah
          </h2>

          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-gray-700 dark:to-gray-600 p-6 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400 px-3 py-2 rounded-full font-bold">
                  Surah {selectedAyah.surah.number}:{selectedAyah.numberInSurah}
                </span>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white">
                    {selectedAyah.surah.englishName}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {selectedAyah.surah.englishNameTranslation}
                  </p>
                </div>
              </div>
              <div className="text-right text-sm text-gray-600 dark:text-gray-400">
                <p>Page {selectedAyah.page}</p>
                <p>Juz {selectedAyah.juz}</p>
              </div>
            </div>

            <p
              className="text-2xl text-gray-900 dark:text-white font-arabic leading-loose text-right mb-4"
              dir="rtl"
              dangerouslySetInnerHTML={{
                __html: highlightSearchTerm(selectedAyah.text, transcript || manualQuery)
              }}
            />

            <div className="text-sm text-gray-600 dark:text-gray-400 flex flex-wrap gap-4">
              <span>🕌 {selectedAyah.surah.revelationType}</span>
              <span>📄 {selectedAyah.surah.numberOfAyahs} verses</span>
              {selectedAyah.sajda && <span>🕌 Contains Sajda</span>}
            </div>
          </div>
        </div>
      )}

      {/* Search Tips */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-3">
          💡 Search Tips:
        </h3>
        <ul className="space-y-2 text-blue-700 dark:text-blue-300">
          <li>• Use voice search to speak Arabic words or phrases</li>
          <li>• Search works with both Arabic and English translations</li>
          <li>• Try keywords like "prayer", "paradise", "guidance", etc.</li>
          <li>• Use specific words from verses you remember</li>
          <li>• The search covers the entire Quran across all Surahs</li>
        </ul>
      </div>
    </div>
  );
};

export default QuranSearch;
