import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { DailyInput, computeCare, CareResult } from '@/lib/care-engine';
import { format } from 'date-fns';

interface DailyRecovery {
  id: string;
  user_id: string;
  date: string;
  activity_load: number;
  sleep_score: number;
  fatigue_level: number;
  stress_level: number;
  daily_burden: number;
  care_score: number;
  activity_type: string;
  created_at: string;
}

export function useCareData() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<DailyRecovery[]>([]);
  const [loading, setLoading] = useState(true);
  const [todayEntry, setTodayEntry] = useState<DailyRecovery | null>(null);

  const fetchEntries = useCallback(async () => {
    if (!user) {
      setEntries([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('daily_recovery')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: true });

    if (error) {
      console.error('Error fetching entries:', error);
    } else {
      setEntries(data || []);
      
      // Check for today's entry
      const today = format(new Date(), 'yyyy-MM-dd');
      const todayData = data?.find(e => e.date === today) || null;
      setTodayEntry(todayData);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const getLatestCareScore = (): number => {
    if (entries.length === 0) return 0;
    return entries[entries.length - 1].care_score;
  };

  const submitDailyEntry = async (input: DailyInput & { activity_type?: string }): Promise<{ error: Error | null; result?: CareResult }> => {
    if (!user) return { error: new Error('Not authenticated') };

    const today = format(new Date(), 'yyyy-MM-dd');
    
    // Get previous CARE score (from yesterday or earlier)
    const previousEntries = entries.filter(e => e.date < today);
    const previousCareScore = previousEntries.length > 0 
      ? previousEntries[previousEntries.length - 1].care_score 
      : 0;

    // Compute CARE
    const result = computeCare(input, previousCareScore);

    // Check if we already have an entry for today
    if (todayEntry) {
      // Update existing entry
      const { error } = await supabase
        .from('daily_recovery')
        .update({
          activity_load: input.activity_load,
          sleep_score: input.sleep_score,
          fatigue_level: input.fatigue_level,
          stress_level: input.stress_level,
          activity_type: input.activity_type || 'general',
          daily_burden: result.daily_burden,
          care_score: result.care_score,
        })
        .eq('id', todayEntry.id);

      if (error) {
        return { error };
      }
    } else {
      // Insert new entry
      const { error } = await supabase
        .from('daily_recovery')
        .insert({
          user_id: user.id,
          date: today,
          activity_load: input.activity_load,
          sleep_score: input.sleep_score,
          fatigue_level: input.fatigue_level,
          stress_level: input.stress_level,
          activity_type: input.activity_type || 'general',
          daily_burden: result.daily_burden,
          care_score: result.care_score,
        });

      if (error) {
        return { error };
      }
    }

    await fetchEntries();
    return { error: null, result };
  };

  return {
    entries,
    loading,
    todayEntry,
    latestCareScore: getLatestCareScore(),
    submitDailyEntry,
    refetch: fetchEntries,
  };
}