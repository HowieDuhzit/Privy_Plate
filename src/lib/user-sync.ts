import type { PrivyUser } from "@privy-io/react-auth"

import { supabaseClient } from "@/lib/supabase"

type SyncResult =
  | { success: true }
  | {
      success: false
      message: string
    }

export async function syncPrivyUserToSupabase(user: PrivyUser): Promise<SyncResult> {
  if (!supabaseClient) {
    return {
      success: false,
      message: "Supabase env missing (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)",
    }
  }
  const profileId = user.id
  const email = user.email?.address ?? null
  const wallet =
    user.wallet?.address ??
    (user.wallets && user.wallets.length > 0 ? user.wallets[0]?.address : null)
  const name = user.google?.name ?? user.twitter?.name ?? null

  const { error } = await supabaseClient
    .from("profiles")
    .upsert(
      {
        id: profileId,
        email,
        wallet_address: wallet,
        name,
      },
      { onConflict: "id" }
    )

  if (error) {
    return { success: false, message: error.message }
  }

  return { success: true }
}

