import type { Todo as PrismaTodo } from "@prisma/client"

// API wire format (snake_case, matching the spec's backend schema):
// id, title, description, is_completed, created_at, updated_at, share_slug
export type ApiTodo = {
  id: string
  title: string
  description: string | null
  is_completed: boolean
  share_slug: string
  created_at: string
  updated_at: string
}

export function serializeTodo(todo: PrismaTodo): ApiTodo {
  return {
    id: todo.id,
    title: todo.title,
    description: todo.description,
    is_completed: todo.isCompleted,
    share_slug: todo.shareSlug,
    created_at: todo.createdAt.toISOString(),
    updated_at: todo.updatedAt.toISOString(),
  }
}
