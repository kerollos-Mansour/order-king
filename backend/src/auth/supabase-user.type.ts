import { User } from '@supabase/supabase-js';

/**
 * Supabase user as attached to the Express request by SupabaseAuthGuard.
 * Re-exported here so controllers can use it as a type for @CurrentUser().
 */
export type SupabaseUser = User;
