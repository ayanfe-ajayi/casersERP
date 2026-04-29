import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://uylcblxkavcurjoyidev.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5bGNibHhrYXZjdXJqb3lpZGV2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzczNjYxNzgsImV4cCI6MjA5Mjk0MjE3OH0.XrH1F5ig0_s519QFgVUehSEy6BNQHl2O2dL2yCg6Xps';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  realtime: { params: { eventsPerSecond: 10 } },
});
