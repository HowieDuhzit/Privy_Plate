import { supabaseClient } from "@/lib/supabase"

export type DemoNote = {
  id: number
  created_at?: string
  content?: string | null
  user_id?: string | null
}

export async function fetchDemoNotes(limit = 5): Promise<DemoNote[]> {
  if (!supabaseClient) {
    throw new Error("Supabase env missing (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)")
  }
  const { data, error } = await supabaseClient
    .from("notes")
    .select("id, created_at, content, user_id")
    .order("created_at", { ascending: false })
    .limit(limit)

  if (error) {
    throw error
  }
  return data ?? []
}

export async function addDemoNote(content: string, userId?: string | null) {
  if (!supabaseClient) {
    throw new Error("Supabase env missing (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)")
  }
  const { data, error } = await supabaseClient
    .from("notes")
    .insert({ content, user_id: userId })
    .select("id, created_at, content, user_id")
    .single()

  if (error) {
    throw error
  }
  return data
}

