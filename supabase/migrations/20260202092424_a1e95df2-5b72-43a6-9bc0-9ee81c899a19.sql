-- Add activity_type column to daily_recovery table
ALTER TABLE public.daily_recovery 
ADD COLUMN IF NOT EXISTS activity_type TEXT DEFAULT 'general';

-- Create index for better query performance on date ranges
CREATE INDEX IF NOT EXISTS idx_daily_recovery_user_date 
ON public.daily_recovery(user_id, date DESC);

-- Create storage bucket for CSV imports
INSERT INTO storage.buckets (id, name, public)
VALUES ('recovery-data', 'recovery-data', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policy: Users can upload their own files
CREATE POLICY "Users can upload their recovery data"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'recovery-data' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Storage policy: Users can read their own files
CREATE POLICY "Users can read their recovery data"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'recovery-data' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Storage policy: Users can delete their own files
CREATE POLICY "Users can delete their recovery data"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'recovery-data' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);