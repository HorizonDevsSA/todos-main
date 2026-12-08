"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { Todo } from "@/lib/types"

// Create form: required Title, optional Description.
// POSTs /api/todos and lifts the created task into the list without a reload.
// Docs: docs/04-frontend-ui.md
export function CreateTodoForm({
  onCreated,
  onError,
}: {
  onCreated: (todo: Todo) => void
  onError: (message: string) => void
}) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [showDescription, setShowDescription] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (submitting || title.trim().length === 0) return
    setSubmitting(true)
    try {
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null
        throw new Error(data?.error ?? "Could not create the task")
      }
      const todo = (await res.json()) as Todo
      onCreated(todo)
      setTitle("")
      setDescription("")
      setShowDescription(false)
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not create the task")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card className="gap-4 border-border/80 shadow-md shadow-primary/5">
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              required
              maxLength={255}
              aria-label="Task title"
              className="h-11 flex-1 text-[15px]"
            />
            <Button type="submit" size="lg" disabled={submitting || title.trim().length === 0}>
              {submitting ? (
                <span className="size-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
              ) : (
                <Plus />
              )}
              Add task
            </Button>
          </div>

          {showDescription ? (
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a description (optional)…"
              rows={3}
              maxLength={5000}
              aria-label="Task description"
              autoFocus
            />
          ) : (
            <button
              type="button"
              onClick={() => setShowDescription(true)}
              className="cursor-pointer text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              + Add description
            </button>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
