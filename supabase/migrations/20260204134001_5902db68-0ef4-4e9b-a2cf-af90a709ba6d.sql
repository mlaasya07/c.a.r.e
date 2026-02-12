-- Create leaderboard table for daily rankings with streak bonuses
CREATE TABLE public.leaderboard (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  display_name text NOT NULL DEFAULT 'Anonymous',
  care_score double precision NOT NULL DEFAULT 0,
  streak_days integer NOT NULL DEFAULT 0,
  bonus_points integer NOT NULL DEFAULT 0,
  total_points double precision GENERATED ALWAYS AS (
    GREATEST(0, 100 - care_score) + bonus_points + (streak_days * 2)
  ) STORED,
  last_entry_date date,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.leaderboard ENABLE ROW LEVEL SECURITY;

-- Everyone can view the leaderboard
CREATE POLICY "Anyone can view leaderboard"
ON public.leaderboard
FOR SELECT
USING (true);

-- Users can only insert their own entry
CREATE POLICY "Users can insert their own leaderboard entry"
ON public.leaderboard
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can only update their own entry
CREATE POLICY "Users can update their own leaderboard entry"
ON public.leaderboard
FOR UPDATE
USING (auth.uid() = user_id);

-- Create index for ranking queries
CREATE INDEX idx_leaderboard_total_points ON public.leaderboard(total_points DESC);
CREATE INDEX idx_leaderboard_updated_at ON public.leaderboard(updated_at DESC);

-- Trigger to update updated_at
CREATE TRIGGER update_leaderboard_updated_at
BEFORE UPDATE ON public.leaderboard
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();