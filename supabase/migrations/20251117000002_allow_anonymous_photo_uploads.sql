-- Allow anonymous users to upload photos
-- This fixes the issue where photos are uploaded to storage but not saved to database

-- First, make user_id nullable (for anonymous uploads)
ALTER TABLE photos 
ALTER COLUMN user_id DROP NOT NULL;

-- Drop existing insert policy
DROP POLICY IF EXISTS "Users can insert own photos" ON photos;

-- Create new policy that allows both authenticated and anonymous users to insert
CREATE POLICY "Anyone can insert photos"
  ON photos FOR INSERT
  WITH CHECK (
    -- Authenticated users can insert their own photos
    (auth.uid() IS NOT NULL AND auth.uid() = user_id)
    OR
    -- Anonymous users can insert photos (user_id will be null)
    (auth.uid() IS NULL AND user_id IS NULL)
  );

-- Also update the view policy to allow public read (already done, but ensure it's correct)
DROP POLICY IF EXISTS "Anyone can view photos" ON photos;
CREATE POLICY "Anyone can view photos"
  ON photos FOR SELECT
  USING (true);

