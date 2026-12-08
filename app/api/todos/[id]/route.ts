import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { serializeTodo } from "@/lib/serialize"

// GET    /api/todos/:id — fetch one todo
// PATCH  /api/todos/:id — partially update (title / description / is_completed)
// DELETE /api/todos/:id — delete a todo
// Docs: docs/03-api-development.md

type Params = { params: Promise<{ id: string }> }

const badRequest = (message: string) =>
  NextResponse.json({ error: message }, { status: 400 })

const notFound = () =>
  NextResponse.json({ error: "Todo not found" }, { status: 404 })

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params
  try {
    const todo = await prisma.todo.findUnique({ where: { id } })
    if (!todo) return notFound()
    return NextResponse.json(serializeTodo(todo))
  } catch (err) {
    console.error(`GET /api/todos/${id} failed:`, err)
    return NextResponse.json({ error: "Failed to fetch todo" }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params
  try {
    const body = await req.json().catch(() => null)
    if (!body || typeof body !== "object") {
      return badRequest("Request body must be valid JSON")
    }

    const { title, description, is_completed } = body as {
      title?: unknown
      description?: unknown
      is_completed?: unknown
    }

    const data: {
      title?: string
      description?: string | null
      isCompleted?: boolean
    } = {}

    if (title !== undefined) {
      if (typeof title !== "string" || title.trim().length === 0) {
        return badRequest("`title` must be a non-empty string")
      }
      if (title.trim().length > 255) {
        return badRequest("`title` must be 255 characters or fewer")
      }
      data.title = title.trim()
    }

    if (description !== undefined) {
      if (description === null) {
        data.description = null
      } else if (typeof description === "string") {
        if (description.length > 5000) {
          return badRequest("`description` must be 5000 characters or fewer")
        }
        data.description = description.trim().length > 0 ? description.trim() : null
      } else {
        return badRequest("`description` must be a string or null")
      }
    }

    if (is_completed !== undefined) {
      if (typeof is_completed !== "boolean") {
        return badRequest("`is_completed` must be a boolean")
      }
      data.isCompleted = is_completed
    }

    if (Object.keys(data).length === 0) {
      return badRequest("No updatable fields provided (title, description, is_completed)")
    }

    const todo = await prisma.todo.update({ where: { id }, data })
    return NextResponse.json(serializeTodo(todo))
  } catch (err: unknown) {
    // Prisma throws P2025 when the record does not exist
    if ((err as { code?: string })?.code === "P2025") return notFound()
    console.error(`PATCH /api/todos/${id} failed:`, err)
    return NextResponse.json({ error: "Failed to update todo" }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params
  try {
    await prisma.todo.delete({ where: { id } })
    return NextResponse.json({ ok: true, id })
  } catch (err: unknown) {
    if ((err as { code?: string })?.code === "P2025") return notFound()
    console.error(`DELETE /api/todos/${id} failed:`, err)
    return NextResponse.json({ error: "Failed to delete todo" }, { status: 500 })
  }
}
