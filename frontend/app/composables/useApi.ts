/**
 * useApi — typed wrapper around $fetch pointing to the NestJS backend.
 * Automatically injects the Supabase JWT when the user is logged in.
 */
import type { FetchOptions } from 'ofetch'

export function useApi() {
  const config = useRuntimeConfig()
  const supabase = useSupabaseClient()

  async function apiFetch<T>(path: string, opts: FetchOptions = {}): Promise<T> {
    // Get token from current session
    const { data } = await supabase.auth.getSession()
    const token = data?.session?.access_token

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }

    return $fetch<T>(`${config.public.apiBase}${path}`, {
      ...opts,
      headers: {
        ...headers,
        ...(opts.headers as Record<string, string> | undefined),
      },
    })
  }

  return { apiFetch }
}
