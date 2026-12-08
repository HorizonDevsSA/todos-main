import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { serializeTodo } from "@/lib/serialize"

// GET /api/todos/share/:slug — public, read-only lookup used by share links.
// Share links expose a task WITHOUT exposing the internal database id.
// Docs: docs/05-share-links.md

type Params = { params: Promise<{ slug: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const { slug } = await params
  try {
    const todo = await prisma.todo.findUnique({ where: { shareSlug: slug } })
    if (!todo) {
      return NextResponse.json({ error: "Todo not found" }, { status: 404 })
    }
    const { share_slug: _slug, ...publicTodo } = serializeTodo(todo)
    return NextResponse.json(publicTodo)
  } catch (err) {
    console.error(`GET /api/todos/share/${slug} failed:`, err)
    return NextResponse.json({ error: "Failed to fetch todo" }, { status: 500 })
  }
}
