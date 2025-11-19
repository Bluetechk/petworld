import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Pet = {
  id: string;
  user_id: string;
  name: string;
  type: string;
  bio: string;
  is_memorial: boolean;
  passed_date: string | null;
  created_at: string;
};

export type Photo = {
  id: string;
  pet_id: string;
  user_id: string;
  image_url: string;
  caption: string;
  is_memorial: boolean;
  created_at: string;
};

export type Contest = {
  id: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string;
};

export type ContestEntry = {
  id: string;
  contest_id: string;
  photo_id: string;
  user_id: string;
  created_at: string;
};

export type Vote = {
  id: string;
  contest_entry_id: string;
  user_id: string;
  created_at: string;
};

export type MemorialComment = {
  id: string;
  pet_id: string;
  user_id: string;
  name: string;
  text: string;
  created_at: string;
};
