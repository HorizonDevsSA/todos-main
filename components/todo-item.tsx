"use client"

import { useEffect, useRef, useState } from "react"
import {
  Calendar,
  Check,
  Pencil,
  Share2,
  Trash2,
  X,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { Todo } from "@/lib/types"
import { cn } from "@/lib/utils"

// A single todo card: toggle completion, inline edit (Save/Cancel),
// copy share link, delete. All mutations hit /api/todos/:id.
// Docs: docs/04-frontend-ui.md
export function TodoItem({
  todo,
  onToggle,
  onUpdate,
  onDelete,
  onShare,
  onError,
}: {
  todo: Todo
  onToggle: (todo: Todo) => void
  onUpdate: (todo: Todo) => void
  onDelete: (id: string) => void
  onShare: (todo: Todo) => void
  onError: (message: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(todo.title)
  const [description, setDescription] = useState(todo.description ?? "")
  const [busy, setBusy] = useState<null | "save" | "delete" | "toggle">(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const editInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing) editInputRef.current?.focus()
  }, [editing])

  function startEdit() {
    setTitle(todo.title)
    setDescription(todo.description ?? "")
    setEditing(true)
    setConfirmDelete(false)
  }

  function cancelEdit() {
    setEditing(false)
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault()
    if (title.trim().length === 0) return
    setBusy("save")
    try {
      const res = await fetch(`/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim().length > 0 ? description.trim() : null,
        }),
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null
        throw new Error(data?.error ?? "Could not save changes")
      }
      onUpdate((await res.json()) as Todo)
      setEditing(false)
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not save changes")
    } finally {
      setBusy(null)
    }
  }

  async function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    setBusy("delete")
    try {
      const res = await fetch(`/api/todos/${todo.id}`, { method: "DELETE" })
      if (!res.ok) throw new Error()
      onDelete(todo.id)
    } catch {
      setConfirmDelete(false)
      onError("Could not delete the task. Please retry.")
    } finally {
      setBusy(null)
    }
  }

  const created = new Date(todo.created_at)

  return (
    <Card
      className={cn(
        "group gap-0 py-4 transition-all duration-200 hover:shadow-md",
        todo.is_completed && "opacity-70",
        editing && "border-primary/40 shadow-md ring-2 ring-primary/15"
      )}
    >
      <CardContent>
        {editing ? (
          /* ---- inline edit mode ---- */
          <form onSubmit={saveEdit} className="space-y-3">
            <Input
              ref={editInputRef}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={255}
              aria-label="Edit title"
            />
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)"
              rows={3}
              maxLength={5000}
              aria-label="Edit description"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={cancelEdit}>
                <X /> Cancel
              </Button>
              <Button type="submit" size="sm" disabled={busy === "save" || title.trim().length === 0}>
                {busy === "save" ? (
                  <span className="size-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
                ) : (
                  <Check />
                )}
                Save changes
              </Button>
            </div>
          </form>
        ) : (
          /* ---- display mode ---- */
          <div className="flex items-start gap-3">
            <div className="pt-0.5">
              <Checkbox
                checked={todo.is_completed}
                disabled={busy === "toggle"}
                onChange={() => onToggle(todo)}
                aria-label={`Mark "${todo.title}" as ${todo.is_completed ? "active" : "done"}`}
              />
            </div>

            <div className="min-w-0 flex-1">
              <h3
                className={cn(
                  "break-words text-[15px] font-medium leading-snug transition-colors",
                  todo.is_completed && "text-muted-foreground line-through decoration-muted-foreground/60"
                )}
              >
                {todo.title}
              </h3>
              {todo.description && (
                <p
                  className={cn(
                    "mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground",
                    todo.is_completed && "line-through decoration-muted-foreground/50"
                  )}
                >
                  {todo.description}
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground/80">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="size-3" />
                  {created.toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                {todo.is_completed && <Badge variant="success">Completed</Badge>}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1 opacity-100 transition-opacity sm:opacity-60 sm:group-hover:opacity-100">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onShare(todo)}
                title="Copy share link"
                aria-label="Copy share link"
              >
                <Share2 />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={startEdit}
                title="Edit task"
                aria-label="Edit task"
              >
                <Pencil />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handleDelete}
                disabled={busy === "delete"}
                title={confirmDelete ? "Click again to confirm" : "Delete task"}
                aria-label="Delete task"
                className={cn(
                  "text-muted-foreground hover:text-destructive",
                  confirmDelete && "text-destructive"
                )}
              >
                {busy === "delete" ? (
                  <span className="size-4 animate-spin rounded-full border-2 border-destructive/40 border-t-destructive" />
                ) : (
                  <Trash2 />
                )}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
