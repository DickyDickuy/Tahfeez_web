import { createClient } from "@supabase/supabase-js";

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Create Supabase client
// Create Supabase client
export const supabase = createClient(
  "https://vwxfmbptfalllpfhpnid.supabase.co",
  "sb_publishable_aYcGdTGlI2sstxmSRontdA_HdrejlOa",
);

// Database types
export interface Session {
  id?: number;
  user_id?: string;
  mistakes_count: number;
  duration: number;
  created_at?: string;
  session_date?: string;
}

export interface SessionStats {
  currentStreak: number;
  totalSessions: number;
  averageAccuracy: number;
  totalPracticeTime: number;
}

/**
 * Save a practice session to the database
 * @param mistakesCount - Number of mistakes made in the session
 * @param duration - Duration of the session in seconds
 * @returns Promise with the inserted session data
 */
export async function saveSession(
  mistakesCount: number,
  duration: number,
): Promise<Session | null> {
  try {
    // Get current user (if authenticated)
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Prepare session data
    const sessionData: Omit<Session, "id" | "created_at"> = {
      user_id: user?.id || null,
      mistakes_count: mistakesCount,
      duration: Math.round(duration),
      session_date: new Date().toISOString().split("T")[0], // YYYY-MM-DD format
    };

    // Insert session into database
    const { data, error } = await supabase
      .from("sessions")
      .insert([sessionData])
      .select()
      .single();

    if (error) {
      console.error("Error saving session:", error);
      throw error;
    }

    console.log("Session saved successfully:", data);
    return data;
  } catch (error) {
    console.error("Failed to save session:", error);
    return null;
  }
}

/**
 * Calculate the current streak based on consecutive days with activity
 * @param userId - Optional user ID, if not provided uses current authenticated user
 * @returns Promise with the current streak count
 */
export async function getCurrentStreak(userId?: string): Promise<number> {
  try {
    // Get user ID
    let targetUserId = userId;
    if (!targetUserId) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      targetUserId = user?.id || null;
    }

    // Build query - if no user, get all sessions (for anonymous usage)
    let query = supabase
      .from("sessions")
      .select("session_date")
      .order("session_date", { ascending: false });

    if (targetUserId) {
      query = query.eq("user_id", targetUserId);
    }

    const { data: sessions, error } = await query;

    if (error) {
      console.error("Error fetching sessions for streak:", error);
      throw error;
    }

    if (!sessions || sessions.length === 0) {
      return 0;
    }

    // Get unique dates and sort them in descending order
    const uniqueDates = [
      ...new Set(sessions.map((session) => session.session_date)),
    ].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    if (uniqueDates.length === 0) {
      return 0;
    }

    // Check if the most recent session was today or yesterday
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    const mostRecentDate = uniqueDates[0];

    // If the most recent session is not today or yesterday, streak is broken
    if (mostRecentDate !== todayStr && mostRecentDate !== yesterdayStr) {
      return 0;
    }

    // Calculate consecutive days
    let streak = 0;
    let expectedDate = new Date(mostRecentDate);

    for (const dateStr of uniqueDates) {
      const sessionDate = new Date(dateStr);
      const expectedDateStr = expectedDate.toISOString().split("T")[0];

      if (dateStr === expectedDateStr) {
        streak++;
        // Move to previous day
        expectedDate = new Date(expectedDate.getTime() - 24 * 60 * 60 * 1000);
      } else {
        // Gap found, break the streak calculation
        break;
      }
    }

    return streak;
  } catch (error) {
    console.error("Failed to calculate current streak:", error);
    return 0;
  }
}

/**
 * Get comprehensive session statistics
 * @param userId - Optional user ID
 * @returns Promise with session statistics
 */
