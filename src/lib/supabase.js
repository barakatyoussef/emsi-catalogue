import { createClient } from "@supabase/supabase-js";

const rawUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const rawKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabaseUrl = rawUrl.trim().replace(/^["']|["']$/g, "");
export const supabaseAnonKey = rawKey.trim().replace(/^["']|["']$/g, "");

export const supabaseConfigure =
  supabaseUrl.startsWith("https://") && supabaseAnonKey.length > 20;

export const supabase = supabaseConfigure
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    })
  : null;
