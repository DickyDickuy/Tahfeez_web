import { diff_match_patch } from 'diff-match-patch';

export interface WordDiff {
  word: string;
  type: 'equal' | 'insert' | 'delete';
  color: 'black' | 'red' | 'yellow';
}

/**
 * Compares two texts and returns an array of word differences
 * @param original - The original text (expected/correct text)
 * @param spoken - The spoken text (what was actually said)
 * @returns Array of word differences with highlighting information
 */
export function compareTexts(original: string, spoken: string): WordDiff[] {
  const dmp = new diff_match_patch();

  // Create diffs between the two texts
  const diffs = dmp.diff_main(original, spoken);

  // Clean up the diffs for better semantic meaning
  dmp.diff_cleanupSemantic(diffs);

  const result: WordDiff[] = [];

  for (const [operation, text] of diffs) {
    // Split text into words, preserving Arabic word boundaries
    const words = splitIntoWords(text);

    for (const word of words) {
      if (word.trim() === '') continue;

      let type: 'equal' | 'insert' | 'delete';
      let color: 'black' | 'red' | 'yellow';

      switch (operation) {
        case 0: // EQUAL
          type = 'equal';
          color = 'black';
          break;
        case 1: // INSERT (in spoken text, not in original)
          type = 'insert';
          color = 'red';
          break;
        case -1: // DELETE (in original text, not in spoken)
          type = 'delete';
          color = 'yellow';
          break;
        default:
          type = 'equal';
          color = 'black';
      }

      result.push({
        word: word.trim(),
        type,
        color
      });
    }
  }

  return result;
}

/**
 * Splits text into words, handling Arabic text properly
 * @param text - The text to split
 * @returns Array of words
 */
function splitIntoWords(text: string): string[] {
  // Arabic word boundary regex - handles Arabic characters, diacritics, and punctuation
  const arabicWordRegex = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\u0590-\u05FF]+[\u064B-\u0652\u0670\u0640]*|[^\s\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\u0590-\u05FF]+/g;

  const words = text.match(arabicWordRegex) || [];

  // If no Arabic words found, fall back to simple space splitting
  if (words.length === 0) {
    return text.split(/\s+/).filter(word => word.length > 0);
  }

  return words;
}

/**
 * Calculates accuracy percentage based on the comparison results
 * @param diffs - Array of word differences
 * @returns Accuracy percentage (0-100)
 */
export function calculateAccuracy(diffs: WordDiff[]): number {
  if (diffs.length === 0) return 100;

  const correctWords = diffs.filter(diff => diff.type === 'equal').length;
  return Math.round((correctWords / diffs.length) * 100);
}

/**
 * Groups consecutive words of the same type for better rendering
 * @param diffs - Array of word differences
 * @returns Grouped differences
 */
export interface GroupedDiff {
  words: string[];
  type: 'equal' | 'insert' | 'delete';
  color: 'black' | 'red' | 'yellow';
}

export function groupConsecutiveDiffs(diffs: WordDiff[]): GroupedDiff[] {
  const grouped: GroupedDiff[] = [];

  for (const diff of diffs) {
    const lastGroup = grouped[grouped.length - 1];

    if (lastGroup && lastGroup.type === diff.type) {
      lastGroup.words.push(diff.word);
    } else {
      grouped.push({
        words: [diff.word],
        type: diff.type,
        color: diff.color
      });
    }
  }

  return grouped;
}

/**
 * Normalizes Arabic text by removing diacritics for better comparison
 * @param text - The text to normalize
 * @returns Normalized text
 */
export function normalizeArabicText(text: string): string {
  return text
    // Remove Arabic diacritics (Tashkeel)
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    // Remove extra whitespace
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Compares texts with Arabic normalization for better accuracy
 * @param original - The original text
 * @param spoken - The spoken text
 * @param normalize - Whether to normalize Arabic text (default: true)
 * @returns Array of word differences
 */
export function compareArabicTexts(
  original: string,
  spoken: string,
  normalize: boolean = true
): WordDiff[] {
  const originalText = normalize ? normalizeArabicText(original) : original;
  const spokenText = normalize ? normalizeArabicText(spoken) : spoken;

  return compareTexts(originalText, spokenText);
}

/**
 * Gets a summary of the comparison results
 * @param diffs - Array of word differences
 * @returns Summary statistics
 */
export interface ComparisonSummary {
  totalWords: number;
  correctWords: number;
  insertedWords: number;
  deletedWords: number;
  accuracy: number;
}

export function getComparisonSummary(diffs: WordDiff[]): ComparisonSummary {
  const totalWords = diffs.length;
  const correctWords = diffs.filter(d => d.type === 'equal').length;
  const insertedWords = diffs.filter(d => d.type === 'insert').length;
  const deletedWords = diffs.filter(d => d.type === 'delete').length;
  const accuracy = calculateAccuracy(diffs);

  return {
    totalWords,
    correctWords,
    insertedWords,
    deletedWords,
    accuracy
  };
}
