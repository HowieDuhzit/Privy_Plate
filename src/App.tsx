import { useEffect, useMemo, useState } from "react"
import { usePrivy } from "@privy-io/react-auth"
import { toast } from "sonner"

import { SceneCanvas } from "@/components/scene-canvas"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Toaster } from "@/components/ui/sonner"
import { useUserSync } from "@/hooks/use-user-sync"
import { addDemoNote, fetchDemoNotes, type DemoNote } from "@/lib/db"
import { cn } from "@/lib/utils"

function App() {
  const { ready, authenticated, user, login, logout } = usePrivy()
  const syncState = useUserSync()
  const [notes, setNotes] = useState<DemoNote[]>([])
  const [notesLoading, setNotesLoading] = useState(false)
  const [noteText, setNoteText] = useState("")
  const [addingNote, setAddingNote] = useState(false)

  useEffect(() => {
    if (!authenticated) return
    void loadNotes()
  }, [authenticated])

  const primaryEmail = useMemo(() => {
    return user?.email?.address ?? user?.emails?.[0]?.address ?? null
  }, [user])

  async function loadNotes() {
    setNotesLoading(true)
    try {
      const data = await fetchDemoNotes()
      setNotes(data)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load notes"
      toast.error(message)
    } finally {
      setNotesLoading(false)
    }
  }

  async function handleAddNote() {
    if (!noteText.trim()) {
      toast.error("Add some text first")
      return
    }
    setAddingNote(true)
    try {
      const note = await addDemoNote(noteText.trim(), user?.id)
      setNotes((prev) => [note, ...prev])
      setNoteText("")
      toast.success("Saved to Supabase (notes table)")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to save note"
      toast.error(message)
    } finally {
      setAddingNote(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 text-foreground">
      <header className="border-b bg-white/80 backdrop-blur">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary shadow-sm">
              PP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold">Privy Plate</p>
                <Badge variant="secondary">MVP</Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                React + Tailwind + shadcn + Privy + Supabase + Three.js
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {authenticated && user ? (
              <div className="flex items-center gap-3">
                <UserBadge email={primaryEmail ?? undefined} id={user.id} />
                <Button variant="outline" onClick={logout}>
                  Sign out
                </Button>
              </div>
            ) : (
              <Button onClick={login} disabled={!ready}>
                {ready ? "Sign in with Privy" : "Loading..."}
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="container space-y-10 py-10">
        <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Card className="overflow-hidden border-primary/10 shadow-lg shadow-primary/10">
            <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5">
              <CardTitle className="text-2xl">Start with a solid auth + data foundation</CardTitle>
              <CardDescription>
                Privy drives auth, Supabase stores your app data. Use the buttons below to explore.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="grid gap-4 md:grid-cols-2">
                <InfoTile
                  title="Privy"
                  value={authenticated ? "Authenticated" : "Guest"}
                  hint={ready ? "SDK ready" : "Loading SDK"}
                />
                <InfoTile
                  title="Supabase"
                  value="Connected (anon key)"
                  hint="Demo uses public notes table"
                />
              </div>
              <Separator />
              <div className="space-y-3">
                <p className="text-sm font-semibold">Quick actions</p>
                <div className="flex flex-wrap gap-3">
                  <Button onClick={login} disabled={!ready || authenticated}>
                    {authenticated ? "Signed in" : "Sign in / create account"}
                  </Button>
                  <Button variant="secondary" onClick={loadNotes} disabled={!authenticated || notesLoading}>
                    Refresh notes
                  </Button>
                  <Button variant="outline" onClick={logout} disabled={!authenticated}>
                    Sign out
                  </Button>
                </div>
              </div>
              <SyncStatus state={syncState} />
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>3D Canvas (Three.js)</CardTitle>
              <CardDescription>
                Minimal Three.js scene with a rotating cube to verify graphics wiring.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="aspect-video overflow-hidden rounded-lg border bg-black/80">
                <SceneCanvas />
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Supabase demo (notes)</CardTitle>
              <CardDescription>
                Adds a row to the <code>notes</code> table (create it with id serial, content text).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="note">New note</Label>
                <Textarea
                  id="note"
                  placeholder="Write something..."
                  value={noteText}
                  onChange={(event) => setNoteText(event.target.value)}
                  disabled={!authenticated}
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button onClick={handleAddNote} disabled={!authenticated || addingNote}>
                  {addingNote ? "Saving..." : "Save note"}
                </Button>
                {!authenticated && (
                  <p className="text-sm text-muted-foreground">Sign in to write to Supabase.</p>
                )}
              </div>
              <Separator />
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">Recent notes</p>
                  <Button variant="ghost" size="sm" onClick={loadNotes} disabled={!authenticated || notesLoading}>
                    {notesLoading ? "Loading..." : "Reload"}
                  </Button>
                </div>
                {notes.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    {authenticated ? "No notes yet. Add one!" : "Sign in to view data."}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {notes.map((note) => (
                      <div
                        key={note.id}
                        className="rounded-lg border bg-card/50 p-3 shadow-sm backdrop-blur"
                      >
                        <p className="text-sm text-muted-foreground">#{note.id}</p>
                        <p className="text-sm">{note.content ?? "—"}</p>
                        {note.created_at && (
                          <p className="text-xs text-muted-foreground">
                            {new Date(note.created_at).toLocaleString()}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Developer hand-off</CardTitle>
              <CardDescription>Minimal steps to make this your own.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <StepList />
              <Separator />
              <div className="space-y-2 rounded-lg border bg-muted/30 p-3 text-xs">
                <p className="font-semibold text-foreground">Env required</p>
                <p>VITE_PRIVY_APP_ID</p>
                <p>VITE_SUPABASE_URL</p>
                <p>VITE_SUPABASE_ANON_KEY</p>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
      <Toaster />
    </div>
  )
}

function UserBadge({ email, id }: { email?: string; id: string }) {
  const fallback = useMemo(() => (email ? email[0] : id.slice(0, 2)), [email, id])
  return (
    <div className="flex items-center gap-2 rounded-full border bg-white px-3 py-1 shadow-sm">
      <Avatar className="h-8 w-8">
        <AvatarFallback>{fallback?.toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="leading-tight">
        <p className="text-xs font-semibold">Privy user</p>
        <p className="text-xs text-muted-foreground">
          {email ?? id.slice(0, 6).concat("…")}
        </p>
      </div>
    </div>
  )
}

function InfoTile({ title, value, hint }: { title: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border bg-muted/30 p-4 shadow-sm">
      <p className="text-xs uppercase text-muted-foreground">{title}</p>
      <p className="text-lg font-semibold">{value}</p>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

function SyncStatus({
  state,
}: {
  state: ReturnType<typeof useUserSync>
}) {
  if (state.status === "idle") {
    return (
      <p className="text-xs text-muted-foreground">
        Sign in to sync the Privy profile into Supabase.
      </p>
    )
  }
  if (state.status === "syncing") {
    return <Badge variant="secondary">Syncing user to Supabase…</Badge>
  }
  if (state.status === "error") {
    return <Badge variant="destructive">Sync error: {state.message}</Badge>
  }
  return <Badge>Profile synced to Supabase</Badge>
}

function StepList() {
  const items = [
    "Update env values in env.example and copy to .env.local",
    "In Supabase, create a notes table with id serial, content text, created_at timestamp default now()",
    "Adjust RLS or use service role in API routes for writes",
    "Replace the Three.js scene with your real experience",
    "Drop in shadcn/ui components as you expand the UI",
  ]
  return (
    <ol className="space-y-2">
      {items.map((item, idx) => (
        <li key={item} className="flex gap-3">
          <span className={cn("mt-1 h-5 w-5 rounded-full bg-primary/10 text-center text-xs font-semibold text-primary")}>
            {idx + 1}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  )
}

export default App
