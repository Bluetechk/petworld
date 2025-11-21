# Storage Setup Instructions

## Problem
If you're getting "new row violates row-level security policy" errors when uploading photos, the storage bucket policies need to be set up correctly.

## Solution

### Option 1: Run the Migration (Recommended)
Run the migration file `supabase/migrations/20251117000000_setup_storage_policies.sql` in your Supabase SQL Editor.

### Option 2: Manual Setup via Supabase Dashboard

1. **Create/Verify Storage Bucket:**
   - Go to Supabase Dashboard → Storage
   - If `pet-photo` bucket doesn't exist, click "New bucket"
   - Name: `pet-photo`
   - Make it **Public** (toggle ON)
   - File size limit: 5MB
   - Allowed MIME types: `image/jpeg, image/png, image/gif, image/webp`

2. **Set Storage Policies:**
   - Go to Storage → `pet-photo` bucket → Policies
   - Click "New Policy" and create the following:

   **Policy 1: Public Read Access**
   - Policy name: "Public Access"
   - Allowed operation: SELECT
   - Target roles: `anon`, `authenticated`
   - USING expression: `bucket_id = 'pet-photo'`

   **Policy 2: Authenticated Upload**
   - Policy name: "Authenticated users can upload"
   - Allowed operation: INSERT
   - Target roles: `authenticated`
   - WITH CHECK expression: `bucket_id = 'pet-photo'`

   **Policy 3: Anonymous Upload**
   - Policy name: "Anonymous users can upload"
   - Allowed operation: INSERT
   - Target roles: `anon`
   - WITH CHECK expression: `bucket_id = 'pet-photo'`

3. **Verify:**
   - After setting up, try uploading a photo again
   - Check Storage → `pet-photo` to see if files appear

## Quick SQL Fix (Copy & Paste in SQL Editor)

```sql
-- Create bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'pet-photo',
  'pet-photo',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

-- Drop existing policies
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload" ON storage.objects;
DROP POLICY IF EXISTS "Anonymous users can upload" ON storage.objects;

-- Create new policies
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'pet-photo');

CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'pet-photo');

CREATE POLICY "Anonymous users can upload"
ON storage.objects FOR INSERT
TO anon
WITH CHECK (bucket_id = 'pet-photo');
```

## After Setup
1. Refresh your browser
2. Try uploading a photo again
3. Check the Storage section in Supabase Dashboard to verify files are being uploaded

