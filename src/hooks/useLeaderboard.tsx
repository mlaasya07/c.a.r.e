import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useProfile } from './useProfile';

export function useLeaderboard() {
  const { user } = useAuth();
  const { profile } = useProfile();

  // Update leaderboard entry when user submits daily data
  const updateLeaderboardEntry = async (careScore: number, streakDays: number) => {
    if (!user) return;

    const displayName = profile?.full_name || 'Anonymous';
    
    // Calculate bonus points for top 10 (will be applied server-side ideally)
    const bonusPoints = 0; // This could be calculated based on current position
    
    const today = new Date().toISOString().split('T')[0];

    // Check if entry exists
    const { data: existing } = await supabase
      .from('leaderboard')
      .select('id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing) {
      // Update existing entry
      await supabase
        .from('leaderboard')
        .update({
          display_name: displayName,
          care_score: careScore,
          streak_days: streakDays,
          bonus_points: bonusPoints,
          last_entry_date: today,
        })
        .eq('user_id', user.id);
    } else {
      // Insert new entry
      await supabase
        .from('leaderboard')
        .insert({
          user_id: user.id,
          display_name: displayName,
          care_score: careScore,
          streak_days: streakDays,
          bonus_points: bonusPoints,
          last_entry_date: today,
        });
    }
  };

  return { updateLeaderboardEntry };
}
