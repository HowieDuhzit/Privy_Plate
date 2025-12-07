import { useEffect, useState } from "react"
import { usePrivy } from "@privy-io/react-auth"

import { syncPrivyUserToSupabase } from "@/lib/user-sync"

type SyncState =
  | { status: "idle" }
  | { status: "syncing" }
  | { status: "error"; message: string }
  | { status: "success" }

export function useUserSync() {
  const { user } = usePrivy()
  const [state, setState] = useState<SyncState>({ status: "idle" })

  useEffect(() => {
    if (!user) return
    let isCancelled = false
    ;(async () => {
      setState({ status: "syncing" })
      const result = await syncPrivyUserToSupabase(user)
      if (isCancelled) return
      if (!result.success) {
        setState({ status: "error", message: result.message })
        return
      }
      setState({ status: "success" })
    })()

    return () => {
      isCancelled = true
    }
  }, [user])

  return state
}

