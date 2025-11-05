import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://knoowkpozhjshyiqigms.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtub293a3Bvemhqc2h5aXFpZ21zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE4Njg3MDksImV4cCI6MjA3NzQ0NDcwOX0.FFOL1q6nRIoDJ7j78pkY-uNxbuX8BM6Ih5XHzdEBbwE';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export type Profile = {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  role: 'user' | 'admin';
  is_super_admin: boolean;
  created_at: string;
  updated_at: string;
};

export type ChildCharacter = {
  id: string;
  user_id: string;
  name: string;
  age: number | null;
  gender: 'boy' | 'girl' | null;
  personality: string | null;
  interests: string | null;
  education_goals: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Story = {
  id: string;
  user_id: string;
  character_id: string | null;
  title: string;
  content: string;
  theme: string | null;
  word_count: number | null;
  voice_url: string | null;
  page_slug: string;
  status: 'draft' | 'published';
  tags: string[] | null;
  created_at: string;
  updated_at: string;
};

export type SystemConfig = {
  id: string;
  config_key: string;
  config_value: any;
  description: string | null;
  created_at: string;
  updated_at: string;
};

export type Subscription = {
  id: number;
  user_id: string;
  stripe_subscription_id: string;
  stripe_customer_id: string;
  price_id: string;
  status: string;
  created_at: string;
  updated_at: string;
};
