import { createClient, SupabaseClient } from '@supabase/supabase-js'
import type { CleaningJob } from './types'

// These are public/anon keys - safe to expose in browser
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

// Create client only if credentials are provided
export const supabase: SupabaseClient | null = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    throw new Error('Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to use storage.')
  }
  return supabase
}

// Server-side client for API routes (uses service role key)
export function createServerSupabase() {
  const serverUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!serverUrl || !supabaseServiceKey) {
    throw new Error('Supabase server credentials are missing. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to use persistence.')
  }

  return createClient(serverUrl, supabaseServiceKey, {
    auth: {
      persistSession: false,
    },
  })
}

// Storage bucket name
export const DATASET_BUCKET = 'datasets'

// Database table names
export const TABLES = {
  CLEANING_JOBS: 'cleaning_jobs',
}

// Helper functions
export async function uploadToStorage(file: File, path: string) {
  const { data, error } = await getSupabaseClient().storage
    .from(DATASET_BUCKET)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (error) throw error
  return data
}

export async function getStorageFileUrl(path: string) {
  const { data } = await getSupabaseClient().storage
    .from(DATASET_BUCKET)
    .getPublicUrl(path)

  return data.publicUrl
}

export async function listStorageFiles(prefix?: string) {
  const { data, error } = await getSupabaseClient().storage
    .from(DATASET_BUCKET)
    .list(prefix)

  if (error) throw error
  return data
}

export async function createCleaningJob(job: Omit<CleaningJob, 'id' | 'createdAt'>) {
  const supabaseServer = createServerSupabase()

  const { data, error } = await supabaseServer
    .from(TABLES.CLEANING_JOBS)
    .insert({
      ...job,
      created_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateCleaningJob(id: string, updates: Partial<CleaningJob>) {
  const supabaseServer = createServerSupabase()

  const { data, error } = await supabaseServer
    .from(TABLES.CLEANING_JOBS)
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}
