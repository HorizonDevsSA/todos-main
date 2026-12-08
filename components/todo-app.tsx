"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { CheckCircle2, ListTodo, Loader2, Share2, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { CreateTodoForm } from "@/components/create-todo-form"
import { TodoItem } from "@/components/todo-item"
import type { Todo } from "@/lib/types"
import { cn } from "@/lib/utils"

type Filter = "all" | "active" | "completed"

// Main workspace: fetches /api/todos, owns all list state, and renders
// the create form, filters, progress, and the todo list.
// Docs: docs/04-frontend-ui.md
export function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>("all")
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const showToast = useCallback((message: string) => {
    setToast(message)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 2600)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current)
    }
  }, [])

  // --- data fetching -------------------------------------------------
  const refresh = useCallback(async () => {
    try {
      setError(null)
      const res = await fetch("/api/todos", { cache: "no-store" })
      if (!res.ok) throw new Error(`Server responded ${res.status}`)
      const data = (await res.json()) as Todo[]
      setTodos(data)
    } catch {
      setError("Could not load tasks. Please try again.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const handleCreate = useCallback((todo: Todo) => {
    setTodos((prev) => [todo, ...prev])
  }, [])

  const handleUpdate = useCallback((todo: Todo) => {
    setTodos((prev) =>
      prev
        .map((t) => (t.id === todo.id ? todo : t))
        // keep "active first, then completed, newest first" ordering
        .sort(
          (a, b) =>
            Number(a.is_completed) - Number(b.is_completed) ||
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
    )
  }, [])

  const handleDelete = useCallback((id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const handleToggle = useCallback(
    async (todo: Todo) => {
      const next = { ...todo, is_completed: !todo.is_completed }
      handleUpdate(next) // optimistic
      try {
        const res = await fetch(`/api/todos/${todo.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_completed: next.is_completed }),
        })
        if (!res.ok) throw new Error()
        const saved = (await res.json()) as Todo
        handleUpdate(saved)
        if (saved.is_completed) showToast("Task completed 🎉")
      } catch {
        handleUpdate(todo) // rollback
        showToast("Could not update the task. Please retry.")
      }
    },
    [handleUpdate, showToast]
  )

  const handleShare = useCallback(
    (todo: Todo) => {
      const url = `${window.location.origin}/t/${todo.share_slug}`
      void navigator.clipboard
        ?.writeText(url)
        .then(() => showToast("Share link copied to clipboard"))
        .catch(() => showToast(url))
    },
    [showToast]
  )

  // --- derived data ----------------------------------------------------
  const stats = useMemo(() => {
    const total = todos.length
    const done = todos.filter((t) => t.is_completed).length
    return { total, done, active: total - done, pct: total ? Math.round((done / total) * 100) : 0 }
  }, [todos])

  const visible = useMemo(
    () =>
      todos.filter((t) =>
        filter === "active" ? !t.is_completed : filter === "completed" ? t.is_completed : true
      ),
    [todos, filter]
  )

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-primary/[0.04]">
      {/* decorative glow */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(60%_50%_at_50%_0%,--theme(--color-primary/12%),transparent)]" />

      <main className="mx-auto w-full max-w-2xl px-4 pb-24 pt-14 sm:pt-20">
        {/* header */}
        <header className="mb-10 text-center animate-fade-in-up">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur">
            <Sparkles className="size-3.5 text-primary" />
            Next.js · Prisma · PostgreSQL
          </div>
          <h1 className="bg-gradient-to-br from-foreground via-foreground to-primary bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl">
            Tasks
          </h1>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            Create, track, and share your work — all persisted in Postgres.
          </p>
        </header>

        {/* create form */}
        <CreateTodoForm onCreated={handleCreate} onError={showToast} />

        {/* stats + filters */}
        <section className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ListTodo className="size-4" />
            <span>
              <span className="font-semibold text-foreground">{stats.active}</span> active ·{" "}
              <span className="font-semibold text-foreground">{stats.done}</span> done
            </span>
            {stats.total > 0 && (
              <Badge variant={stats.pct === 100 ? "success" : "secondary"}>
                {stats.pct}%
              </Badge>
            )}
          </div>
          <div className="inline-flex rounded-lg border border-border bg-card p-1 shadow-sm">
            {(
              [
                ["all", "All"],
                ["active", "Active"],
                ["completed", "Done"],
              ] as [Filter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1 text-sm font-medium transition-colors",
                  filter === key
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* progress bar */}
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-violet-400 transition-all duration-500"
            style={{ width: `${stats.pct}%` }}
          />
        </div>

        {/* list */}
        <section className="mt-6 space-y-3">
          {loading ? (
            <>
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
            </>
          ) : error ? (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
              <p className="text-sm text-destructive">{error}</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => void refresh()}>
                Retry
              </Button>
            </div>
          ) : visible.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card/50 p-12 text-center">
              <CheckCircle2 className="mx-auto size-10 text-muted-foreground/50" />
              <p className="mt-4 font-medium">
                {filter === "completed" ? "No completed tasks yet" : "All clear!"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {filter === "all"
                  ? "Add your first task using the form above."
                  : "Switch filters to see your other tasks."}
              </p>
            </div>
          ) : (
            visible.map((todo, i) => (
              <div key={todo.id} className="animate-fade-in-up" style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}>
                <TodoItem
                  todo={todo}
                  onToggle={handleToggle}
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                  onShare={handleShare}
                  onError={showToast}
                />
              </div>
            ))
          )}
        </section>

        <footer className="mt-16 text-center text-xs text-muted-foreground/70">
          <span className="inline-flex items-center gap-1">
            <Share2 className="size-3" />
            Every task has a shareable link — try the share button.
          </span>
        </footer>
      </main>

      {/* toast */}
      {toast && (
        <div
          role="status"
          className="fixed inset-x-0 bottom-6 z-50 mx-auto w-fit animate-fade-in-up rounded-full border border-border bg-card px-4 py-2 text-sm font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
      {loading && (
        <span className="sr-only">
          <Loader2 className="animate-spin" />
        </span>
      )}
    </div>
  )
}
