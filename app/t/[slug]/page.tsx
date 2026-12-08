import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, CalendarDays, CircleCheck, CircleDashed, Loader2 } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

// Public share view: /t/:slug
// Read-only rendering of a task fetched by its share slug. The internal
// database id is never exposed on share links.
// Docs: docs/05-share-links.md

type Params = { params: Promise<{ slug: string }> }

export default function SharedTodoPage({ params }: Params) {
  return (
    <Suspense fallback={<SharePageShell><LoadingBody /></SharePageShell>}>
      <SharedTodo params={params} />
    </Suspense>
  )
}

async function SharedTodo({ params }: Params) {
  const { slug } = await params

  const todo = await prisma.todo
    .findUnique({ where: { shareSlug: slug } })
    .catch(() => null)

  if (!todo) notFound()

  const updated = new Date(todo.updatedAt)
  const created = new Date(todo.createdAt)

  return (
    <SharePageShell>
      <Card className="gap-4 border-border/80 shadow-lg shadow-primary/5 animate-fade-in-up">
        <CardContent className="space-y-5">
          <div className="flex items-start gap-3">
            <div className="mt-0.5">
              {todo.isCompleted ? (
                <CircleCheck className="size-6 text-emerald-500" />
              ) : (
                <CircleDashed className="size-6 text-primary" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h2
                className={
                  todo.isCompleted
                    ? "break-words text-xl font-semibold leading-snug text-muted-foreground line-through"
                    : "break-words text-xl font-semibold leading-snug"
                }
              >
                {todo.title}
              </h2>
              {todo.isCompleted && <Badge variant="success">Completed</Badge>}
            </div>
          </div>

          {todo.description && (
            <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-muted-foreground">
              {todo.description}
            </p>
          )}

          <div className="flex flex-col gap-2 border-t border-border/70 pt-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              Created{" "}
              {created.toLocaleDateString(undefined, {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
              {" · "}
              {created.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
            </span>
            {updated.getTime() - created.getTime() > 60_000 && (
              <span className="opacity-70">
                Last updated{" "}
                {updated.toLocaleDateString(undefined, {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </SharePageShell>
  )
}

function SharePageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-primary/[0.05]">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(60%_50%_at_50%_0%,--theme(--color-primary/12%),transparent)]"
      />
      <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-4 pb-16 pt-16 sm:pt-24">
        <header className="mb-8 text-center animate-fade-in-up">
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Shared task
          </p>
          <SharedTaskHeading />
        </header>
        {children}
        <div className="mt-8 text-center">
          <Link href="/">
            <Button variant="outline">
              <ArrowLeft />
              Back to Tasks
            </Button>
          </Link>
        </div>
      </main>
    </div>
  )
}

async function SharedTaskHeading() {
  return (
    <h1 className="mt-2 bg-gradient-to-br from-foreground via-foreground to-primary bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
      View task
    </h1>
  )
}

function LoadingBody() {
  return (
    <Card className="gap-4 border-border/80">
      <CardContent className="flex items-center justify-center py-10">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </CardContent>
    </Card>
  )
}
