-- QUICK FIX: Copy and paste this into Supabase SQL Editor
-- This fixes the issue where photos upload to storage but don't appear in gallery

-- Step 1: Make user_id nullable (for anonymous uploads)
ALTER TABLE photos 
ALTER COLUMN user_id DROP NOT NULL;

-- Step 2: Drop existing insert policy
DROP POLICY IF EXISTS "Users can insert own photos" ON photos;

-- Step 3: Create new policy that allows both authenticated and anonymous users
CREATE POLICY "Anyone can insert photos"
  ON photos FOR INSERT
  WITH CHECK (
    -- Authenticated users can insert their own photos
    (auth.uid() IS NOT NULL AND auth.uid() = user_id)
    OR
    -- Anonymous users can insert photos (user_id will be null)
    (auth.uid() IS NULL AND user_id IS NULL)
  );

-- Step 4: Ensure public read access
DROP POLICY IF EXISTS "Anyone can view photos" ON photos;
CREATE POLICY "Anyone can view photos"
  ON photos FOR SELECT
  USING (true);

-- Verify the changes
SELECT 
  column_name, 
  is_nullable, 
  data_type 
FROM information_schema.columns 
WHERE table_name = 'photos' 
  AND column_name = 'user_id';

SELECT 
  policyname, 
  cmd, 
  roles 
FROM pg_policies 
WHERE tablename = 'photos' 
  AND schemaname = 'public';

