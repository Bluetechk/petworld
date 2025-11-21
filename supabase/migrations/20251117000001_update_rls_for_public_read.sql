-- Update RLS policies to allow public (anon) read access
-- This allows anyone to view pets, photos, and contests without authentication
-- Writes still require authentication

-- Update pets policies to allow public read
DROP POLICY IF EXISTS "Anyone can view pets" ON pets;
CREATE POLICY "Anyone can view pets"
  ON pets FOR SELECT
  USING (true);

-- Update photos policies to allow public read
DROP POLICY IF EXISTS "Anyone can view photos" ON photos;
CREATE POLICY "Anyone can view photos"
  ON photos FOR SELECT
  USING (true);

-- Update contests policies to allow public read
DROP POLICY IF EXISTS "Anyone can view contests" ON contests;
CREATE POLICY "Anyone can view contests"
  ON contests FOR SELECT
  USING (true);

-- Update contest_entries policies to allow public read
DROP POLICY IF EXISTS "Anyone can view contest entries" ON contest_entries;
CREATE POLICY "Anyone can view contest entries"
  ON contest_entries FOR SELECT
  USING (true);

-- Update votes policies to allow public read
DROP POLICY IF EXISTS "Anyone can view votes" ON votes;
CREATE POLICY "Anyone can view votes"
  ON votes FOR SELECT
  USING (true);

