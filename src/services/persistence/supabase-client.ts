import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { AppServiceError } from "@/services/auth/crypto";

let cachedAdminClient: SupabaseClient | null = null;

/**
 * Returns a server-only Supabase client using SUPABASE_SERVICE_ROLE_KEY when
 * configured. Never import this file into client components.
 */
export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export function getSupabaseServerClient(): SupabaseClient {
  if (typeof window !== "undefined") {
    throw new AppServiceError(
      "Supabase server client cannot be used in browser bundles.",
      500,
      "SERVER_ONLY_VIOLATION"
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new AppServiceError(
      "Supabase server credentials are not configured.",
      503,
      "SUPABASE_NOT_CONFIGURED"
    );
  }

  if (!cachedAdminClient) {
    cachedAdminClient = createClient(url, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return cachedAdminClient;
}
