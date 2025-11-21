-- QUICK FIX: Copy and paste this entire script into Supabase SQL Editor
-- This will fix the storage upload issues

-- Step 1: Create or update the storage bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'pet-photo',
  'pet-photo',
  true,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

-- Step 2: Remove any existing conflicting policies
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own files" ON storage.objects;
DROP POLICY IF EXISTS "Anonymous users can upload" ON storage.objects;
DROP POLICY IF EXISTS "Public can upload" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload" ON storage.objects;

-- Step 3: Create new policies that allow uploads
-- Policy 1: Anyone can view files
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'pet-photo');

-- Policy 2: Authenticated users can upload
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'pet-photo');

-- Policy 3: Anonymous users can upload (for contests)
CREATE POLICY "Anonymous users can upload"
ON storage.objects FOR INSERT
TO anon
WITH CHECK (bucket_id = 'pet-photo');

-- Verify the setup
SELECT 
  id, 
  name, 
  public, 
  file_size_limit 
FROM storage.buckets 
WHERE id = 'pet-photo';

SELECT 
  policyname, 
  cmd, 
  roles 
FROM pg_policies 
WHERE tablename = 'objects' 
  AND schemaname = 'storage'
  AND policyname LIKE '%pet-photo%' OR policyname LIKE '%upload%' OR policyname LIKE '%Access%';

