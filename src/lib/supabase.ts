import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials not found. Using local storage fallback.');
}

export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export interface StateLog {
  id?: string;
  user_id: string;
  state: string;
  timestamp: string;
  completed: boolean;
  action_id?: string;
  energy_level?: number;
}

export interface UserPersona {
  id?: string;
  user_id: string;
  persona_type: 'overthinker' | 'avoider' | 'rusher' | 'depleted' | null;
  detection_data: Record<string, any>;
  created_at: string;
}

export const generateUserId = () => {
  let userId = localStorage.getItem('stateup_user_id');
  if (!userId) {
    userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('stateup_user_id', userId);
  }
  return userId;
};
