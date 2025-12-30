
import { createClient } from '@supabase/supabase-js';

// Deze variabelen moeten aanwezig zijn in de omgeving
const supabaseUrl = (process.env.SUPABASE_URL as string) || 'https://jouw-project.supabase.co';
const supabaseAnonKey = (process.env.SUPABASE_ANON_KEY as string) || 'jouw-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