export async function getSessionStats(userId?: string): Promise<SessionStats> {
  try {
    // Get user ID
    let targetUserId = userId;
    if (!targetUserId) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      targetUserId = user?.id || null;
    }

    // Build query
    let query = supabase
      .from("sessions")
      .select("mistakes_count, duration, session_date");

    if (targetUserId) {
      query = query.eq("user_id", targetUserId);
    }

    const { data: sessions, error } = await query;

    if (error) {
      console.error("Error fetching session stats:", error);
      throw error;
    }

    if (!sessions || sessions.length === 0) {
      return {
        currentStreak: 0,
        totalSessions: 0,
        averageAccuracy: 0,
        totalPracticeTime: 0,
      };
    }

    // Calculate statistics
    const totalSessions = sessions.length;
    const totalPracticeTime = sessions.reduce(
      (sum, session) => sum + session.duration,
      0,
    );

    // Calculate average accuracy (assuming accuracy = 100 - mistakes_count as percentage)
    const totalMistakes = sessions.reduce(
      (sum, session) => sum + session.mistakes_count,
      0,
    );
    const averageMistakes = totalMistakes / totalSessions;
    const averageAccuracy = Math.max(0, Math.min(100, 100 - averageMistakes));

    // Get current streak
    const currentStreak = await getCurrentStreak(targetUserId);

    return {
      currentStreak,
      totalSessions,
      averageAccuracy: Math.round(averageAccuracy * 100) / 100, // Round to 2 decimal places
      totalPracticeTime,
    };
  } catch (error) {
    console.error("Failed to get session stats:", error);
    return {
      currentStreak: 0,
      totalSessions: 0,
      averageAccuracy: 0,
      totalPracticeTime: 0,
    };
  }
}

/**
 * Get sessions for a specific date range
 * @param startDate - Start date in YYYY-MM-DD format
 * @param endDate - End date in YYYY-MM-DD format
 * @param userId - Optional user ID
 * @returns Promise with sessions in the date range
 */
export async function getSessionsByDateRange(
  startDate: string,
  endDate: string,
  userId?: string,
): Promise<Session[]> {
  try {
    let targetUserId = userId;
    if (!targetUserId) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      targetUserId = user?.id || null;
    }

    let query = supabase
      .from("sessions")
      .select("*")
      .gte("session_date", startDate)
      .lte("session_date", endDate)
      .order("created_at", { ascending: false });

    if (targetUserId) {
      query = query.eq("user_id", targetUserId);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching sessions by date range:", error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error("Failed to fetch sessions by date range:", error);
    return [];
  }
}

/**
 * Delete a session by ID
 * @param sessionId - The ID of the session to delete
 * @returns Promise with success boolean
 */
export async function deleteSession(sessionId: number): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("sessions")
      .delete()
      .eq("id", sessionId);

    if (error) {
      console.error("Error deleting session:", error);
      throw error;
    }

    console.log("Session deleted successfully");
    return true;
  } catch (error) {
    console.error("Failed to delete session:", error);
    return false;
  }
}

/**
 * Initialize the sessions table (for development/setup)
 * This function creates the table if it doesn't exist
 * Note: In production, you should create tables via Supabase dashboard or migrations
 */
export async function initializeSessionsTable(): Promise<boolean> {
  try {
    // Check if table exists by trying to select from it
    const { error } = await supabase.from("sessions").select("id").limit(1);

    if (error && error.message.includes('relation "sessions" does not exist')) {
      console.log(
        "Sessions table does not exist. Please create it in your Supabase dashboard.",
      );
      console.log(`
        Create the table with this SQL:

        CREATE TABLE sessions (
          id BIGSERIAL PRIMARY KEY,
          user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
          mistakes_count INTEGER NOT NULL DEFAULT 0,
          duration INTEGER NOT NULL DEFAULT 0,
          session_date DATE NOT NULL DEFAULT CURRENT_DATE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
        );

        -- Create indexes for better performance
        CREATE INDEX idx_sessions_user_id ON sessions(user_id);
        CREATE INDEX idx_sessions_session_date ON sessions(session_date);
        CREATE INDEX idx_sessions_created_at ON sessions(created_at);

        -- Enable Row Level Security
        ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

        -- Create policy to allow users to only see their own sessions
        CREATE POLICY "Users can view own sessions" ON sessions
          FOR SELECT USING (auth.uid() = user_id);

        CREATE POLICY "Users can insert own sessions" ON sessions
          FOR INSERT WITH CHECK (auth.uid() = user_id);

        CREATE POLICY "Users can update own sessions" ON sessions
          FOR UPDATE USING (auth.uid() = user_id);

        CREATE POLICY "Users can delete own sessions" ON sessions
          FOR DELETE USING (auth.uid() = user_id);
      `);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error checking sessions table:", error);
    return false;
  }
}
