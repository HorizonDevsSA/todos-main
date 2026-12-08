import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { serializeTodo } from "@/lib/serialize"

// GET /api/todos — list all todos (newest first)
// POST /api/todos — create a todo
// Docs: docs/03-api-development.md

const badRequest = (message: string) =>
  NextResponse.json({ error: message }, { status: 400 })

export async function GET() {
  try {
    const todos = await prisma.todo.findMany({
      orderBy: [{ isCompleted: "asc" }, { createdAt: "desc" }],
    })
    return NextResponse.json(todos.map(serializeTodo))
  } catch (err) {
    console.error("GET /api/todos failed:", err)
    return NextResponse.json({ error: "Failed to fetch todos" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    if (!body || typeof body !== "object") {
      return badRequest("Request body must be valid JSON")
    }

    const { title, description } = body as {
      title?: unknown
      description?: unknown
    }

    if (typeof title !== "string" || title.trim().length === 0) {
      return badRequest("`title` is required")
    }
    if (title.trim().length > 255) {
      return badRequest("`title` must be 255 characters or fewer")
    }
    if (description !== undefined && description !== null && typeof description !== "string") {
      return badRequest("`description` must be a string")
    }
    if (typeof description === "string" && description.length > 5000) {
      return badRequest("`description` must be 5000 characters or fewer")
    }

    const todo = await prisma.todo.create({
      data: {
        title: title.trim(),
        description:
          typeof description === "string" && description.trim().length > 0
            ? description.trim()
            : null,
      },
    })

    return NextResponse.json(serializeTodo(todo), { status: 201 })
  } catch (err) {
    console.error("POST /api/todos failed:", err)
    return NextResponse.json({ error: "Failed to create todo" }, { status: 500 })
  }
}
