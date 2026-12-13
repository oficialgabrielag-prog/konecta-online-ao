import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const SUPABASE_URL = 'https://rrczdshxyuamtomuswmv.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_Nx4PQ563h6fBFBxA7wgmxw_lm59fL8w';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
  realtime: { params: { eventsPerSecond: 10 } },
});
