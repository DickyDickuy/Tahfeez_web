"use client";

import { useState, useEffect } from "react";
import VoiceInput from "../components/VoiceInput";
import TextComparison from "../components/TextComparison";
import VoiceComparison from "../components/VoiceComparison";
import QuranVoiceComparison from "../components/QuranVoiceComparison";
import FollowAlong from "../components/FollowAlong";
import QuranSearch from "../components/QuranSearch";
import SessionTracker from "../components/SessionTracker";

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

export default function Home() {
  const [surah, setSurah] = useState<Surah | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    | "quran"
    | "voice"
    | "comparison"
    | "practice"
    | "integrated"
    | "followalong"
    | "search"
    | "tracker"
  >("integrated");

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

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">
            Loading Surah Al-Fatiha...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-red-50 to-pink-50 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
          <p className="text-red-600 dark:text-red-400">Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Quran AI Practice
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Learn and practice Quranic recitation with AI assistance
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-8 justify-center">
              <button
                onClick={() => setActiveTab("quran")}
                className={`py-2 px-4 border-b-2 font-medium text-sm ${
                  activeTab === "quran"
                    ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                }`}
              >
                📖 Quran Reader
              </button>
              <button
                onClick={() => setActiveTab("voice")}
                className={`py-2 px-4 border-b-2 font-medium text-sm ${
                  activeTab === "voice"
                    ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                }`}
              >
                🎤 Voice Input
              </button>
              <button
                onClick={() => setActiveTab("comparison")}
                className={`py-2 px-4 border-b-2 font-medium text-sm ${
                  activeTab === "comparison"
                    ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                }`}
              >
                📊 Text Comparison
              </button>
              <button
                onClick={() => setActiveTab("practice")}
                className={`py-2 px-4 border-b-2 font-medium text-sm ${
                  activeTab === "practice"
                    ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                }`}
              >
                🎯 Voice Practice
              </button>
              <button
                onClick={() => setActiveTab("integrated")}
                className={`py-2 px-4 border-b-2 font-medium text-sm ${
                  activeTab === "integrated"
                    ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                }`}
              >
                🎨 API + Voice Comparison
              </button>
              <button
                onClick={() => setActiveTab("followalong")}
                className={`py-2 px-4 border-b-2 font-medium text-sm ${
                  activeTab === "followalong"
                    ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                }`}
              >
                🎵 Follow Along Audio
              </button>
              <button
                onClick={() => setActiveTab("search")}
                className={`py-2 px-4 border-b-2 font-medium text-sm ${
                  activeTab === "search"
                    ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                }`}
              >
                🔍 Voice Search
              </button>
              <button
                onClick={() => setActiveTab("tracker")}
                className={`py-2 px-4 border-b-2 font-medium text-sm ${
                  activeTab === "tracker"
                    ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                }`}
              >
                📊 Session Tracker
              </button>
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === "quran" && surah && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-8 border border-gray-200 dark:border-gray-700">
            {/* Header */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 dark:bg-emerald-900 rounded-full mb-4">
                <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {surah.number}
                </span>
              </div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                {surah.englishName}
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-300 mb-2">
                {surah.englishNameTranslation}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {surah.numberOfAyahs} verses
              </p>
            </div>

            {/* Bismillah */}
            <div className="text-center mb-12 p-6 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-gray-700 dark:to-gray-600 rounded-lg">
              <p className="text-2xl text-gray-800 dark:text-gray-200 font-arabic leading-loose">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                In the name of Allah, the Most Gracious, the Most Merciful
              </p>
            </div>

            {/* Verses */}
            <div className="space-y-8">
              {surah.ayahs.map((verse) => (
                <div
                  key={verse.numberInSurah}
                  className="group p-6 border border-gray-100 dark:border-gray-700 rounded-lg hover:shadow-lg transition-all duration-300 hover:border-emerald-200 dark:hover:border-emerald-600"
                >
                  <div className="flex items-start gap-4">
                    {/* Verse Number */}
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900 rounded-full flex items-center justify-center group-hover:bg-emerald-200 dark:group-hover:bg-emerald-800 transition-colors">
                        <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                          {verse.numberInSurah}
                        </span>
                      </div>
                    </div>

                    {/* Arabic Text */}
                    <div className="flex-1">
                      <p className="text-2xl md:text-3xl text-gray-900 dark:text-white font-arabic leading-loose text-right">
                        {verse.text}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="mt-12 text-center p-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Data provided by{" "}
                <a
                  href="https://alquran.cloud"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  AlQuran Cloud API
                </a>
              </p>
            </div>
          </div>
        )}

        {activeTab === "voice" && <VoiceInput />}

        {activeTab === "comparison" && <TextComparison />}

        {activeTab === "practice" && (
          <VoiceComparison
            originalText={
              surah?.ayahs[0]?.text || "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
            }
          />
        )}

        {activeTab === "integrated" && <QuranVoiceComparison />}

        {activeTab === "followalong" && <FollowAlong />}

        {activeTab === "search" && <QuranSearch />}

        {activeTab === "tracker" && <SessionTracker />}
      </div>
    </div>
  );
}
